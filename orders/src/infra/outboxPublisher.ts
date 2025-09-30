// orders/infra/outboxPublisher.ts
import { pool, supabase } from "./db.js";
import { ch } from "../index.js";
import { logger } from "../logger.js";

const BATCH = 10;

// export async function runOutboxPublisher() {
//   async function tick() {
//     let rows: any[] = [];

//     try {
//       // Call database function for atomic outbox processing
//       const { data, error } = await supabase.rpc("process_outbox_batch", {
//         p_batch_size: BATCH,
//       });

//       if (error) {
//         console.error("[outbox] Error fetching outbox messages:", error);
//         return;
//       }

//       rows = data?.messages || [];

//       if (rows.length === 0) {
//         console.log("[outbox] no messages to send");
//       }

//       // If there are messages, publish them all in a batch
//       if (rows.length !== 0) {
//         for (const m of rows) {
//           const props = {
//             contentType: "application/json",
//             deliveryMode: 2 as const,
//             messageId: m.payload.orderId,
//             // correlationId: m.headers.correlationId,
//             // headers: m.headers,
//           };

//           ch.publish(
//             m.exchange,
//             m.routing_key,
//             Buffer.from(JSON.stringify(m.payload)),
//             props
//           );
//         }

//         // Wait for all messages to be confirmed
//         await ch.waitForConfirms();

//         // Mark messages as processed
//         const ids = rows.map((r) => r.id);
//         const { error: deleteError } = await supabase.rpc(
//           "mark_outbox_processed",
//           {
//             p_message_ids: ids,
//           }
//         );

//         if (deleteError) {
//           console.error(
//             "[outbox] Error marking messages as processed:",
//             deleteError
//           );
//         } else {
//           console.log(`[outbox] Processed ${rows.length} messages`);
//         }
//       }
//     } catch (e) {
//       console.error("[outbox] Error in outbox publisher:", e);
//       // Safe to retry later (consumers are idempotent)
//     } finally {
//       // Schedule next tick
//       setTimeout(tick, rows.length === 0 ? 3000 : 0);
//     }
//   }

//   tick();
// }

export async function runOutboxPublisher() {
  async function tick() {
    const client = await pool.connect();

    let rows: any[] = [];

    try {
      await client.query("BEGIN");
      const res = await client.query(
        `SELECT id, exchange, routing_key, payload, headers
         FROM outbox
         ORDER BY id
         FOR UPDATE SKIP LOCKED
         LIMIT $1`,
        [BATCH]
      );

      rows = res.rows;

      if (rows.length === 0) {
        console.log("[outbox] no messages to send");
      }

      //// if there are messages, publish them all in a batch
      if (rows.length !== 0) {
        for (const m of rows) {
          const props = {
            contentType: "application/json",
            deliveryMode: 2 as const,
            messageId: m.headers.messageId,
            correlationId: m.headers.correlationId,
            headers: m.headers,
          };
          ch.publish(
            m.exchange,
            m.routing_key,
            Buffer.from(JSON.stringify(m.payload)),
            props
          );
        }

        //// wait for all messages to be confirmed
        await ch.waitForConfirms();
        logger.info("orders published from (outbox) ");

        //// then delete from outbox Table
        const ids = rows.map((r) => r.id);
        await client.query(`DELETE FROM outbox WHERE id = ANY($1::bigint[])`, [
          ids,
        ]);
      }

      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      logger.info("failed publish from outbox ");
      // log error; safe to retry later (consumers are idempotent)
    } finally {
      client.release();
      setTimeout(tick, rows.length === 0 ? 3000 : 0);
    }
  }

  tick();
}
