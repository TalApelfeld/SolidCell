// payments/features/topics.ts
import dotenv from "dotenv";
dotenv.config({ path: `.env.${process.env.NODE_ENV}` });
export const AMQP_URL = process.env.AMQP_URL;

export const EX = {
  ORDERS_CMDS: "orders.commands.v1", // direct
  PAY_EVENTS: "payments.events.v1", // topic
  RETRY: "payments.retry.v1", // topic     (optional retry infra)
  ROUTE: "payments.route.v1", // direct    (optional retry infra)
} as const;

export const Q = {
  CHARGE: "payments.charge.v1.q",
  RETRY: "payments.charge.retry.v1.q", // optional retry
  DLQ: "payments.charge.dlq.v1.q", // optional retry
} as const;

export const RK = {
  CHARGE_PAYMENT: "charge.payment", // incoming command
  AUTHORIZED: "payment.authorized", // event
  FAILED: "payment.failed", // event
  CHARGE_RETRY: "payments.charge.retry", // optional retry path
  CHARGE_ROUTE: "payments.charge.route", // optional route back to CHARGE
  CHARGE_DEAD: "payments.charge.dead", // optional DLQ
} as const;

// knobs for retries (optional)
export const SETTINGS = {
  MAX_RETRIES: 3,
  RETRY_TTL_MS: 5000,
} as const;
