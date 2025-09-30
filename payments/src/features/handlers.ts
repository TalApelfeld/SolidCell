// payments/features/handlers.ts

import { randomUUID } from "crypto";
import { logger } from "../logger.js";

export type Publishers = {
  publishAuthorized: (
    evt: {
      eventId: string;
      occurredAt: string;
      orderId: string;
      amount: number;
    },
    corrId: string
  ) => void;
  publishFailed: (
    evt: {
      eventId: string;
      occurredAt: string;
      orderId: string;
      amount: number;
    },
    corrId: string
  ) => void;
};

// export function makePaymentsHandler(pubs: Publishers) {
export function handleCharge(pubs: Publishers, cmd: any, corrId: string) {
  logger.info("[patments] recived charge.payment ");

  const ok = cmd.customerId !== "payfail"; // your simulation rule

  const evt = {
    eventId: randomUUID(),
    occurredAt: new Date().toISOString(),
    orderId: cmd.orderId,
    amount: cmd.amount,
  };

  console.log(`[payment] received 'charge.payment' for order ${cmd.orderId}`);

  if (ok) pubs.publishAuthorized(evt, corrId);
  else pubs.publishFailed(evt, corrId);

  console.log(
    `payment-${ok ? "authorized" : "failed"} and published ${
      ok ? "payment.authorized" : "payment.failed"
    }`
  );
}
// }
