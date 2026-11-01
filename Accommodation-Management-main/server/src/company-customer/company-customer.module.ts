import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyCustomer } from './entities/company-customer.entity';
// It is saved from the customer module when a customer is added to the selected company.
@Module({
  imports: [TypeOrmModule.forFeature([CompanyCustomer])],
})
export class CompanyCustomerModule {}
