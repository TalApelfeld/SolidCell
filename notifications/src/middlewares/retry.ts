// notifications/middlewares/retry.ts

import type { Middleware } from "../infra/consumer.js";

function getRetryCountFromXDeath(msg: any): number {
  const death = (msg.properties.headers?.["x-death"] ?? []) as Array<any>;
  return death.reduce(
    (sum, d) => sum + (typeof d.count === "number" ? d.count : 0),
    0
  );
}

export function retryWithDlq(opts: {
  maxRetries: number;
  publishToDlq: (content: Buffer, headers: Record<string, any>) => void;
}): Middleware<any> {
  return async (ctx, next) => {
    try {
      await next();
    } catch (err) {
      const attempts = getRetryCountFromXDeath(ctx.msg);
      if (attempts >= opts.maxRetries) {
        opts.publishToDlq(ctx.msg.content, {
          originalRoutingKey: ctx.msg.fields.routingKey,
          reason: String(err),
        });
        ctx.ack(); // park in DLQ, stop redelivery
      } else {
        ctx.reject(false); // dead-letter → RETRY queue (TTL) → back to MAIN
      }
    }
  };
}
