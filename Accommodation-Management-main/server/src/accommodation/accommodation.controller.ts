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
import { AccommodationService } from './accommodation.service';
import { CreateAccommodationDto } from './dto/create-accommodation.dto';
import { UpdateAccommodationDto } from './dto/update-accommodation.dto';
import { PermissionGuard } from '../auth/permission.guard';

@Controller('accommodation')
@UseGuards(AuthGuard('jwt'), PermissionGuard)
export class AccommodationController {
  constructor(private readonly accommodationService: AccommodationService) {}

  @Post()
  create(@Body() createAccommodationDto: CreateAccommodationDto, @Req() req: any) {
    return this.accommodationService.create(createAccommodationDto, Number(req.headers.companyid));
  }

  @Get()
  findAll(@Req() req: any) {
    return this.accommodationService.findAll(Number(req.headers.companyid));
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: any) {
    return this.accommodationService.findOne(+id, Number(req.headers.companyid));
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateAccommodationDto: UpdateAccommodationDto,
    @Req() req: any,
  ) {
    return this.accommodationService.update(+id, updateAccommodationDto, Number(req.headers.companyid));
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: any) {
    return this.accommodationService.remove(+id, Number(req.headers.companyid));
  }
}
