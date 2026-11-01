import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user/entities/user.entity';
import { RoleModule } from './role/role.module';
import { Role } from './role/entities/role.entity';
import { CompanyHasUserModule } from './company-has-user/company-has-user.module';
import { PaymentMethodsModule } from './payment_methods/payment_methods.module';
import { RoomtypeModule } from './roomtype/roomtype.module';
import { PageModule } from './page/page.module';
import { RolepagepermissionModule } from './rolepagepermission/rolepagepermission.module';
import { PermissionModule } from './permission/permission.module';
import { BookingstatusModule } from './bookingstatus/bookingstatus.module';
import { BookingModule } from './booking/booking.module';
import { AccommodationtypeModule } from './accommodationtype/accommodationtype.module';
import { AccommodationModule } from './accommodation/accommodation.module';
import { LocationModule } from './location/location.module';
import { CompanyCustomerModule } from './company-customer/company-customer.module';
import { CustomerModule } from './customer/customer.module';
import { CompanyModule } from './company/company.module';
import { AuthModule } from './auth/authmodule';
import { DashboardModule } from './dashboard/dashboard.module';
import { Company } from './company/entities/company.entity';
import { CompanyHasUser } from './company-has-user/entities/company-has-user.entity';
import { RoomType } from './roomtype/entities/roomtype.entity';
import { RolePagePermission } from './rolepagepermission/entities/rolepagepermission.entity';
import { Permission } from './permission/entities/permission.entity';
import { PaymentMethod } from './payment_methods/entities/payment_method.entity';
import { Customer } from './customer/entities/customer.entity';
import { CompanyCustomer } from './company-customer/entities/company-customer.entity';
import { BookingStatus } from './bookingstatus/entities/bookingstatus.entity';
import { Booking } from './booking/entities/booking.entity';
import { AccommodationType } from './accommodationtype/entities/accommodationtype.entity';
import { Accommodation } from './accommodation/entities/accommodation.entity';
import { Location } from './location/entities/location.entity';
import { Page } from './page/entities/page.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [
        User,
        Role,
        CompanyHasUser,
        Page,
        Permission,
        RolePagePermission,
        Company,
        RoomType,
        PaymentMethod,
        Location,
        Customer,
        CompanyCustomer,
        BookingStatus,
        Booking,
        Accommodation,
        AccommodationType,
      ],
      synchronize: true,
    }),
    AuthModule,
    DashboardModule,
    UserModule,
    RoleModule,
    CompanyHasUserModule,
    PermissionModule,
    RolepagepermissionModule,
    PageModule,
    CompanyModule,
    AccommodationModule,
    AccommodationtypeModule,
    BookingModule,
    BookingstatusModule,
    LocationModule,
    CompanyCustomerModule,
    CustomerModule,
    PaymentMethodsModule,
    RoomtypeModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
