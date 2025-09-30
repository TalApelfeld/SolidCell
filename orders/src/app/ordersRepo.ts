// orders/app/ordersRepo.ts

import { pool, supabase } from "../infra/db.js";

// Set order status
// export async function setOrderStatus(
//   orderId: string,
//   status: "PENDING" | "FULFILLED" | "CANCELLED"
// ) {
//   const { error } = await supabase
//     .from("orders")
//     .update({
//       status: status,
//       // updated_at: new Date().toISOString(),
//     })
//     .eq("id", orderId);

//   if (error) {
//     console.error(`[orders] Error updating order status:`, error);
//     throw error;
//   }

//   console.log(`[orders] Order ${orderId} status updated to ${status}`);
// }

//// local postgres approach
export async function setOrderStatus(
  orderId: string,
  status: "PENDING" | "FULFILLED" | "CANCELLED"
) {
  await pool.query("UPDATE orders SET status = $2 WHERE id = $1", [
    orderId,
    status,
  ]);
}
