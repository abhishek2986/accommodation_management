import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PassportLocalStrategy } from './passportlocalstretegy';
import { UserModule } from '../user/user.module';
import { JwtStrategy } from './jwtstretegy';
import { AuthController } from './auth.controller';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: String(process.env.JWT_SECRET),
      signOptions: { expiresIn: '1h' },
    }),
    UserModule,
  ],
  controllers: [AuthController],
  providers: [PassportLocalStrategy, JwtStrategy],
  exports: [],
})
export class AuthModule {}
