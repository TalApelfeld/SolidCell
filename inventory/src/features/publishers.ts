// inventory/features/publishers.ts
import { randomUUID } from "crypto";
import { EX, RK } from "./topics.js";


export function makeInventoryPublishers(
  publish: (ex: string, rk: string, body: object, props?: any) => void
) {
  const publishReserved = (orderId: string, correlationId: string) =>
    publish(
      EX.INV_EVENTS_EX,
      RK.INV_RESERVED,
      { eventId: randomUUID(), occurredAt: new Date().toISOString(), orderId },
      {
        messageId: randomUUID(),
        correlationId,
      }
    );

  const publishOutOfStock = (orderId: string, correlationId: string) =>
    publish(
      EX.INV_EVENTS_EX,
      RK.INV_OOS,
      { eventId: randomUUID(), occurredAt: new Date().toISOString(), orderId },
      {
        messageId: randomUUID(),
        correlationId,
      }
    );

  const publishDead = (orderId: string) => {
    publish(
      EX.RETRY,
      RK.DEAD,
      { eventId: randomUUID(), occurredAt: new Date().toISOString(), orderId },
      {
        messageId: randomUUID(),
      }
    );
  };

  return { publishReserved, publishOutOfStock, publishDead };
}
