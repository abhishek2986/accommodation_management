import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { Role } from './entities/role.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  create(createRoleDto: CreateRoleDto) {
    return this.roleRepository.save(createRoleDto);
  }

  findAll() {
    return this.roleRepository.find({ order: { role_id: 'ASC' } });
  }

  findOne(id: number) {
    return this.roleRepository.findOne({ where: { role_id: id } });
  }

  update(id: number, updateRoleDto: UpdateRoleDto) {
    return this.roleRepository.update(id, updateRoleDto);
  }

  async remove(id: number) {
    const role = await this.findOne(id);
    if (role && (role.role_Name === 'Super Admin' || role.role_Name === 'Admin' || role.role_Name === 'User')) {
      throw new BadRequestException('Default roles can not be deleted');
    }
    try {
      return await this.roleRepository.delete(id);
    } catch (error) {
      throw new BadRequestException('This role is given to users, so it can not be deleted');
    }
  }
}
