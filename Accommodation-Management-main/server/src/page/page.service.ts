import { Injectable } from '@nestjs/common';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Page } from './entities/page.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PageService {
  constructor(
    @InjectRepository(Page) private pagerepository: Repository<Page>,
  ) {}

  create(createPageDto: CreatePageDto) {
    return this.pagerepository.save(createPageDto);
  }

  findAll() {
    return this.pagerepository.find({ order: { page_id: 'ASC' } });
  }

  findOne(id: number) {
    return this.pagerepository.findOne({ where: { page_id: id } });
  }

  update(id: number, updatePageDto: UpdatePageDto) {
    return this.pagerepository.update(id, updatePageDto);
  }

  remove(id: number) {
    return this.pagerepository.delete(id);
  }
}
