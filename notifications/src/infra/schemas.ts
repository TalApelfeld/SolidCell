// notifications/infra/schemas.ts
import { z } from "zod";

export const OrderCreated = z.object({
  orderId: z.string().min(1),
  customerId: z.string().min(1),
  // add whatever else you emit on order.created
});

export type OrderCreated = z.infer<typeof OrderCreated>;
