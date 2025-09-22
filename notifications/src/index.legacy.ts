import dotenv from "dotenv";
dotenv.config();
import amqplib from "amqplib";
import type {
  Channel,
  ChannelModel,
  Connection,
  ConsumeMessage,
} from "amqplib";
import { hasSeen, markSeen } from "./infra/idempotency.js";

const AMQP_URL = process.env.AMQP_URL ?? "amqp://guest:guest@localhost:5672/";
const MAIN_Q = "notifications.order.created.q.v5";
const RETRY_Q = "notifications.order.created.retry.q.v4";
const DLQ = "notifications.order.created.dlq.v4";
const MAX_RETRIES = 3;

function getRetryCount(msg: ConsumeMessage): number {
  // Rabbit sets x-death entries when message is dead-lettered
  if (!msg.properties.headers) return 0;
  const death = (msg.properties.headers["x-death"] ?? []) as Array<any>;
  // Sum counts across x-death entries for this message
  return death.reduce(
    (sum, d) => sum + (typeof d.count === "number" ? d.count : 0),
    0
  );
}

async function main() {
  const conn: ChannelModel = await amqplib.connect(AMQP_URL);
  const ch: Channel = await conn.createChannel();

  //// If a producer service already asserted the exchange, what should the consumer do?
  ////You have two safe options:

  //// A) Declare (assert) the same exchange again on the consumer.
  //// Declarations are idempotent as long as the parameters match exactly (type, durability, auto-delete, arguments).
  //// This is common and recommended—it ensures the exchange exists before you bind the queue.
  //// If it doesn’t exist, your declare will create it;
  //// if it exists with different properties, RabbitMQ will close the channel with a precondition error, which is good—it surfaces a misconfiguration.

  //// B) Only declare your queue and bind it to the exchange.
  //// This works if you’re certain the exchange already exists with the expected properties.
  //// If it doesn’t exist, queueBind will fail (channel exception). This puts an external requirement on environment provisioning.

  //// Practical advice: Most teams declare topology on both sides (producer and consumer) with identical parameters,
  ////  or centralize it in an infra step (Terraform/Helm/operator). If you don’t centralize, asserting on both sides is the safer default.

  //// Exchanges
  await ch.assertExchange("orders.events.v6", "topic", { durable: true });
  await ch.assertExchange("notifications.retry.v4", "topic", { durable: true });
  await ch.assertExchange("notifications.route.v4", "direct", {
    durable: true,
  });

  //// Queues
  await ch.assertQueue(MAIN_Q, {
    durable: true,
    deadLetterExchange: "notifications.retry.v4",
    deadLetterRoutingKey: "notifications.order.created.retry",
  });
  await ch.assertQueue(RETRY_Q, {
    durable: true,
    messageTtl: 5000, // 5s delay
    deadLetterExchange: "notifications.route.v4",
    deadLetterRoutingKey: "notifications.order.created", // route back to MAIN_Q
  });
  await ch.assertQueue(DLQ, { durable: true });

  //// Bindings
  await ch.bindQueue(MAIN_Q, "orders.events.v6", "order.created"); // initial event
  await ch.bindQueue(
    MAIN_Q,
    "notifications.route.v4",
    "notifications.order.created"
  );
  //// requeue path
  await ch.bindQueue(
    RETRY_Q,
    "notifications.retry.v4",
    "notifications.order.created.retry"
  );
  await ch.bindQueue(
    DLQ,
    "notifications.retry.v4",
    "notifications.order.created.dead"
  );

  await ch.prefetch(20);

  await ch.consume(MAIN_Q, async (msg) => {
    if (!msg) return;

    const messageId = msg.properties.messageId;
    if (!messageId) {
      ch.reject(msg, false);
      return;
    } // enforce discipline

    try {
      if (await hasSeen(messageId)) {
        ch.ack(msg);
        return;
      }

      const payload = JSON.parse(msg.content.toString());

      // Simulate a failure to see retries: send customerId="fail" in the order POST body
      if (payload.customerId === "fail") {
        throw new Error("Simulated email provider outage");
      }

      //// Write to file

      console.log(
        `[notifications] email to customer=${payload.customerId} order=${payload.orderId}`
      );

      await markSeen(messageId); // mark only after success

      ch.ack(msg);
    } catch (err) {
      // keep your existing retry/DLQ decision here (x-death based)
      const attempts = getRetryCount(msg);
      if (attempts >= MAX_RETRIES) {
        // Publish to DLQ (parking) and ACK original so it doesn't loop forever
        ch.publish(
          "notifications.retry.v4",
          "notifications.order.created.dead",
          msg.content,
          {
            contentType: "application/json",
            headers: {
              originalRoutingKey: msg.fields.routingKey,
              reason: String(err),
            },
          }
        );
        ch.ack(msg);
        console.warn(`[notifications] moved to DLQ after ${attempts} attempts`);
      } else {
        // Trigger DLX to retry queue (delay -> back to MAIN_Q)
        ch.reject(msg, false); // requeue=false => dead-letter to notifications.retry -> RETRY_Q
        console.warn(
          `[notifications] will retry (attempt ${attempts}/${MAX_RETRIES})`
        );
      }
    }
  });

  console.log("[notifications] listening with retry + DLQ…");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
