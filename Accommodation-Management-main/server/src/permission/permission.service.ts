import { Injectable } from '@nestjs/common';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Permission } from './entities/permission.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PermissionService {
  constructor(
    @InjectRepository(Permission)
    private permissionrepository: Repository<Permission>,
  ) {}

  create(createPermissionDto: CreatePermissionDto) {
    return this.permissionrepository.save(createPermissionDto);
  }

  findAll() {
    return this.permissionrepository.find({ order: { permission_id: 'ASC' } });
  }

  findOne(id: number) {
    return this.permissionrepository.findOne({ where: { permission_id: id } });
  }

  update(id: number, updatePermissionDto: UpdatePermissionDto) {
    return this.permissionrepository.update(id, updatePermissionDto);
  }

  remove(id: number) {
    return this.permissionrepository.delete(id);
  }
}
