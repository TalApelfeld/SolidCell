// orders/src/orchestrator.ts
import amqplib from "amqplib";
import type {
  Channel,
  ChannelModel,
  Connection,
  ConsumeMessage,
} from "amqplib";
import { randomUUID } from "crypto";
import { setOrderStatus } from "./app/ordersRepo.js";

const AMQP_URL = process.env.AMQP_URL ?? "amqp://guest:guest@localhost:5672/";
const ORDERS_EVENTS_EX = "orders.events.v1"; // topic (you already use this)
const ORDERS_CMDS_EX = "orders.commands.v3"; // direct (new)
const INV_EVENTS_EX = "inventory.events.v3"; // topic (new)
const ORDERS_ORCH_Q = "orders.orchestrator.v3.q"; // this service's queue
const PAY_EVENTS_EX = "payments.events.v1";

export async function startOrdersOrchestrator() {
  const conn: ChannelModel = await amqplib.connect(AMQP_URL);
  const ch: Channel = await conn.createChannel();
  await ch.prefetch(20);

  // Exchanges
  await ch.assertExchange(ORDERS_EVENTS_EX, "topic", { durable: true });
  await ch.assertExchange(ORDERS_CMDS_EX, "direct", { durable: true });
  await ch.assertExchange(INV_EVENTS_EX, "topic", { durable: true });
  await ch.assertExchange(PAY_EVENTS_EX, "topic", { durable: true });

  // Our queue + bindings
  await ch.assertQueue(ORDERS_ORCH_Q, { durable: true });
  await ch.bindQueue(ORDERS_ORCH_Q, ORDERS_EVENTS_EX, "order.created"); // listen for new orders
  await ch.bindQueue(ORDERS_ORCH_Q, INV_EVENTS_EX, "inventory.*"); // listen for results
  await ch.bindQueue(ORDERS_ORCH_Q, PAY_EVENTS_EX, "payment.*");

  await ch.consume(ORDERS_ORCH_Q, async (msg) => {
    if (!msg) return;
    try {
      const rk = msg.fields.routingKey;
      const body = JSON.parse(msg.content.toString());

      if (rk === "order.created") {
        //// Write to file

        const command = {
          orderId: body.orderId,
          items: body.items ?? [],
          customerId: body.customerId,
        };

        ch.publish(
          ORDERS_CMDS_EX,
          "reserve.inventory",
          Buffer.from(JSON.stringify(command)),
          {
            contentType: "application/json",
            deliveryMode: 2,
            messageId: randomUUID(),
            correlationId: body.orderId,
          }
        );

        //// Write to file

        console.log(`[orders-orch] -> reserve.inventory for ${body.orderId}`);
      } else if (rk.startsWith("inventory.")) {
        // Handle inventory results
        if (rk === "inventory.reserved") {
          //// Write to file

          const command = {
            orderId: body.orderId,
            amount: 10,
            customerId: body.customerId ?? "anon",
          };
          ch.publish(
            ORDERS_CMDS_EX,
            "charge.payment",
            Buffer.from(JSON.stringify(command)),
            {
              contentType: "application/json",
              deliveryMode: 2,
              messageId: randomUUID(),
              correlationId: body.orderId,
            }
          );

          //// Write to file

          console.log(`[orders-orch] -> charge.payment for ${body.orderId}`);
        } else if (rk === "inventory.out_of_stock") {
          console.log(`[orders-orch] out_of_stock for order ${body.orderId}`);
          // later: cancel or notify user
        }
      } else if (rk === "payment.authorized") {
        await setOrderStatus(body.orderId, "FULFILLED");

        //// Write to file

        // (optional) emit order.fulfilled
        ch.publish(
          ORDERS_EVENTS_EX,
          "order.fulfilled",
          Buffer.from(
            JSON.stringify({
              orderId: body.orderId,
              at: new Date().toISOString(),
            })
          ),
          {
            contentType: "application/json",
            deliveryMode: 2,
            messageId: randomUUID(),
            correlationId: body.orderId,
          }
        );
        //// Write to file

        console.log(`[orders-orch] order ${body.orderId} FULFILLED`);
      } else if (rk === "payment.failed") {
        await setOrderStatus(body.orderId, "CANCELLED");
        //// Write to file

        // compensation: release inventory
        const cmd = { orderId: body.orderId, items: body.items ?? [] };
        ch.publish(
          ORDERS_CMDS_EX,
          "release.inventory",
          Buffer.from(JSON.stringify(cmd)),
          {
            contentType: "application/json",
            deliveryMode: 2,
            messageId: randomUUID(),
            correlationId: body.orderId,
          }
        );
        //// Write to file

        console.log(
          `[orders-orch] order ${body.orderId} CANCELLED -> release.inventory`
        );
      }

      ch.ack(msg);
    } catch (e) {
      console.error("[orders-orch] handler error", e);
      ch.nack(msg, false, true);
    }
  });

  console.log("[orders-orch] listening…");
}
