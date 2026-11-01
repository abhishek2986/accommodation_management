import { Controller, Post, Get, UseGuards, Req, Res } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from '@nestjs/passport';
import { UserService } from '../user/user.service';

@Controller('auth')
export class AuthController {
  constructor(
    private jwtService: JwtService,
    private userService: UserService,
  ) {}

  @Post('/login')
  @UseGuards(AuthGuard('local'))
  async login(@Req() req: any, @Res({ passthrough: true }) res: any) {
    const user = req.user;
    const payload = {
      userId: user.user_id,
      name: user.name,
      email: user.email,
      is_super_admin: user.is_super_admin,
    };
    const token = this.jwtService.sign(payload);

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 1000,
    });

    const companies = await this.userService.getUserCompanies(payload);
    return { user: payload, companies: companies };
  }

  @Post('/logout')
  logout(@Res({ passthrough: true }) res: any) {
    res.clearCookie('token');
    return { message: 'Logout successful' };
  }
  @Get('/me')
  @UseGuards(AuthGuard('jwt'))
  async me(@Req() req: any) {
    const companies = await this.userService.getUserCompanies(req.user);
    return { user: req.user, companies: companies };
  }
  @Get('/permissions')
  @UseGuards(AuthGuard('jwt'))
  permissions(@Req() req: any) {
    const companyid = Number(req.headers.companyid);
    return this.userService.getPermissions(req.user, companyid);
  }
}
