import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { Booking } from './entities/booking.entity';
import { Accommodation } from '../accommodation/entities/accommodation.entity';
import { CompanyCustomer } from '../company-customer/entities/company-customer.entity';
import { BookingStatus } from '../bookingstatus/entities/bookingstatus.entity';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(Booking) private bookingrepository: Repository<Booking>,
    @InjectRepository(Accommodation)
    private accommodationrepository: Repository<Accommodation>,
    @InjectRepository(CompanyCustomer)
    private companycustomerrepository: Repository<CompanyCustomer>,
    @InjectRepository(BookingStatus)
    private bookingstatusrepository: Repository<BookingStatus>,
  ) {}

  async create(
    createBookingDto: CreateBookingDto,
    loginuser: any,
    companyid: number,
  ) {
    await this.checkBooking(createBookingDto, companyid);

    return this.bookingrepository.save({
      ...createBookingDto,
      company_id: companyid,
      created_by: loginuser.userId,
    });
  }

  findAll(companyid: number) {
    return this.bookingrepository.find({
      where: { company_id: companyid },
      relations: {
        customer: true,
        accommodation: true,
        roomType: true,
        status: true,
        paymentMethod: true,
        createdBy: true,
      },
      order: { booking_id: 'DESC' },
    });
  }

  async findOne(id: number, companyid: number) {
    const booking = await this.bookingrepository.findOne({
      where: { booking_id: id, company_id: companyid },
      relations: {
        customer: true,
        accommodation: true,
        roomType: true,
        status: true,
        paymentMethod: true,
        createdBy: true,
      },
    });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    return booking;
  }

  async update(
    id: number,
    updateBookingDto: UpdateBookingDto,
    companyid: number,
  ) {
    await this.findOne(id, companyid);
    await this.checkBooking(updateBookingDto, companyid);

    return this.bookingrepository.update(id, {
      ...updateBookingDto,
      company_id: companyid,
    });
  }
  async cancel(id: number, companyid: number) {
    await this.findOne(id, companyid);

    const status = await this.bookingstatusrepository.findOne({
      where: { name: 'Cancelled' },
    });
    if (!status) {
      throw new BadRequestException(
        'Please add a booking status named Cancelled',
      );
    }

    return this.bookingrepository.update(id, { status_id: status.status_id });
  }

  async remove(id: number, companyid: number) {
    await this.findOne(id, companyid);
    return this.bookingrepository.delete(id);
  }

  async checkBooking(data: any, companyid: number) {
    if (data.customer_id) {
      const customer = await this.companycustomerrepository.findOne({
        where: { customer_id: data.customer_id, company_id: companyid },
      });
      if (!customer) {
        throw new BadRequestException(
          'This customer does not belong to the selected company',
        );
      }
    }

    if (data.accommodation_id) {
      const accommodation = await this.accommodationrepository.findOne({
        where: {
          accommodation_id: data.accommodation_id,
          company_id: companyid,
        },
      });
      if (!accommodation) {
        throw new BadRequestException(
          'This accommodation does not belong to the selected company',
        );
      }
    }

    if (data.check_in && data.check_out) {
      if (new Date(data.check_out) <= new Date(data.check_in)) {
        throw new BadRequestException(
          'Check-out date must be after check-in date',
        );
      }
    }
  }
}
