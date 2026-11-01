import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RoomtypeService } from './roomtype.service';
import { CreateRoomtypeDto } from './dto/create-roomtype.dto';
import { UpdateRoomtypeDto } from './dto/update-roomtype.dto';
import { PermissionGuard } from '../auth/permission.guard';

@Controller('roomtype')
@UseGuards(AuthGuard('jwt'), PermissionGuard)
export class RoomtypeController {
  constructor(private readonly roomtypeService: RoomtypeService) {}

  @Post()
  create(@Body() createRoomtypeDto: CreateRoomtypeDto) {
    return this.roomtypeService.create(createRoomtypeDto);
  }

  @Get()
  findAll() {
    return this.roomtypeService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.roomtypeService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateRoomtypeDto: UpdateRoomtypeDto) {
    return this.roomtypeService.update(+id, updateRoomtypeDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.roomtypeService.remove(+id);
  }
}
