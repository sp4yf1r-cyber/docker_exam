import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    private rabbitMQService: RabbitMQService,
  ) {}

  async create(userId: string, dto: CreateOrderDto) {
    const total = dto.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = this.orderRepository.create({ userId, total });
    const savedOrder = await this.orderRepository.save(order);

    const items = dto.items.map((item) =>
      this.orderItemRepository.create({ ...item, orderId: savedOrder.id }),
    );
    await this.orderItemRepository.save(items);

    const fullOrder = await this.orderRepository.findOne({ where: { id: savedOrder.id } });

    await this.rabbitMQService.publish('order.created', {
      orderId: fullOrder.id,
      userId,
      total,
      items: dto.items,
      timestamp: new Date().toISOString(),
    });

    return fullOrder;
  }

  async findAllForUser(userId: string) {
    return this.orderRepository.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }

  async findAll() {
    return this.orderRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string, userId?: string, role?: string) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    if (role !== 'admin' && order.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }
    return order;
  }

  async payOrder(id: string, userId: string) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    if (order.userId !== userId) throw new ForbiddenException('Access denied');
    if (order.status !== OrderStatus.PENDING) {
      throw new ForbiddenException(`Cannot pay an order with status "${order.status}"`);
    }

    order.status = OrderStatus.PAID;
    const saved = await this.orderRepository.save(order);

    await this.rabbitMQService.publish('order.paid', {
      orderId: id,
      userId: order.userId,
      total: order.total,
      timestamp: new Date().toISOString(),
    });

    return saved;
  }

  async updateStatus(id: string, dto: UpdateStatusDto) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');

    order.status = dto.status;
    const saved = await this.orderRepository.save(order);

    if (dto.status === OrderStatus.PAID) {
      await this.rabbitMQService.publish('order.paid', {
        orderId: id,
        userId: order.userId,
        total: order.total,
        timestamp: new Date().toISOString(),
      });
    }

    return saved;
  }
}
