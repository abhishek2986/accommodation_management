import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateAccommodationDto } from './dto/create-accommodation.dto';
import { UpdateAccommodationDto } from './dto/update-accommodation.dto';
import { Accommodation } from './entities/accommodation.entity';
import { Booking } from '../booking/entities/booking.entity';

@Injectable()
export class AccommodationService {
  constructor(
    @InjectRepository(Accommodation)
    private readonly accommodationRepository: Repository<Accommodation>,
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
  ) {}

  create(createAccommodationDto: CreateAccommodationDto, companyid: number) {
    return this.accommodationRepository.save({
      ...createAccommodationDto,
      company_id: companyid,
    });
  }

  findAll(companyid: number) {
    return this.accommodationRepository.find({
      where: { company_id: companyid },
      order: { accommodation_id: 'ASC' },
      relations: { location: true, type: true },
    });
  }

  async findOne(id: number, companyid: number) {
    const accommodation = await this.accommodationRepository.findOne({
      where: { accommodation_id: id, company_id: companyid },
      relations: { location: true, type: true },
    });
    if (!accommodation) {
      throw new NotFoundException('Accommodation not found.');
    }
    return accommodation;
  }

  async update(
    id: number,
    updateAccommodationDto: UpdateAccommodationDto,
    companyid: number,
  ) {
    await this.findOne(id, companyid);
    return this.accommodationRepository.update(id, {
      ...updateAccommodationDto,
      company_id: companyid,
    });
  }

  async remove(id: number, companyid: number) {
    await this.findOne(id, companyid);

    const booking = await this.bookingRepository.findOne({
      where: { accommodation_id: id },
    });
    if (booking) {
      throw new BadRequestException(
        'This accommodation has bookings and cannot be deleted.',
      );
    }

    return this.accommodationRepository.delete(id);
  }
}
