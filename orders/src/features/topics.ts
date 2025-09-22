// orders/features/topics.ts
export const AMQP_URL =
  // process.env.AMQP_URL ?? "amqp://guest:guest@localhost:5672/";
  process.env.AMQP_URL ?? "amqp://guest:guest@rabbitMQ:5672/";

export const EX = {
  ORDERS_EVENTS: "orders.events.v1", // topic
  ORDERS_CMDS: "orders.commands.v1", // direct
  INV_EVENTS: "inventory.events.v1", // topic
  PAY_EVENTS: "payments.events.v1", // topic
  RETRY: "orders.orch.retry.v1", // topic (optional DLX/TTL)
  ROUTE: "orders.orch.route.v1", // direct (optional DLX/TTL)
} as const;

export const Q = {
  ORCH: "orders.orchestrator.v1.q",
  RETRY: "orders.orchestrator.retry.v1.q",
  DLQ: "orders.orchestrator.dlq.v1.q",
} as const;

export const RK = {
  ORDER_CREATED: "order.created",
  ORDER_FULFILLED: "order.fulfilled",
  INV_RESERVED: "inventory.reserved",
  INV_OOS: "inventory.out_of_stock",
  PAY_AUTH: "payment.authorized",
  PAY_FAIL: "payment.failed",
  CMD_RESERVE: "reserve.inventory",
  CMD_RELEASE: "release.inventory",
  CMD_CHARGE: "charge.payment",
  RETRY: "orders.orch.retry",
  ROUTE: "orders.orch.route",
  DEAD: "orders.orch.dead",
} as const;

export const SETTINGS = { MAX_RETRIES: 3, RETRY_TTL_MS: 5000 } as const;
