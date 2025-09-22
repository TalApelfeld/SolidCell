// orders/app/createOrder.ts
import { EX, RK } from "../features/topics.js";
import { supabase } from "../infra/db.js";
import { randomUUID } from "crypto";

// Create order with outbox pattern
export async function createOrderTx(input: {
  customerId: string;
  items: any[];
}) {
  const orderId = randomUUID();
  const messageId = randomUUID();

  try {
    // 1) Insert order
    const { error: orderError } = await supabase.from("orders").insert({
      id: orderId,
      customer_id: input.customerId,
    });

    if (orderError) {
      console.error(`[orders] Error creating order:`, orderError);
      throw orderError;
    }

    // 2) Create event for outbox
    const event = {
      type: RK.ORDER_CREATED,
      occurredAt: new Date().toISOString(),
      orderId,
      customerId: input.customerId,
      items: input.items ?? [],
    };

    // const headers = { messageId, correlationId: orderId };

    // 3) Insert into outbox
    const { error: outboxError } = await supabase.from("outbox").insert({
      exchange: EX.ORDERS_EVENTS,
      routing_key: RK.ORDER_CREATED,
      payload: event,
      // headers: headers,
    });

    if (outboxError) {
      console.error(`[orders] Error inserting into outbox:`, outboxError);

      // Rollback: delete the created order
      await supabase.from("orders").delete().eq("id", orderId);

      throw outboxError;
    }

    console.log("[orders] DB transaction completed");

    return { orderId, messageId };
  } catch (e) {
    console.error(`[orders] createOrderTx failed:`, e);

    // Additional cleanup attempt
    try {
      await supabase.from("orders").delete().eq("id", orderId);
      await supabase
        .from("outbox")
        .delete()
        .eq("headers->correlationId", orderId);
    } catch (cleanupError) {
      console.error(`[orders] Cleanup failed:`, cleanupError);
    }

    throw e;
  }
}

//// local postgres approach
// export async function createOrderTx(input: {
//   customerId: string;
//   items: any[];
// }) {
//   const client = await pool.connect();

//   try {
//     await client.query("BEGIN");

//     const orderId = randomUUID();
//     const messageId = randomUUID();

//     await client.query("INSERT INTO orders (id, customer_id) VALUES ($1, $2)", [
//       orderId,
//       input.customerId,
//     ]);

//     logLineSync(`[orders DB] -> order ${orderId} created in DB`);

//     //// Create an event for the outbox Table
//     const event = {
//       type: RK.ORDER_CREATED,
//       occurredAt: new Date().toISOString(),
//       orderId,
//       customerId: input.customerId,
//       items: input.items ?? [],
//     };

//     const headers = { messageId, correlationId: orderId };

//     //// Insert into outbox
//     await client.query(
//       `INSERT INTO outbox (exchange, routing_key, payload, headers)
//        VALUES ($1,$2,$3,$4)`,
//       [EX.ORDERS_EVENTS, RK.ORDER_CREATED, event, headers]
//     );

//     logLineSync(`[orders DB] -> inserting into outbox, messageId ${messageId}`);

//     await client.query("COMMIT");
//     return { orderId, messageId };
//   } catch (e) {
//     await client.query("ROLLBACK");
//     throw e;
//   } finally {
//     console.log("[orders] DB transaction completed");
//     client.release();
//   }
// }
