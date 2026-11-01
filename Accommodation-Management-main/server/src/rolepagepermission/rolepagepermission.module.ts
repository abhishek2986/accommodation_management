import { Module } from '@nestjs/common';
import { RolepagepermissionService } from './rolepagepermission.service';
import { RolepagepermissionController } from './rolepagepermission.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolePagePermission } from './entities/rolepagepermission.entity';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RolePagePermission, CompanyHasUser])],
  controllers: [RolepagepermissionController],
  providers: [RolepagepermissionService],
})
export class RolepagepermissionModule {}
