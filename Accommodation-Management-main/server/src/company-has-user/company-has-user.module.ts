import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyHasUser } from './entities/company-has-user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CompanyHasUser])],
})
export class CompanyHasUserModule {}
