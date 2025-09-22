// notifications/features/handlers.ts
import type { Handler } from "../infra/consumer.js";
import type { OrderCreated } from "../infra/schemas.js";

export const sendEmailOnOrderCreated: Handler<OrderCreated> = async ({
  payload,
}) => {
  // Simulate failure like your original code
  if (payload.customerId === "fail") {
    throw new Error("Simulated email provider outage");
  }

  console.log(
    `[notifications] email to customer=${payload.customerId} order=${payload.orderId}`
  );
};
