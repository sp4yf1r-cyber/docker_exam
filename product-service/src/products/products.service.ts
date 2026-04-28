import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { RedisService } from '../redis/redis.service';

const CACHE_PREFIX = 'products';
const cacheKey = (id: string) => `${CACHE_PREFIX}:${id}`;

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    private redisService: RedisService,
  ) {}

  async findAll(search?: string, categoryId?: string, page = 1, limit = 12) {
    const cacheKeyStr = `${CACHE_PREFIX}:list:${search || ''}:${categoryId || ''}:${page}:${limit}`;
    const cached = await this.redisService.get<any>(cacheKeyStr);
    if (cached) {
      console.log('[Redis] Cache HIT:', cacheKeyStr);
      return cached;
    }

    const where: any = {};
    if (search) where.name = Like(`%${search}%`);
    if (categoryId) where.categoryId = categoryId;

    const skip = (page - 1) * limit;
    const [data, total] = await this.productRepository.findAndCount({
      where,
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    const result = { data, total, page, limit, pages: Math.ceil(total / limit) };
    await this.redisService.set(cacheKeyStr, result);
    console.log('[Redis] Cache SET:', cacheKeyStr);
    return result;
  }

  async findOne(id: string) {
    const key = cacheKey(id);
    const cached = await this.redisService.get<Product>(key);
    if (cached) {
      console.log('[Redis] Cache HIT:', key);
      return cached;
    }

    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) throw new NotFoundException(`Product ${id} not found`);

    await this.redisService.set(key, product);
    console.log('[Redis] Cache SET:', key);
    return product;
  }

  async create(dto: CreateProductDto) {
    const product = this.productRepository.create(dto);
    const saved = await this.productRepository.save(product);
    await this.invalidateCache();
    return saved;
  }

  async update(id: string, dto: UpdateProductDto) {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    Object.assign(product, dto);
    const saved = await this.productRepository.save(product);
    await this.redisService.del(cacheKey(id));
    await this.invalidateCache();
    return saved;
  }

  async remove(id: string) {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    await this.productRepository.remove(product);
    await this.redisService.del(cacheKey(id));
    await this.invalidateCache();
    return { message: 'Product deleted' };
  }

  private async invalidateCache() {
    await this.redisService.delPattern(`${CACHE_PREFIX}:list:*`);
    console.log('[Redis] Cache INVALIDATED: products:list:*');
  }
}
