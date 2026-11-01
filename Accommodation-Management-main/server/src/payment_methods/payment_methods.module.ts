import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentMethodsService } from './payment_methods.service';
import { PaymentMethodsController } from './payment_methods.controller';
import { PaymentMethod } from './entities/payment_method.entity';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';
import { RolePagePermission } from '../rolepagepermission/entities/rolepagepermission.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentMethod, CompanyHasUser, RolePagePermission])],
  controllers: [PaymentMethodsController],
  providers: [PaymentMethodsService],
})
export class PaymentMethodsModule {}
