// notifications/middlewares/validate.ts

import type { ZodSchema } from "zod";
import type { Middleware } from "../infra/consumer.js";

export const validate =
  <T>(schema: ZodSchema<T>): Middleware<T> =>
  async (ctx, next) => {
    schema.parse(ctx.payload);
    await next();
  };
