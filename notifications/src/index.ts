// notifications/src/index.ts
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { AMQP_URL, EX, Q, RK, SETTINGS } from "./features/topics.js";
import { createBroker, type Topology } from "./infra/broker.js";
import { retryWithDlq } from "./middlewares/retry.js";
import { Consumer } from "./infra/consumer.js";
import { OrderCreated } from "./infra/schemas.js";
import { sendEmailOnOrderCreated } from "./features/handlers.js";
import { idempotent } from "./middlewares/idempotent.js";
import { validate } from "./middlewares/validate.js";

async function main() {
  const topology: Topology = {
    exchanges: [
      { name: EX.ORDERS_EVENTS, type: "topic" },
      { name: EX.RETRY, type: "topic" },
      { name: EX.ROUTE, type: "direct" },
    ],
    queues: [
      {
        name: Q.MAIN,
        options: {
          deadLetterExchange: EX.RETRY,
          deadLetterRoutingKey: RK.NOTIF_CREATED_RETRY,
        },
      },
      {
        name: Q.RETRY,
        options: {
          messageTtl: SETTINGS.RETRY_TTL_MS,
          deadLetterExchange: EX.ROUTE,
          deadLetterRoutingKey: RK.NOTIF_CREATED_ROUTE, // back to MAIN
        },
      },
      { name: Q.DLQ },
    ],
    bindings: [
      // incoming event
      {
        queue: Q.MAIN,
        exchange: EX.ORDERS_EVENTS,
        routingKey: RK.ORDER_CREATED,
      },
      // route back from retry
      { queue: Q.MAIN, exchange: EX.ROUTE, routingKey: RK.NOTIF_CREATED_ROUTE },
      // retry & DLQ
      {
        queue: Q.RETRY,
        exchange: EX.RETRY,
        routingKey: RK.NOTIF_CREATED_RETRY,
      },
      { queue: Q.DLQ, exchange: EX.RETRY, routingKey: RK.NOTIF_CREATED_DEAD },
    ],
  } as const;

  const broker = await createBroker(AMQP_URL, topology);

  const retryMw = retryWithDlq({
    maxRetries: SETTINGS.MAX_RETRIES,
    publishToDlq: (content, headers) => {
      broker.publish(EX.RETRY, RK.NOTIF_CREATED_DEAD, content, { headers });
    },
  });

  new Consumer<OrderCreated>(broker.ch, Q.MAIN, sendEmailOnOrderCreated)
    .use(idempotent)
    .use(validate(OrderCreated))
    .use(retryMw)
    .start();

  // simple health endpoint (optional)
  const app = express();

  app.use(express.json());

  // app.use(
  //   cors({
  //     origin: ["http://localhost:5173", "http://10.0.0.11:5173"], // <- no trailing slash
  //     credentials: true,
  //   })
  // );

  app.get("/test", (_req, res) => {
    res.send("<h1> method worked</h1>");
  });

  app.get("/test2", (_req, res) => {
    res.send("<h1> method worked</h1>");
  });
  app.get("/test3", (_req, res) => {
    res.send("<h1> method worked</h1>");
  });

  app.get("/health", (req, res) => {
    res
      .status(200)
      .json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  const PORT = Number(process.env.PORT ?? 3010);

  app.listen(PORT, "0.0.0.0", () =>
    console.log(`[notifications] HTTP on :${PORT}`)
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
