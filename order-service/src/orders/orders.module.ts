import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { JwtStrategy } from '../common/strategies/jwt.strategy';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem]),
    PassportModule,
    JwtModule.register({ secret: process.env.JWT_SECRET || 'supersecretkey' }),
  ],
  controllers: [OrdersController],
  providers: [OrdersService, JwtStrategy, RabbitMQService],
})
export class OrdersModule {}
