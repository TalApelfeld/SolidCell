// payments/infra/idempotency.ts
// import { pool } from "./db.js";

// export async function hasSeen(messageId: string): Promise<boolean> {
//   const r = await pool.query(
//     "SELECT 1 FROM processed_messages WHERE message_id=$1",
//     [messageId]
//   );
//   return r.rowCount ? r.rowCount > 0 : false;
// }
// export async function markSeen(messageId: string): Promise<void> {
//   try {
//     await pool.query(
//       "INSERT INTO processed_messages (message_id) VALUES ($1)",
//       [messageId]
//     );
//   } catch (_) {
//     /* ignore duplicate key */
//   }
// }
