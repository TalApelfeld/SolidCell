// notifications/infra/broker.ts
import amqplib, { type Channel, type ChannelModel } from "amqplib";

export type Topology = {
  exchanges: {
    name: string;
    type: "direct" | "topic" | "fanout";
    options?: object;
  }[];
  queues: { name: string; options?: object }[];
  bindings: { queue: string; exchange: string; routingKey: string }[];
};

export async function createBroker(amqpUrl: string, topology: Topology) {
  const conn: ChannelModel = await amqplib.connect(amqpUrl);
  const ch: Channel = await conn.createChannel();
  await ch.prefetch(20);

  for (const ex of topology.exchanges)
    await ch.assertExchange(ex.name, ex.type, {
      durable: true,
      ...(ex.options ?? {}),
    });

  for (const q of topology.queues)
    await ch.assertQueue(q.name, { durable: true, ...(q.options ?? {}) });

  for (const b of topology.bindings)
    await ch.bindQueue(b.queue, b.exchange, b.routingKey);

  const publish = (
    exchange: string,
    routingKey: string,
    body: object | Buffer,
    props: any = {}
  ) => {
    const buf = Buffer.isBuffer(body)
      ? body
      : Buffer.from(JSON.stringify(body));
    ch.publish(exchange, routingKey, buf, {
      contentType: "application/json",
      deliveryMode: 2,
      ...props,
    });
  };

  return { conn, ch, publish };
}
