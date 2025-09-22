// inventory/infra/idempotency.ts
import { supabase } from "./db.js";

export async function hasSeen(messageId: string): Promise<boolean> {
  const { count, error } = await supabase
    .from("processed_messages")
    .select("message_id", { count: "exact", head: true })
    .eq("message_id", messageId);

  if (error) {
    // decide if you want to log/throw; mirroring your original, we'll just treat as not seen
    console.error("[processed_messages] hasSeen error:", error);
    return false;
  }
  return (count ?? 0) > 0;
}

export async function markSeen(messageId: string): Promise<void> {
  // Upsert avoids duplicate errors; if the row exists, it’s a no-op update.
  const { error } = await supabase.from("processed_messages").upsert(
    { message_id: messageId },
    { onConflict: "message_id" } // requires UNIQUE(processed_messages.message_id)
  );

  if (error) {
    // mirror your original “ignore duplicate key” semantics by swallowing errors,
    // but log anything unexpected for observability
    console.error("[processed_messages] markSeen error:", error);
  }
}

//// local postgres approach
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
