// orders/src/orchestrator.ts
////# important to say that this approach of using 'sagas' is called 'Choreography-based sagas' and NOT 'orchestration-based sagas'
import dotenv from "dotenv";
import { createBroker, type Topology } from "./infra/broker.js";
import { AMQP_URL, EX, Q, RK, SETTINGS } from "./features/topics.js";
import { makeOrchestratorHandlers } from "./features/handlers.js";
import type { ConsumeMessage } from "amqplib";
dotenv.config();

export async function startOrdersOrchestrator() {
  const topology: Topology = {
    exchanges: [
      { name: EX.ORDERS_EVENTS, type: "topic" },
      { name: EX.ORDERS_CMDS, type: "direct" },
      { name: EX.INV_EVENTS, type: "topic" },
      { name: EX.PAY_EVENTS, type: "topic" },
      { name: EX.RETRY, type: "topic" },
      { name: EX.ROUTE, type: "direct" },
    ],
    queues: [
      {
        name: Q.ORCH,
        options: {
          deadLetterExchange: EX.RETRY,
          deadLetterRoutingKey: RK.RETRY,
        },
      },
      {
        name: Q.RETRY,
        options: {
          messageTtl: SETTINGS.RETRY_TTL_MS,
          deadLetterExchange: EX.ROUTE,
          deadLetterRoutingKey: RK.ROUTE,
        },
      },
      { name: Q.DLQ },
    ],
    bindings: [
      {
        queue: Q.ORCH,
        exchange: EX.ORDERS_EVENTS,
        routingKey: RK.ORDER_CREATED,
      },
      { queue: Q.ORCH, exchange: EX.INV_EVENTS, routingKey: "inventory.*" },
      { queue: Q.ORCH, exchange: EX.PAY_EVENTS, routingKey: "payment.*" },
      { queue: Q.ORCH, exchange: EX.ROUTE, routingKey: RK.ROUTE }, // back from retry
      { queue: Q.RETRY, exchange: EX.RETRY, routingKey: RK.RETRY },
      { queue: Q.DLQ, exchange: EX.RETRY, routingKey: RK.DEAD },
    ],
  } as const;

  const { conn, ch, publish } = await createBroker(AMQP_URL!, topology);

  const {
    onOrderCreated,
    onInventoryReserved,
    onInventoryOOS,
    onPaymentAuthorized,
    onPaymentFailed,
  } = makeOrchestratorHandlers(publish);

  ch.consume(Q.ORCH, (msg: ConsumeMessage | null) => {
    const rk = msg?.fields.routingKey;
    const payload = msg && JSON.parse(msg.content.toString());

    console.log(rk);

    switch (rk) {
      case RK.ORDER_CREATED:
        onOrderCreated(payload);

        break;
      case RK.INV_RESERVED:
        onInventoryReserved(payload);

        break;
      case RK.INV_OOS:
        onInventoryOOS(payload);

        break;
      case RK.PAY_AUTH:
        onPaymentAuthorized(payload);

        break;
      case RK.PAY_FAIL:
        onPaymentFailed(payload);
        break;
      default:
        return;
    }

    ch.ack(msg!);
  });
}
