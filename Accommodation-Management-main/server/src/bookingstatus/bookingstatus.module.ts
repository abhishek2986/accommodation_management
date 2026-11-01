import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingstatusService } from './bookingstatus.service';
import { BookingstatusController } from './bookingstatus.controller';
import { BookingStatus } from './entities/bookingstatus.entity';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';
import { RolePagePermission } from '../rolepagepermission/entities/rolepagepermission.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BookingStatus, CompanyHasUser, RolePagePermission])],
  controllers: [BookingstatusController],
  providers: [BookingstatusService],
})
export class BookingstatusModule {}
