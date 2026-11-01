import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Accommodation } from '../accommodation/entities/accommodation.entity';
import { CompanyCustomer } from '../company-customer/entities/company-customer.entity';
import { Booking } from '../booking/entities/booking.entity';
import { BookingStatus } from '../bookingstatus/entities/bookingstatus.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Accommodation)
    private accommodationrepository: Repository<Accommodation>,
    @InjectRepository(CompanyCustomer)
    private companycustomerrepository: Repository<CompanyCustomer>,
    @InjectRepository(Booking) private bookingrepository: Repository<Booking>,
    @InjectRepository(BookingStatus)
    private bookingstatusrepository: Repository<BookingStatus>,
  ) {}
  async getDashboard(companyid: number) {
    const totalAccommodations = await this.accommodationrepository.count({
      where: { company_id: companyid },
    });
    const totalCustomers = await this.companycustomerrepository.count({
      where: { company_id: companyid },
    });
    const totalBookings = await this.bookingrepository.count({
      where: { company_id: companyid },
    });

    const statuses = await this.bookingstatusrepository.find({
      order: { status_id: 'ASC' },
    });
    const statusOverview: any[] = [];
    for (const status of statuses) {
      const count = await this.bookingrepository.count({
        where: { company_id: companyid, status_id: status.status_id },
      });
      statusOverview.push({ name: status.name, count: count });
    }

    const recentBookings = await this.bookingrepository.find({
      where: { company_id: companyid },
      relations: { customer: true, accommodation: true, status: true },
      order: { booking_id: 'DESC' },
      take: 5,
    });

    return {
      totalAccommodations: totalAccommodations,
      totalCustomers: totalCustomers,
      totalBookings: totalBookings,
      statusOverview: statusOverview,
      recentBookings: recentBookings,
    };
  }
}
