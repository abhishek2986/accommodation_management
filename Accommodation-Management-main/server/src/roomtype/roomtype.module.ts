import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoomtypeService } from './roomtype.service';
import { RoomtypeController } from './roomtype.controller';
import { RoomType } from './entities/roomtype.entity';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';
import { RolePagePermission } from '../rolepagepermission/entities/rolepagepermission.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RoomType, CompanyHasUser, RolePagePermission])],
  controllers: [RoomtypeController],
  providers: [RoomtypeService],
})
export class RoomtypeModule {}
