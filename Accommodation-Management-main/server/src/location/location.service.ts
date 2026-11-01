import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { Location } from './entities/location.entity';

@Injectable()
export class LocationService {
  constructor(
    @InjectRepository(Location)
    private readonly locationRepository: Repository<Location>,
  ) {}

  create(createLocationDto: CreateLocationDto) {
    return this.locationRepository.save(createLocationDto);
  }

  findAll() {
    return this.locationRepository.find({ order: { location_id: 'ASC' } });
  }

  findOne(id: number) {
    return this.locationRepository.findOne({ where: { location_id: id } });
  }

  update(id: number, updateLocationDto: UpdateLocationDto) {
    return this.locationRepository.update(id, updateLocationDto);
  }

  async remove(id: number) {
    try {
      return await this.locationRepository.delete(id);
    } catch (error) {
      throw new BadRequestException('This location is used by an accommodation, so it can not be deleted');
    }
  }
}
