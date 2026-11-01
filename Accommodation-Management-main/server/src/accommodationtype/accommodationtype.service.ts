import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateAccommodationtypeDto } from './dto/create-accommodationtype.dto';
import { UpdateAccommodationtypeDto } from './dto/update-accommodationtype.dto';
import { AccommodationType } from './entities/accommodationtype.entity';

@Injectable()
export class AccommodationtypeService {
  constructor(
    @InjectRepository(AccommodationType)
    private readonly accommodationTypeRepository: Repository<AccommodationType>,
  ) {}

  create(createAccommodationtypeDto: CreateAccommodationtypeDto) {
    return this.accommodationTypeRepository.save(createAccommodationtypeDto);
  }

  findAll() {
    return this.accommodationTypeRepository.find({ order: { accommodation_type_id: 'ASC' } });
  }

  findOne(id: number) {
    return this.accommodationTypeRepository.findOne({ where: { accommodation_type_id: id } });
  }

  update(id: number, updateAccommodationtypeDto: UpdateAccommodationtypeDto) {
    return this.accommodationTypeRepository.update(id, updateAccommodationtypeDto);
  }

  async remove(id: number) {
    try {
      return await this.accommodationTypeRepository.delete(id);
    } catch (error) {
      throw new BadRequestException('This type is used by an accommodation, so it can not be deleted');
    }
  }
}
