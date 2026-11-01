import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BookingstatusService } from './bookingstatus.service';
import { CreateBookingstatusDto } from './dto/create-bookingstatus.dto';
import { UpdateBookingstatusDto } from './dto/update-bookingstatus.dto';
import { PermissionGuard } from '../auth/permission.guard';

@Controller('bookingstatus')
@UseGuards(AuthGuard('jwt'), PermissionGuard)
export class BookingstatusController {
  constructor(private readonly bookingstatusService: BookingstatusService) {}

  @Post()
  create(@Body() createBookingstatusDto: CreateBookingstatusDto) {
    return this.bookingstatusService.create(createBookingstatusDto);
  }

  @Get()
  findAll() {
    return this.bookingstatusService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bookingstatusService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBookingstatusDto: UpdateBookingstatusDto) {
    return this.bookingstatusService.update(+id, updateBookingstatusDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.bookingstatusService.remove(+id);
  }
}
