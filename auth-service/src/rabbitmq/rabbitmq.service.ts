import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import * as amqplib from 'amqplib';

@Injectable()
export class RabbitMQService implements OnModuleDestroy {
  private readonly logger = new Logger(RabbitMQService.name);
  private connection: amqplib.Connection;
  private channel: amqplib.Channel;
  private readonly exchange = 'shop_exchange';
  private connected = false;

  async onModuleDestroy() {
    try {
      await this.channel?.close();
      await this.connection?.close();
    } catch {}
  }

  async connect(retries = 10) {
    for (let i = 0; i < retries; i++) {
      try {
        this.connection = await amqplib.connect(
          process.env.RABBITMQ_URL || 'amqp://localhost',
        );
        this.channel = await this.connection.createChannel();
        await this.channel.assertExchange(this.exchange, 'topic', { durable: true });
        this.connected = true;
        this.logger.log('Connected to RabbitMQ');
        return;
      } catch (err) {
        this.logger.warn(`RabbitMQ attempt ${i + 1}/${retries} failed, retrying in 3s...`);
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
    this.logger.error('Could not connect to RabbitMQ');
  }

  async publish(routingKey: string, message: object) {
    if (!this.connected) await this.connect();
    try {
      const content = Buffer.from(JSON.stringify(message));
      this.channel.publish(this.exchange, routingKey, content, { persistent: true });
      this.logger.log(`[RabbitMQ] Published: ${routingKey}`);
    } catch (err) {
      this.logger.error(`[RabbitMQ] Publish failed: ${err.message}`);
    }
  }
}
