import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Accommodation } from '../accommodation/entities/accommodation.entity';
import { CompanyCustomer } from '../company-customer/entities/company-customer.entity';
import { Booking } from '../booking/entities/booking.entity';
import { BookingStatus } from '../bookingstatus/entities/bookingstatus.entity';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';
import { RolePagePermission } from '../rolepagepermission/entities/rolepagepermission.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Accommodation,
      CompanyCustomer,
      Booking,
      BookingStatus,
      CompanyHasUser,
      RolePagePermission,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
