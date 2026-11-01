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
import { BookingService } from './booking.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { PermissionGuard } from '../auth/permission.guard';

@Controller('booking')
@UseGuards(AuthGuard('jwt'), PermissionGuard)
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post()
  create(@Body() createBookingDto: CreateBookingDto, @Req() req: any) {
    return this.bookingService.create(createBookingDto, req.user, Number(req.headers.companyid));
  }

  @Get()
  findAll(@Req() req: any) {
    return this.bookingService.findAll(Number(req.headers.companyid));
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: any) {
    return this.bookingService.findOne(+id, Number(req.headers.companyid));
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBookingDto: UpdateBookingDto, @Req() req: any) {
    return this.bookingService.update(+id, updateBookingDto, Number(req.headers.companyid));
  }

  @Patch(':id/cancel')
  cancel(@Param('id') id: string, @Req() req: any) {
    return this.bookingService.cancel(+id, Number(req.headers.companyid));
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: any) {
    return this.bookingService.remove(+id, Number(req.headers.companyid));
  }
}
