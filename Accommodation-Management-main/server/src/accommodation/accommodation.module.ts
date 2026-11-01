import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccommodationService } from './accommodation.service';
import { AccommodationController } from './accommodation.controller';
import { Accommodation } from './entities/accommodation.entity';
import { Booking } from '../booking/entities/booking.entity';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';
import { RolePagePermission } from '../rolepagepermission/entities/rolepagepermission.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Accommodation, Booking, CompanyHasUser, RolePagePermission])],
  controllers: [AccommodationController],
  providers: [AccommodationService],
})
export class AccommodationModule {}
