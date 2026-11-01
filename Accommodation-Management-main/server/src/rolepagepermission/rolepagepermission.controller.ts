import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolepagepermissionService } from './rolepagepermission.service';
import { CreateRolepagepermissionDto } from './dto/create-rolepagepermission.dto';
import { PermissionGuard } from '../auth/permission.guard';

@Controller('role-page-permission')
@UseGuards(AuthGuard('jwt'), PermissionGuard)
export class RolepagepermissionController {
  constructor(
    private readonly rolepagepermissionService: RolepagepermissionService,
  ) {}

  @Post()
  create(@Body() createRolepagepermissionDto: CreateRolepagepermissionDto) {
    return this.rolepagepermissionService.create(createRolepagepermissionDto);
  }

  @Get()
  findAll() {
    return this.rolepagepermissionService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.rolepagepermissionService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() permissions: any[]) {
    return this.rolepagepermissionService.update(+id, permissions);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.rolepagepermissionService.remove(+id);
  }
}
