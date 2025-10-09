// orders/app/createOrder.ts
import { EX, RK } from "../features/topics.js";
import { pool, supabase } from "../infra/db.js";
import { randomUUID } from "crypto";
import { logger } from "../logger.js";

interface ICheckoutData {
  shipping_method: "courier" | "locker";
  address: {
    city: string;
    street: string;
    number: string;
    apt: string;
    // zip: string;
  };
  payment: {
    method: "card" | "bit";
    installments: number;
  };
  agreed_to_terms: boolean;
  agreed_to_privacy: boolean;
  agreed_to_returns: boolean;
}

//// local postgres approach
export async function createOrderTx(input: {
  customer: string;
  items: any[];
  formData: ICheckoutData;
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const orderId = randomUUID();
    const messageId = randomUUID();

    await client.query(
      `INSERT INTO orders 
      (id, customer_id, shipping_method, address, payment, agreed_to_terms, agreed_to_privacy, agreed_to_returns) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        orderId,
        input.customer,
        input.formData.shipping_method,
        input.formData.address,
        input.formData.payment,
        input.formData.agreed_to_terms,
        input.formData.agreed_to_privacy,
        input.formData.agreed_to_returns,
      ]
    );

    logger.info("order stored in TABLE (orders) ");

    //// Create an event for the outbox Table
    const event = {
      type: RK.ORDER_CREATED,
      occurredAt: new Date().toISOString(),
      orderId,
      customerId: input.customer,
      items: input.items ?? [],
    };

    const headers = { messageId, correlationId: orderId };

    //// Insert into outbox
    await client.query(
      `INSERT INTO outbox (exchange, routing_key, payload, headers)
       VALUES ($1,$2,$3,$4)`,
      [EX.ORDERS_EVENTS, RK.ORDER_CREATED, event, headers]
    );
    logger.info("order stored in TABLE (outbox) ");

    await client.query("COMMIT");
    return { orderId, messageId };
  } catch (e) {
    await client.query("ROLLBACK");
    logger.info("failed saving order to orders/oubox now ROLLBACK ");
    throw e;
  } finally {
    console.log("[orders] DB transaction completed");
    client.release();
  }
}
