import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('orders')
@ApiBearerAuth()
@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @ApiOperation({ summary: 'Create order (Customer) — publishes order.created to RabbitMQ' })
  @Post()
  create(@Request() req: any, @Body() dto: CreateOrderDto) {
    return this.ordersService.create(req.user.id, dto);
  }

  @ApiOperation({ summary: 'Pay for a pending order (Customer) — publishes order.paid to RabbitMQ' })
  @Post(':id/pay')
  pay(@Param('id') id: string, @Request() req: any) {
    return this.ordersService.payOrder(id, req.user.id);
  }

  @ApiOperation({ summary: 'Get my orders (Customer)' })
  @Get('my')
  getMyOrders(@Request() req: any) {
    return this.ordersService.findAllForUser(req.user.id);
  }

  @ApiOperation({ summary: 'Get all orders (Admin)' })
  @UseGuards(RolesGuard)
  @Roles('admin')
  @Get()
  getAllOrders() {
    return this.ordersService.findAll();
  }

  @ApiOperation({ summary: 'Get order details' })
  @Get(':id')
  getOrder(@Param('id') id: string, @Request() req: any) {
    return this.ordersService.findOne(id, req.user.id, req.user.role);
  }

  @ApiOperation({ summary: 'Update order status (Admin)' })
  @UseGuards(RolesGuard)
  @Roles('admin')
  @Put(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return this.ordersService.updateStatus(id, dto);
  }
}
