import { Injectable } from '@nestjs/common';
import { CreateRolepagepermissionDto } from './dto/create-rolepagepermission.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { RolePagePermission } from './entities/rolepagepermission.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RolepagepermissionService {
  constructor(
    @InjectRepository(RolePagePermission)
    private rolepagepermissionrepository: Repository<RolePagePermission>,
  ) {}

  async create(createRolePagePermissionDto: CreateRolepagepermissionDto) {
    return this.rolepagepermissionrepository.save(createRolePagePermissionDto);
  }

  findAll() {
    return this.rolepagepermissionrepository.find();
  }

  findOne(id: number) {
    return this.rolepagepermissionrepository.find({
      relations: { permission: true, page: true },
      where: { role_id: id },
    });
  }

  async update(id: number, permissions: any[]) {
    await this.rolepagepermissionrepository.delete({ role_id: id });

    const rows: any[] = [];
    for (const item of permissions) {
      rows.push({
        role_id: id,
        page_id: Number(item.page_id),
        permission_id: Number(item.permission_id),
      });
    }
    return this.rolepagepermissionrepository.save(rows);
  }

  remove(id: number) {
    return this.rolepagepermissionrepository.delete(id);
  }
}
