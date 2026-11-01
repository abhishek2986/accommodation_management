import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AccommodationtypeService } from './accommodationtype.service';
import { CreateAccommodationtypeDto } from './dto/create-accommodationtype.dto';
import { UpdateAccommodationtypeDto } from './dto/update-accommodationtype.dto';
import { PermissionGuard } from '../auth/permission.guard';

@Controller('accommodationtype')
@UseGuards(AuthGuard('jwt'), PermissionGuard)
export class AccommodationtypeController {
  constructor(private readonly accommodationtypeService: AccommodationtypeService) {}

  @Post()
  create(@Body() createAccommodationtypeDto: CreateAccommodationtypeDto) {
    return this.accommodationtypeService.create(createAccommodationtypeDto);
  }

  @Get()
  findAll() {
    return this.accommodationtypeService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.accommodationtypeService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAccommodationtypeDto: UpdateAccommodationtypeDto) {
    return this.accommodationtypeService.update(+id, updateAccommodationtypeDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.accommodationtypeService.remove(+id);
  }
}
