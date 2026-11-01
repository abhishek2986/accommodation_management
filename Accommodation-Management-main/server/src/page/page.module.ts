import { Module } from '@nestjs/common';
import { PageService } from './page.service';
import { PageController } from './page.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Page } from './entities/page.entity';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';
import { RolePagePermission } from '../rolepagepermission/entities/rolepagepermission.entity';

@Module({
  imports:[TypeOrmModule.forFeature([Page, CompanyHasUser, RolePagePermission])],
  controllers: [PageController],
  providers: [PageService],
})
export class PageModule {}
