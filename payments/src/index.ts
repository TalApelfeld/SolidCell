// payments/src/index.ts  (replace topology + consumer wiring)
import dotenv from "dotenv";
dotenv.config({ path: `.env.${process.env.NODE_ENV}` });

import express from "express";
import cors from "cors";

import { createBroker, type Topology } from "./infra/broker.js";

import type { ConsumeMessage } from "amqplib";
import { AMQP_URL, EX, Q, RK, SETTINGS } from "./features/topics.js";
import { handleCharge } from "./features/handlers.js";

async function main() {
  const topology: Topology = {
    exchanges: [
      { name: EX.ORDERS_CMDS, type: "direct" },
      { name: EX.PAY_EVENTS, type: "topic" },
      { name: EX.RETRY, type: "topic" }, // retry infra
      { name: EX.ROUTE, type: "direct" }, // route back
    ],
    queues: [
      {
        name: Q.CHARGE,
        options: {
          deadLetterExchange: EX.RETRY,
          deadLetterRoutingKey: RK.CHARGE_RETRY,
        },
      },
      {
        name: Q.RETRY,
        options: {
          messageTtl: SETTINGS.RETRY_TTL_MS,
          deadLetterExchange: EX.ROUTE,
          deadLetterRoutingKey: RK.CHARGE_ROUTE, // back to CHARGE
        },
      },
      { name: Q.DLQ },
    ],
    bindings: [
      {
        queue: Q.CHARGE,
        exchange: EX.ORDERS_CMDS,
        routingKey: RK.CHARGE_PAYMENT,
      },
      { queue: Q.CHARGE, exchange: EX.ROUTE, routingKey: RK.CHARGE_ROUTE },
      { queue: Q.RETRY, exchange: EX.RETRY, routingKey: RK.CHARGE_RETRY },
      { queue: Q.DLQ, exchange: EX.RETRY, routingKey: RK.CHARGE_DEAD },
    ],
  } as const;

  const { conn, ch, publish } = await createBroker(AMQP_URL!, topology);

  const publishAuthorized = (evt: any, corrId: string) =>
    publish(EX.PAY_EVENTS, RK.AUTHORIZED, evt, {
      correlationId: corrId,
    });

  const publishFailed = (evt: any, corrId: string) =>
    publish(EX.PAY_EVENTS, RK.FAILED, evt, { correlationId: corrId });

  // const handler = makePaymentsHandler({ publishAuthorized, publishFailed });

  ch.consume(Q.CHARGE, (msg: ConsumeMessage | null) => {
    const payload = msg && JSON.parse(msg.content.toString());

    switch (msg?.fields.routingKey) {
      case RK.CHARGE_PAYMENT:
        handleCharge(
          { publishAuthorized, publishFailed },
          payload,
          msg.properties.correlationId
        );
        ch.ack(msg!);
        break;
    }
  });

  const app = express();

  app.use(express.json());

  // app.use(
  //   cors({
  //     origin: ["http://localhost:5173", "http://10.0.0.11:5173"], // <- no trailing slash
  //     credentials: true,
  //   })
  // );

  app.get("/health", (req, res) => {
    res
      .status(200)
      .json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  const PORT = Number(process.env.PORT ?? 3003);

  app.listen(PORT, "0.0.0.0", () => console.log(`[payments] up on :${PORT}`));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
