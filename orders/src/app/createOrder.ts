// orders/app/createOrder.ts
import { EX, RK } from "../features/topics.js";
import { pool, supabase } from "../infra/db.js";
import { randomUUID } from "crypto";
import { logger } from "../logger.js";

//// local postgres approach
export async function createOrderTx(input: { customer: string; items: any[] }) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const orderId = randomUUID();
    const messageId = randomUUID();

    await client.query("INSERT INTO orders (id, customer_id) VALUES ($1, $2)", [
      orderId,
      input.customer,
    ]);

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
