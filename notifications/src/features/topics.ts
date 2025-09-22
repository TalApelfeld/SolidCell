// notifications/features/topics.ts
export const AMQP_URL =
  // process.env.AMQP_URL ?? "amqp://guest:guest@localhost:5672/";
  process.env.AMQP_URL ?? "amqp://guest:guest@rabbitMQ:5672/";

export const EX = {
  ORDERS_EVENTS: "orders.events.v1", // topic
  RETRY: "notifications.retry.v1", // topic
  ROUTE: "notifications.route.v1", // direct
} as const;

export const Q = {
  MAIN: "notifications.order.created.q.v1",
  RETRY: "notifications.order.created.retry.q.v1",
  DLQ: "notifications.order.created.dlq.v1",
} as const;

export const RK = {
  ORDER_CREATED: "order.created", // incoming event
  NOTIF_CREATED_ROUTE: "notifications.order.created", // back from retry to MAIN
  NOTIF_CREATED_RETRY: "notifications.order.created.retry",
  NOTIF_CREATED_DEAD: "notifications.order.created.dead",
} as const;

export const SETTINGS = {
  MAX_RETRIES: 3,
  RETRY_TTL_MS: 5000,
} as const;
