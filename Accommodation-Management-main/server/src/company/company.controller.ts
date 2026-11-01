import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CompanyService } from './company.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { PermissionGuard } from '../auth/permission.guard';

@Controller('company')
@UseGuards(AuthGuard('jwt'), PermissionGuard)
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @Post()
  create(@Body() createCompanyDto: CreateCompanyDto, @Req() req: any) {
    return this.companyService.create(createCompanyDto, req.user);
  }

  @Get()
  findAll(@Req() req: any) {
    return this.companyService.findAll(req.user);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.companyService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCompanyDto: UpdateCompanyDto, @Req() req: any) {
    return this.companyService.update(+id, updateCompanyDto, req.user, Number(req.headers.companyid));
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: any) {
    return this.companyService.remove(+id, req.user);
  }
}
