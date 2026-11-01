import { Module } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CustomerController } from './customer.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from './entities/customer.entity';
import { CompanyCustomer } from '../company-customer/entities/company-customer.entity';
import { Booking } from '../booking/entities/booking.entity';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';
import { RolePagePermission } from '../rolepagepermission/entities/rolepagepermission.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Customer, CompanyCustomer, Booking, CompanyHasUser, RolePagePermission]),
  ],
  controllers: [CustomerController],
  providers: [CustomerService],
})
export class CustomerModule {}
