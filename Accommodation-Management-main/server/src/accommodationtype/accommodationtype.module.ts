import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccommodationtypeService } from './accommodationtype.service';
import { AccommodationtypeController } from './accommodationtype.controller';
import { AccommodationType } from './entities/accommodationtype.entity';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';
import { RolePagePermission } from '../rolepagepermission/entities/rolepagepermission.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AccommodationType, CompanyHasUser, RolePagePermission])],
  controllers: [AccommodationtypeController],
  providers: [AccommodationtypeService],
})
export class AccommodationtypeModule {}
