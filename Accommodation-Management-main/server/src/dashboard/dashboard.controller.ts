import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { DashboardService } from './dashboard.service';
import { PermissionGuard } from '../auth/permission.guard';

@Controller('dashboard')
@UseGuards(AuthGuard('jwt'), PermissionGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  getDashboard(@Req() req: any) {
    return this.dashboardService.getDashboard(Number(req.headers.companyid));
  }
}
