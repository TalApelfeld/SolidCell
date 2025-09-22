import dotenv from "dotenv";
dotenv.config();
import amqplib from "amqplib";
import type { Channel, ChannelModel, Connection } from "amqplib";
import express from "express";
import { randomUUID } from "crypto";

// reuse your shared pg Pool helper if you want idempotency here too
// import { hasSeen, markSeen } from '../infra/idempotency'; // optional for v1

const AMQP_URL = process.env.AMQP_URL ?? "amqp://guest:guest@localhost:5672/";
const PORT = Number(process.env.PORT ?? 3003);

const ORDERS_CMDS_EX = "orders.commands.v3";
const PAY_EVENTS_EX = "payments.events.v1";
const PAY_CHARGE_Q = "payments.charge.v1.q";

async function start() {
  const conn: ChannelModel = await amqplib.connect(AMQP_URL);
  const ch: Channel = await conn.createChannel();
  await ch.prefetch(20);

  // topology
  await ch.assertExchange(ORDERS_CMDS_EX, "direct", { durable: true });
  await ch.assertExchange(PAY_EVENTS_EX, "topic", { durable: true });
  await ch.assertQueue(PAY_CHARGE_Q, { durable: true });
  await ch.bindQueue(PAY_CHARGE_Q, ORDERS_CMDS_EX, "charge.payment");

  await ch.consume(PAY_CHARGE_Q, async (msg) => {
    if (!msg) return;
    try {
      const {
        orderId,
        amount = 10,
        customerId = "anon",
      } = JSON.parse(msg.content.toString());

      // Simulate: fail if customerId === 'payfail'
      const ok = customerId !== "payfail";

      const evt = {
        eventId: randomUUID(),
        occurredAt: new Date().toISOString(),
        orderId,
        amount,
      };

      ch.publish(
        PAY_EVENTS_EX,
        ok ? "payment.authorized" : "payment.failed",
        Buffer.from(JSON.stringify(evt)),
        {
          contentType: "application/json",
          deliveryMode: 2,
          messageId: randomUUID(),
          correlationId: orderId,
        }
      );

      ch.ack(msg);
      console.log(
        `[payments] ${ok ? "authorized" : "failed"} order=${orderId}`
      );
    } catch (e) {
      console.error("[payments] handler error", e);
      ch.nack(msg, false, true);
    }
  });

  // tiny health server
  const app = express();
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.listen(PORT, () => console.log(`[payments] up on :${PORT}`));
}

start().catch((e) => {
  console.error(e);
  process.exit(1);
});
