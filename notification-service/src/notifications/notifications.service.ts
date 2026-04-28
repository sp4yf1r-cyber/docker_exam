import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as amqplib from 'amqplib';

@Injectable()
export class NotificationsService implements OnModuleInit {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly exchange = 'shop_exchange';
  private readonly queue = 'notification_queue';

  async onModuleInit() {
    await this.startConsuming();
  }

  private async startConsuming(retries = 15) {
    for (let i = 0; i < retries; i++) {
      try {
        const connection = await amqplib.connect(
          process.env.RABBITMQ_URL || 'amqp://localhost',
        );
        const channel = await connection.createChannel();
        await channel.assertExchange(this.exchange, 'topic', { durable: true });
        await channel.assertQueue(this.queue, { durable: true });

        // Subscribe to all shop events
        await channel.bindQueue(this.queue, this.exchange, 'order.created');
        await channel.bindQueue(this.queue, this.exchange, 'order.paid');
        await channel.bindQueue(this.queue, this.exchange, 'user.registered');

        this.logger.log('Notification Service connected to RabbitMQ — listening for events...');

        channel.consume(this.queue, (msg) => {
          if (!msg) return;
          const routingKey = msg.fields.routingKey;
          const payload = JSON.parse(msg.content.toString());
          this.handleEvent(routingKey, payload);
          channel.ack(msg);
        });

        return;
      } catch (err) {
        this.logger.warn(`RabbitMQ attempt ${i + 1}/${retries} failed, retrying in 3s...`);
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
    this.logger.error('Could not connect to RabbitMQ after all retries');
  }

  private handleEvent(event: string, payload: any) {
    const timestamp = new Date().toISOString();
    switch (event) {
      case 'order.created':
        this.logger.log(
          `[EMAIL SIMULATION] 📧 New Order Notification\n` +
          `  To: user ${payload.userId}\n` +
          `  Subject: Your order #${payload.orderId} has been placed!\n` +
          `  Total: $${payload.total}\n` +
          `  Time: ${timestamp}`,
        );
        break;

      case 'order.paid':
        this.logger.log(
          `[EMAIL SIMULATION] 📧 Payment Confirmation\n` +
          `  To: user ${payload.userId}\n` +
          `  Subject: Payment confirmed for order #${payload.orderId}\n` +
          `  Total: $${payload.total}\n` +
          `  Time: ${timestamp}`,
        );
        break;

      case 'user.registered':
        this.logger.log(
          `[EMAIL SIMULATION] 📧 Welcome Email\n` +
          `  To: ${payload.email}\n` +
          `  Subject: Welcome to MicroShop, ${payload.firstName || 'valued customer'}!\n` +
          `  Time: ${timestamp}`,
        );
        break;

      default:
        this.logger.warn(`[Notification] Unknown event: ${event}`);
    }
  }
}
