import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingService } from './booking.service';
import { BookingController } from './booking.controller';
import { Booking } from './entities/booking.entity';
import { Accommodation } from '../accommodation/entities/accommodation.entity';
import { CompanyCustomer } from '../company-customer/entities/company-customer.entity';
import { BookingStatus } from '../bookingstatus/entities/bookingstatus.entity';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';
import { RolePagePermission } from '../rolepagepermission/entities/rolepagepermission.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Booking,
      Accommodation,
      CompanyCustomer,
      BookingStatus,
      CompanyHasUser,
      RolePagePermission,
    ]),
  ],
  controllers: [BookingController],
  providers: [BookingService],
})
export class BookingModule {}
