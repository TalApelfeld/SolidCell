// inventory/features/topics.ts

export const AMQP_URL =
  // process.env.AMQP_URL ?? "amqp://guest:guest@localhost:5672/";
  process.env.AMQP_URL ?? "amqp://guest:guest@rabbitMQ:5672/";

export const EX = {
  ORDERS_CMDS_EX: "orders.commands.v1", // direct
  INV_EVENTS_EX: "inventory.events.v1", // topic
  RETRY: "inventory.retry.v1", // topic     (optional retry infra)
  ROUTE: "inventory.route.v1", // direct    (optional retry infra)
};

export const Q = {
  INV_RESERVE_Q: "inventory.reserve.v1.q",
  RETRY: "inventory.reserve.retry.v1.q", // optional retry
  DLQ: "inventory.reserve.dlq.v1.q", // optional retry };
};

export const RK = {
  //// consumed by inventory
  RESERVE: "reserve.inventory",
  RELEASE: "release.inventory",
  ORDER_FULFILLED: "order.fulfilled",

  ////  published by inventory
  INV_RESERVED: "inventory.reserved",
  INV_OOS: "inventory.out_of_stock",

  RETRY: "inventory.reserved.retry", // optional retry path
  ROUTE: "inventory.reserved.route", // optional route back to CHARGE
  DEAD: "inventory.reserved.dead", // optional DLQ
} as const;

export const SETTINGS = {
  MAX_RETRIES: 3,
  RETRY_TTL_MS: 5000,
} as const;
