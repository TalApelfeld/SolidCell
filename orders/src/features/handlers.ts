// orders/features/handlers.ts
import amqplib from "amqplib";
import { randomUUID } from "crypto";
import * as Saga from "./sagaStore.js";
import { EX, RK } from "./topics.js";
import { setOrderStatus } from "../app/ordersRepo.js";
import { sseManager, type OrderStatusUpdate } from "../infra/sseManager.js";
import { logger } from "../logger.js";

type Publish = (
  ex: string,
  rk: string,
  body: object,
  props?: amqplib.Options.Publish
) => void;

export function makeOrchestratorHandlers(publish: Publish) {
  function sendSSEUpdate(
    orderId: string,
    status: OrderStatusUpdate["status"],
    step: number,
    message: string
  ) {
    const update: OrderStatusUpdate = {
      orderId,
      status,
      step,
      totalSteps: 4,
      message,
      timestamp: new Date().toISOString(),
    };
    sseManager.sendUpdate(orderId, update);
  }

  function onOrderCreated(recivedMsgPayload: {
    orderId: string;
    customerId: string;
    items: any;
  }) {
    logger.info("[ORCH] recived order.created ");
    //// Send SSE update - Step 1: Order processing started
    sendSSEUpdate(
      recivedMsgPayload.orderId,
      "processing",
      1,
      "Order received, checking inventory..."
    );

    // save context for later compensation
    Saga.put(recivedMsgPayload.orderId, {
      items: recivedMsgPayload.items ?? [],
      customerId: recivedMsgPayload.customerId,
    });

    const payload = {
      orderId: recivedMsgPayload.orderId,
      items: recivedMsgPayload.items ?? [],
      customerId: recivedMsgPayload.customerId,
    };

    publish(EX.ORDERS_CMDS, RK.CMD_RESERVE, payload, {
      messageId: recivedMsgPayload.orderId,
      correlationId: recivedMsgPayload.orderId,
    });
  }

  function onInventoryReserved(b: { orderId: string }) {
    logger.info("[ORCH] recived inventory.reserved ");
    // Send SSE update - Step 2: Inventory reserved
    sendSSEUpdate(
      b.orderId,
      "inventory_reserved",
      2,
      "Items secured, processing payment..."
    );

    const ctx = Saga.get(b.orderId);
    const customerId = ctx?.customerId ?? "anon";

    const cmd = { orderId: b.orderId, amount: 10, customerId };

    publish(EX.ORDERS_CMDS, RK.CMD_CHARGE, cmd, {
      messageId: randomUUID(),
      correlationId: b.orderId,
    });
  }

  async function onInventoryOOS(b: { orderId: string }) {
    // Send SSE update - Order cancelled due to out of stock
    sendSSEUpdate(
      b.orderId,
      "cancelled",
      4,
      "Order cancelled - items out of stock"
    );

    await setOrderStatus(b.orderId, "CANCELLED");
    Saga.drop(b.orderId);

    // Optionally emit an order.cancelled event here
  }

  async function onPaymentAuthorized(b: { orderId: string; amount: number }) {
    logger.info("[ORCH] recived payment.fufilled");
    // Send SSE update - Step 4: Payment successful, order fulfilled
    sendSSEUpdate(
      b.orderId,
      "fulfilled",
      4,
      "Payment successful! Order confirmed."
    );

    await setOrderStatus(b.orderId, "FULFILLED");
    Saga.drop(b.orderId);

    console.log("payment authorized and order fulfilled");

    publish(
      EX.ORDERS_CMDS,
      RK.ORDER_FULFILLED,
      {
        orderId: b.orderId,
        at: new Date().toISOString(),
      },
      { messageId: randomUUID(), correlationId: b.orderId }
    );
  }

  async function onPaymentFailed(b: { orderId: string }) {
    // Send SSE update - Step 3: Payment failed
    sendSSEUpdate(
      b.orderId,
      "payment_processing",
      3,
      "Payment failed, releasing inventory..."
    );

    await setOrderStatus(b.orderId, "CANCELLED");

    const ctx = Saga.get(b.orderId); // recover items for compensation
    const cmd = { orderId: b.orderId, items: ctx?.items ?? [] };

    publish(EX.ORDERS_CMDS, RK.CMD_RELEASE, cmd, {
      messageId: randomUUID(),
      correlationId: b.orderId,
    });

    Saga.drop(b.orderId);
  }

  return {
    onOrderCreated,
    onInventoryReserved,
    onInventoryOOS,
    onPaymentAuthorized,
    onPaymentFailed,
  };
}
