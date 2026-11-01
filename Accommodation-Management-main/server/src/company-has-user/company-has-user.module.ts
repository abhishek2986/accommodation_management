import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyHasUser } from './entities/company-has-user.entity';

// user + company + role table.
// It is saved from the user module (companyAccesses) and read by the auth/permission code.
@Module({
  imports: [TypeOrmModule.forFeature([CompanyHasUser])],
})
export class CompanyHasUserModule {}
