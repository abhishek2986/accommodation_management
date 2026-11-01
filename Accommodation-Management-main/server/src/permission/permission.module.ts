import { Module } from '@nestjs/common';
import { PermissionService } from './permission.service';
import { PermissionController } from './permission.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Permission } from './entities/permission.entity';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';
import { RolePagePermission } from '../rolepagepermission/entities/rolepagepermission.entity';

@Module({
  imports:[TypeOrmModule.forFeature([Permission, CompanyHasUser, RolePagePermission])],
  controllers: [PermissionController],
  providers: [PermissionService],
})
export class PermissionModule {}
