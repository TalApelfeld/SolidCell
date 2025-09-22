// inventory/features/handlers.ts
import { supabase } from "../infra/db.js";
import { logger } from "../logger.js";

type Item = { sku: string; qty: number };
type payload = { orderId: string; items: Item[]; customerId: string };
type Id = { orderId: string };

// Helper function to clean up reservations for an order
async function cleanupReservations(orderId: string) {
  try {
    // Get all reservations for this order to rollback inventory
    const { data: reservations } = await supabase
      .from("reservations")
      .select("sku, qty")
      .eq("order_id", orderId)
      .eq("status", "PENDING");

    if (reservations) {
      // Rollback inventory reservations
      for (const reservation of reservations) {
        const { data: currentInventory } = await supabase
          .from("inventory")
          .select("reserved, version")
          .eq("sku", reservation.sku)
          .single();

        if (currentInventory) {
          await supabase
            .from("inventory")
            .update({
              reserved: Math.max(
                0,
                currentInventory.reserved - reservation.qty
              ),
              version: currentInventory.version + 1,
              updated_at: new Date().toISOString(),
            })
            .eq("sku", reservation.sku);
        }
      }
    }

    // Delete all reservations for this order
    await supabase
      .from("reservations")
      .delete()
      .eq("order_id", orderId)
      .eq("status", "PENDING");
  } catch (error) {
    console.error(
      `[inventory] Error cleaning up reservations for order ${orderId}:`,
      error
    );
  }
}

export function makeHandlers(opts: {
  publishReserved: (orderId: string, corrId: string) => void;
  publishOutOfStock: (orderId: string, corrId: string) => void;
}) {
  // Reserve: PENDING hold (does NOT subtract on_hand yet)
  async function reserve(payload: payload) {
    const { orderId } = payload;

    logger.info("[INVENTORY] recviced reserve.inventory", {
      msgID: payload.orderId,
    });
    try {
      // Aggregate duplicates in the payload
      const required = new Map<string, number>();

      for (const item of payload.items) {
        required.set(item.sku, (required.get(item.sku) ?? 0) + item.qty);
      }

      // Convert Map to array for database function
      const itemsArray = Array.from(required.entries()).map(([sku, qty]) => ({
        sku,
        qty,
      }));

      // Call database function for atomic reservation
      const { data, error } = await supabase.rpc("reserve_inventory", {
        p_order_id: payload.orderId,
        p_items: itemsArray,
        p_expires_minutes: 15,
      });

      if (error) {
        console.error(
          `[inventory] reserve failed for order ${orderId}:`,
          error
        );
        opts.publishOutOfStock(payload.orderId, orderId);
        return;
      }

      // Check result from database function
      if (data.success) {
        opts.publishReserved(payload.orderId, orderId);
        console.log(
          `[inventory] reserved for order ${orderId}; items=`,
          Object.fromEntries(required)
        );
      } else {
        console.log(`[inventory] reservation failed: ${data.message}`);
        opts.publishOutOfStock(payload.orderId, orderId);
      }
    } catch (e) {
      console.error(`[inventory] reserve failed for order ${orderId}:`, e);
      opts.publishOutOfStock(payload.orderId, orderId);
    }
  }

  //// local appraoch
  // Reserve: PENDING hold (does NOT subtract on_hand yet)
  // async function reserve(payload: payload, corrId: string) {
  //   console.log("[inventory] recived 'inventory.reserve'");

  //   const client = await pool.connect();
  //   console.log("connected to db");

  //   try {
  //     console.log("enterd try");
  //     // aggregate duplicates in the payload, like your original code
  //     const required = new Map<string, number>();

  //     for (const i of payload.items)
  //       required.set(i.sku, (required.get(i.sku) ?? 0) + i.qty);

  //     await client.query("BEGIN");
  //     // Try to reserve each SKU atomically
  //     for (const [sku, qty] of required) {
  //       const sql = `
  //         WITH ins AS (
  //           INSERT INTO reservations (order_id, sku, qty, status, expires_at)
  //           VALUES ($3, $2, $1, 'PENDING', now() + interval '15 minutes')
  //           ON CONFLICT (order_id, sku) DO NOTHING
  //           RETURNING order_id, sku, qty
  //         ),
  //         upd AS (
  //           UPDATE inventory i
  //           SET reserved = i.reserved + ins.qty,
  //               version  = i.version + 1,
  //               updated_at = now()
  //           FROM ins
  //           WHERE i.sku = ins.sku
  //             AND (i.on_hand - i.reserved) >= ins.qty
  //           RETURNING i.sku
  //       ),
  //       -- If we inserted a reservation but couldn't reserve inventory, delete that reservation (compensation)
  //         cleanup AS (
  //           DELETE FROM reservations r
  //           USING ins
  //           WHERE r.order_id = ins.order_id
  //             AND r.sku = ins.sku
  //             AND NOT EXISTS (SELECT 1 FROM upd WHERE upd.sku = r.sku)
  //           RETURNING r.sku
  //         )
  //         SELECT
  //           (SELECT sku FROM upd LIMIT 1)    AS reserved_sku,   -- success if not null
  //           (SELECT sku FROM cleanup LIMIT 1) AS cleaned_up_sku; -- non-null if we had to undo
  //       `;
  //       const res = await client.query(sql, [qty, sku, payload.orderId]);

  //       if (res.rowCount === 0) {
  //         // Either not enough stock OR duplicate idempotent call with same order+sku.
  //         // We need to detect true insufficiency. Check availability once more:
  //         const check = await client.query(
  //           `SELECT (on_hand - reserved) AS available FROM inventory WHERE sku = $1`,
  //           [sku]
  //         );
  //         const available = check.rows[0]?.available ?? 0;
  //         if (available < qty) {
  //           // Not enough stock → rollback entire order reservation
  //           await client.query("ROLLBACK");
  //           opts.publishOutOfStock(payload.orderId, corrId);

  //           console.log(
  //             `[inventory] 'inventory.out_of_stock' for order ${corrId} (sku=${sku})`
  //           );
  //           return;
  //         } else {
  //           // If availability is fine, the conflict was idempotency; proceed
  //         }
  //       }
  //     }

  //     await client.query("COMMIT");

  //     opts.publishReserved(payload.orderId, corrId);

  //     console.log(
  //       `[inventory] reserved for order ${corrId}; items=`,
  //       Object.fromEntries(required)
  //     );
  //   } catch (e) {
  //     await client.query("ROLLBACK");
  //     console.error(`[inventory] reserve failed for order ${corrId}:`, e);
  //     // Conservative: tell the saga it failed so the order can be cancelled or retried
  //     opts.publishOutOfStock(payload.orderId, corrId);
  //   } finally {
  //     client.release();
  //   }
  // }
  // Release: cancel pending holds (used on payment failure/timeout)
  const release = async (payload: payload) => {
    try {
      console.log(
        `[inventory] releasing reservations for order ${payload.orderId}`
      );

      // Call database function for atomic release
      const { data, error } = await supabase.rpc("release_inventory", {
        p_order_id: payload.orderId,
      });

      if (error) {
        console.error(`[inventory] Error releasing reservations:`, error);
        return;
      }

      console.log(
        `[inventory] Successfully released ${data.lines_released} reservations for order ${payload.orderId}`
      );
    } catch (e) {
      console.error(
        `[inventory] release failed for order ${payload.orderId}:`,
        e
      );
    }
  };

  //// local approach
  // Release: cancel pending holds (used on payment failure/timeout)
  // const release = async (payload: payload) => {
  //   const client = await pool.connect();
  //   await client.query("BEGIN");
  //   try {
  //     // 1) Move PENDING -> CANCELLED for this order
  //     const toRelease = await client.query(
  //       `UPDATE reservations
  //        SET status = 'CANCELLED', updated_at = now()
  //        WHERE order_id = $1 AND status = 'PENDING'
  //        RETURNING sku, qty`,
  //       [payload.orderId]
  //     );

  //     if ((toRelease.rowCount ?? 0) > 0) {
  //       // 2) Decrease reserved per returned rows
  //       await client.query(
  //         `UPDATE inventory i
  //          SET reserved = i.reserved - r.qty,
  //              version  = i.version + 1,
  //              updated_at = now()
  //          FROM (SELECT sku, qty FROM reservations WHERE order_id = $1 AND status = 'CANCELLED') r
  //          WHERE i.sku = r.sku`,
  //         [payload.orderId]
  //       );
  //     }

  //     await client.query("COMMIT");
  //   } catch (e) {
  //     await client.query("ROLLBACK");
  //     console.error(
  //       `[inventory] release failed for order ${payload.orderId}:`,
  //       e
  //     );
  //   } finally {
  //     client.release();
  //   }
  // };

  // Update: confirm allocation after payment success
  // Update: confirm allocation after payment success
  const update = async (orderId: Id) => {
    console.log("got 'payment.fulfilled'");

    try {
      // Call database function for atomic commit
      const { data, error } = await supabase.rpc("commit_inventory", {
        p_order_id: orderId.orderId,
      });

      if (error) {
        console.error(`[inventory] Error committing reservations:`, error);
        throw error;
      }

      if (data.success) {
        console.log(
          `[inventory] Successfully committed ${data.lines_committed} lines for order ${orderId.orderId}`
        );
        return { linesCommitted: data.lines_committed };
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      console.error(
        `[inventory] update failed for order ${orderId.orderId}:`,
        err
      );
      throw err;
    }
  };

  //// local postgres approach
  // const update = async (orderId: Id) => {
  //   console.log("got 'payment.fulfilled']");
  //   const client = await pool.connect();
  //   try {
  //     await client.query("BEGIN");

  //     const sql = `
  //     -- PaymentSucceeded -> Confirm allocation
  //     WITH to_commit AS (
  //       UPDATE reservations
  //       SET status = 'COMMITTED', updated_at = now()
  //       WHERE order_id = $1 AND status = 'PENDING'
  //       RETURNING sku, qty
  //     )
  //     UPDATE inventory i
  //     SET on_hand = i.on_hand - c.qty,
  //         reserved = i.reserved - c.qty,
  //         version  = i.version + 1,
  //         updated_at = now()
  //     FROM to_commit c
  //     WHERE i.sku = c.sku;
  //   `;

  //     const res = await client.query(sql, [orderId.orderId]);
  //     await client.query("COMMIT");

  //     // res.rowCount === number of inventory rows updated (i.e., lines confirmed)
  //     return { linesCommitted: res.rowCount };
  //   } catch (err) {
  //     await client.query("ROLLBACK");
  //     throw err;
  //   } finally {
  //     client.release();
  //   }
  // };

  return { reserve, release, update };
}
