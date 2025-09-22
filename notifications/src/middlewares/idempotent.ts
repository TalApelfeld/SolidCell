// notifications/middlewares/idempotent.ts

import type { Middleware } from "../infra/consumer.js";
import { hasSeen, markSeen } from "../infra/idempotency.js";

export const idempotent: Middleware<any> = async (ctx, next) => {
  const messageId = ctx.msg.properties.messageId;
  if (!messageId) {
    ctx.reject(false);
    return;
  } // enforce discipline

  if (await hasSeen(messageId)) {
    ctx.ack();
    return;
  }

  await next();

  // Mark only after successful pipeline completion (no throws)
  await markSeen(messageId);
};
