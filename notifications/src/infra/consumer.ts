// notifications/infra/consumer.ts
import type { Channel, ConsumeMessage } from "amqplib";

export type HandlerCtx<T = any> = {
  ch: Channel;
  msg: ConsumeMessage;
  payload: T;
  settled: boolean; // has someone acked/rejected?
  ack: () => void;
  reject: (requeue?: boolean) => void;
};

export type Handler<T> = (ctx: HandlerCtx<T>) => Promise<void> | void;
export type Middleware<T> = (
  ctx: HandlerCtx<T>,
  next: () => Promise<void>
) => Promise<void>;

export class Consumer<T> {
  private mws: Middleware<T>[] = [];
  constructor(
    private ch: Channel,
    private queue: string,
    private base: Handler<T>
  ) {}
  use(mw: Middleware<T>) {
    this.mws.push(mw);
    return this;
  }

  async start() {
    await this.ch.consume(this.queue, async (msg) => {
      if (!msg) return;
      const ctx: HandlerCtx<T> = {
        ch: this.ch,
        msg,
        payload: JSON.parse(msg.content.toString()) as T,
        settled: false,
        ack: () => {
          this.ch.ack(msg);
          ctx.settled = true;
        },
        reject: (requeue = false) => {
          this.ch.reject(msg, requeue);
          ctx.settled = true;
        },
      };

      try {
        let i = -1;
        const run = async (k: number): Promise<void> => {
          if (k <= i) throw new Error("next() called twice");
          i = k;
          const fn =
            this.mws[k] ??
            (async () => {
              await Promise.resolve(this.base(ctx));
            });
          await fn(ctx, () => run(k + 1));
        };
        await run(0);
        if (!ctx.settled) ctx.ack(); // default success path
      } catch {
        if (!ctx.settled) ctx.reject(false); // default failure → DLX/TTL
      }
    });
  }
}
