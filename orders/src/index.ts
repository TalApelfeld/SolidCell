//orders/src/index.ts
import dotenv from "dotenv";
dotenv.config({ path: `.env.${process.env.NODE_ENV}` });
import express from "express";
import cors from "cors";
import type { Errback, Request, Response, NextFunction } from "express";
import amqplib from "amqplib";
import type { ChannelModel, ConfirmChannel, Connection } from "amqplib";
import { createOrderTx } from "./app/createOrder.js";

import { startOrdersOrchestrator } from "./orchestrator.js";
import { sseManager } from "./infra/sseManager.js";
import { pool } from "./infra/db.js";
import { AMQP_URL } from "./features/topics.js";
import { runOutboxPublisher } from "./infra/outboxPublisher.js";

const PORT = Number(process.env.PORT ?? 3001);

let conn: ChannelModel;
export let ch: ConfirmChannel;

async function initRabbit() {
  conn = await amqplib.connect(AMQP_URL!);
  ch = await conn.createConfirmChannel(); // <-- ConfirmChannel
  await ch.assertExchange("orders.events.v1", "topic", {
    durable: true,
  });

  console.log("[orders] Rabbit initialized");
}

const app = express();
app.use(express.json());
// app.use(
//   cors({
//     origin: ["http://localhost:5173", "http://10.0.0.11:5173"], // <- no trailing slash
//     credentials: true,
//   })
// );

app.get("/orders/:orderId/status/stream", (req, res) => {
  const { orderId } = req.params;
  sseManager.addConnection(orderId, res);
});

// Optional: Polling fallback endpoint
app.get("/orders/:orderId/status", async (req, res) => {
  try {
    const { orderId } = req.params;
    const result = await pool.query(
      "SELECT id, status, created_at, updated_at FROM orders WHERE id = $1",
      [orderId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/orders", async (req, res, next) => {
  try {
    const { customerId, items, formData } = req.body ?? {};

    const customer = customerId ?? "guest";

    const { orderId } = await createOrderTx({
      customer,
      items: items ?? [],
      formData: formData ?? {},
    });

    res.status(201).json({ orderId });
  } catch (e) {
    next(e);
  }
});

app.get("/orders", async (req, res) => {
  const data = await pool.query("SELECT * FROM orders");
  res.status(200).json({ count: data.rowCount, data: data.rows });
});

app.get("/health", (req, res) => {
  res
    .status(200)
    .json({ status: "healthy", timestamp: new Date().toISOString() });
});

app.use((err: Errback, req: Request, res: Response, next: NextFunction) => {
  console.error("[orders] Error:", err);
  res.status(500).json({ error: "Internal Server Error" });
});

initRabbit().then(async () => {
  //// Start the Express server
  app.listen(PORT, "0.0.0.0", () =>
    console.log(`[orders] listening on :${PORT}`)
  );

  //// Start the orchestrator (await ensures Q/Bindings exist)
  await startOrdersOrchestrator();

  //// Start the outbox publisher (only after bindings exist)
  runOutboxPublisher().catch(console.error);
});
