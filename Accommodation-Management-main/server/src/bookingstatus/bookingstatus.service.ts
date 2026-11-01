import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBookingstatusDto } from './dto/create-bookingstatus.dto';
import { UpdateBookingstatusDto } from './dto/update-bookingstatus.dto';
import { BookingStatus } from './entities/bookingstatus.entity';

@Injectable()
export class BookingstatusService {
  constructor(
    @InjectRepository(BookingStatus)
    private readonly bookingStatusRepository: Repository<BookingStatus>,
  ) {}

  create(createBookingstatusDto: CreateBookingstatusDto) {
    return this.bookingStatusRepository.save(createBookingstatusDto);
  }

  findAll() {
    return this.bookingStatusRepository.find({ order: { status_id: 'ASC' } });
  }

  findOne(id: number) {
    return this.bookingStatusRepository.findOne({ where: { status_id: id } });
  }

  update(id: number, updateBookingstatusDto: UpdateBookingstatusDto) {
    return this.bookingStatusRepository.update(id, updateBookingstatusDto);
  }

  async remove(id: number) {
    try {
      return await this.bookingStatusRepository.delete(id);
    } catch (error) {
      throw new BadRequestException('This status is used by a booking, so it can not be deleted');
    }
  }
}
