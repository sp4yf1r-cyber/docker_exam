import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { Product } from './entities/product.entity';
import { JwtStrategy } from '../common/strategies/jwt.strategy';
import { RedisService } from '../redis/redis.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product]),
    PassportModule,
    JwtModule.register({ secret: process.env.JWT_SECRET || 'supersecretkey' }),
  ],
  controllers: [ProductsController],
  providers: [ProductsService, JwtStrategy, RedisService],
})
export class ProductsModule {}
