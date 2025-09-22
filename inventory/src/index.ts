import dotenv from "dotenv";
dotenv.config();

import express from "express";
import type { Request, Response } from "express";
import { phonesRouter } from "./Routes/phonesRoutes.js";
import { phoneCasesRouter } from "./Routes/phoneCasesRoutes.js";
import cors from "cors";
import { createBroker, type Topology } from "./infra/broker.js";
import { AMQP_URL, EX, Q, RK, SETTINGS } from "./features/topics.js";
import { makeInventoryPublishers } from "./features/publishers.js";
import { makeHandlers } from "./features/handlers.js";
import type { ConsumeMessage } from "amqplib";
import { hasSeen, markSeen } from "./infra/idempotency.js";

const PORT = Number(process.env.PORT ?? 3002);

async function main() {
  const topology: Topology = {
    exchanges: [
      { name: EX.ORDERS_CMDS_EX, type: "direct" },
      { name: EX.INV_EVENTS_EX, type: "topic" },
      { name: EX.RETRY, type: "topic" },
      { name: EX.ROUTE, type: "direct" },
    ],
    queues: [
      {
        name: Q.INV_RESERVE_Q,
        options: {
          deadLetterExchange: EX.RETRY,
          deadLetterRoutingKey: RK.RETRY,
        },
      },
      {
        name: Q.RETRY,
        options: {
          messageTtl: 5000,
          deadLetterExchange: EX.ROUTE,
          deadLetterRoutingKey: RK.ROUTE,
        },
      },
      { name: Q.DLQ },
    ],
    bindings: [
      {
        queue: Q.INV_RESERVE_Q,
        exchange: EX.ORDERS_CMDS_EX,
        routingKey: RK.RESERVE,
      },
      {
        queue: Q.INV_RESERVE_Q,
        exchange: EX.ORDERS_CMDS_EX,
        routingKey: RK.RELEASE,
      },
      {
        queue: Q.INV_RESERVE_Q,
        exchange: EX.ROUTE,
        routingKey: RK.ROUTE,
      },
      {
        queue: Q.INV_RESERVE_Q,
        exchange: EX.ORDERS_CMDS_EX,
        routingKey: RK.ORDER_FULFILLED,
      },
      { queue: Q.RETRY, exchange: EX.RETRY, routingKey: RK.RETRY },
      { queue: Q.DLQ, exchange: EX.RETRY, routingKey: RK.DEAD },
    ],
  } as const;

  const { conn, ch, publish } = await createBroker(AMQP_URL, topology);

  const pubs = makeInventoryPublishers(publish);

  const handlers = makeHandlers(pubs);

  // const router = makeInventoryRouter(handlers);

  ch.consume(Q.INV_RESERVE_Q, async (msg: ConsumeMessage | null) => {
    if (!msg) return;

    const message_id = msg?.properties?.messageId;
    const order_id = msg?.properties?.correlationId;

    if (msg.properties.headers?.["x-death"]) {
      console.log(msg.properties.headers?.["x-death"][0]?.count);
      if (
        (msg.properties.headers?.["x-death"][0]?.count as number) >
        SETTINGS.MAX_RETRIES
      ) {
        console.log("published to DLQ");
        pubs.publishDead(order_id);
        ch.ack(msg);
        return;
      }
    }

    //// to activate retry
    // if (JSON.parse(msg?.content.toString()).customerId === "retry") {
    //   ch.reject(msg, false);
    //   return;
    // }

    try {
      if (await hasSeen(message_id)) {
        // '!' after variable tells compiler we know it's not null
        ch.ack(msg!);
        return;
      } else {
        switch (msg?.fields.routingKey) {
          case RK.RESERVE:
            handlers.reserve(JSON.parse(msg.content.toString()));
            break;
          case RK.RELEASE:
            handlers.release(JSON.parse(msg.content.toString()));
            break;
          case RK.ORDER_FULFILLED:
            handlers.update(JSON.parse(msg.content.toString()));
            break;
        }

        await markSeen(message_id);
        ch.ack(msg!);
      }
    } catch (error) {
      console.log(error);
    }
  });

  // const retryMw = retryWithDlq({
  //   maxRetries: SETTINGS.MAX_RETRIES,
  //   publishToDlq: (content, headers) =>
  //     broker.publish(EX.RETRY, RK.DEAD, content, { headers }),
  // });

  // new Consumer<unknown>(broker.ch, Q.INV_RESERVE_Q, async ({ msg }) => {
  //   const r = router(msg.fields.routingKey);
  //   if (!r) throw new Error(`No route for ${msg.fields.routingKey}`);

  //   const corrId =
  //     msg.properties.correlationId ??
  //     JSON.parse(msg.content.toString())?.orderId ??
  //     "";
  //   await Promise.resolve(r.handle(JSON.parse(msg.content.toString()), corrId));
  // })
  //   .use(requireIds) // enforce messageId (+ optional corrId)
  //   .use(idempotent) // dedupe after we checked IDs
  //   .use(retryMw) // push failures to retry/DLQ
  //   .start();

  const app = express();

  app.use(express.json());
  // app.use(
  //   cors({
  //     origin: ["http://localhost:5173", "http://10.0.0.11:5173"], // <- no trailing slash
  //     credentials: true,
  //   })
  // );

  app.use("/phones", phonesRouter);
  app.use("/phoneCases", phoneCasesRouter);

  app.get("/health", (req: Request, res: Response) => {
    res.json({ message: " hello im fine" });
  });

  app.get("/health", (req, res) => {
    res
      .status(200)
      .json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`http server listening on port ${PORT}`);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
