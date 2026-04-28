import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  findAll() {
    return this.categoryRepository.find();
  }

  async create(name: string) {
    const slug = name.toLowerCase().replace(/\s+/g, '-');
    const category = this.categoryRepository.create({ name, slug });
    return this.categoryRepository.save(category);
  }

  async remove(id: string) {
    const cat = await this.categoryRepository.findOne({ where: { id } });
    if (!cat) throw new NotFoundException('Category not found');
    await this.categoryRepository.remove(cat);
    return { message: 'Category deleted' };
  }
}
