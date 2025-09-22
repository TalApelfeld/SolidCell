// import type { Pool } from "pg";
import type { Request, Response } from "express";
import { supabase } from "../infra/db.js";

export async function releaseExpiredHolds(_req: Request, res: Response) {
  try {
    const { data, error } = await supabase.rpc("release_expired_holds");

    if (error) {
      console.error("[inventory] releaseExpiredHolds rpc error:", error);
      return res.status(500).json({ error: error.message });
    }

    // data is an array like: [{ sku: 'APL-CASE-16-CLR', released_qty: 2 }, ...]
    const totalReleased = (data ?? []).reduce(
      (sum: number, r: any) => sum + (r.released_qty ?? 0),
      0
    );

    return res.status(200).json({
      ok: true,
      totalReleased,
      items: data ?? [],
    });
  } catch (e: any) {
    console.error("[inventory] releaseExpiredHolds failed:", e);
    return res.status(500).json({ error: "Failed to release expired holds" });
  }
}

//// local Postgres approach
// export async function releaseExpiredHolds(db: Pool) {
//   const client = await db.connect();
//   await client.query("BEGIN");
//   try {
//     const expired = await client.query(
//       `UPDATE reservations
//        SET status = 'CANCELLED', updated_at = now()
//        WHERE status = 'PENDING' AND expires_at < now()
//        RETURNING sku, qty`
//     );

//     if ((expired.rowCount ?? 0) > 0) {
//       await client.query(
//         `UPDATE inventory i
//              SET reserved = i.reserved - e.qty,
//                  version  = i.version + 1,
//                  updated_at = now()
//              FROM (SELECT sku, qty FROM reservations WHERE status = 'CANCELLED' AND expires_at < now()) e
//              WHERE i.sku = e.sku`
//       );
//     }

//     await client.query("COMMIT");
//   } catch (e) {
//     await client.query("ROLLBACK");
//     console.error("[inventory] releaseExpiredHolds failed:", e);
//   } finally {
//     client.release();
//   }
// }
