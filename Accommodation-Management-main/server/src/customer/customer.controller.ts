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
import { CustomerService } from './customer.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { PermissionGuard } from '../auth/permission.guard';

@Controller('customer')
@UseGuards(AuthGuard('jwt'), PermissionGuard)
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Post()
  create(@Body() createCustomerDto: CreateCustomerDto, @Req() req: any) {
    return this.customerService.create(createCustomerDto, Number(req.headers.companyid));
  }

  @Get()
  findAll(@Req() req: any) {
    return this.customerService.findAll(Number(req.headers.companyid));
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: any) {
    return this.customerService.findOne(+id, Number(req.headers.companyid));
  }

  @Get(':id/bookings')
  findBookings(@Param('id') id: string, @Req() req: any) {
    return this.customerService.findBookings(+id, Number(req.headers.companyid));
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCustomerDto: UpdateCustomerDto, @Req() req: any) {
    return this.customerService.update(+id, updateCustomerDto, Number(req.headers.companyid));
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: any) {
    return this.customerService.remove(+id, Number(req.headers.companyid));
  }
}
