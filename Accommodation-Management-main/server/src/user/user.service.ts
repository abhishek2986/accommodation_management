import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';
import { Company } from '../company/entities/company.entity';
import { RolePagePermission } from '../rolepagepermission/entities/rolepagepermission.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private userrepository: Repository<User>,
    @InjectRepository(CompanyHasUser)
    private companyuserrepository: Repository<CompanyHasUser>,
    @InjectRepository(Company) private companyrepository: Repository<Company>,
    @InjectRepository(RolePagePermission)
    private rolepagepermissionrepository: Repository<RolePagePermission>,
  ) {}

  async create(createUserDto: CreateUserDto, loginuser: any, companyid: number) {
    const email = createUserDto.email.trim().toLowerCase();
    const existinguser = await this.userrepository.findOne({ where: { email: email } });
    if (existinguser) {
      throw new ConflictException('Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    let issuperadmin = false;
    if (loginuser.is_super_admin && createUserDto.is_super_admin) {
      issuperadmin = true;
    }

    const user = await this.userrepository.save({
      name: createUserDto.name.trim(),
      email: email,
      password: hashedPassword,
      is_super_admin: issuperadmin,
    });

    await this.saveCompanyAccesses(user.user_id, createUserDto.companyAccesses, loginuser, companyid);

    return this.findOne(user.user_id);
  }

  // Super Admin sees all users. Other users see only the users of the selected company.
  async findAll(loginuser: any, companyid: number) {
    if (loginuser.is_super_admin) {
      return this.userrepository.find({
        order: { user_id: 'ASC' },
        relations: { companyLinks: { company: true, role: true } },
      });
    }

    const companyusers = await this.companyuserrepository.find({
      where: { company_id: companyid },
      relations: { user: true, company: true, role: true },
      order: { user_id: 'ASC' },
    });

    const users: any[] = [];
    for (const companyuser of companyusers) {
      users.push({
        user_id: companyuser.user.user_id,
        name: companyuser.user.name,
        email: companyuser.user.email,
        is_super_admin: companyuser.user.is_super_admin,
        companyLinks: [
          {
            company_id: companyuser.company_id,
            role_id: companyuser.role_id,
            company: companyuser.company,
            role: companyuser.role,
          },
        ],
      });
    }
    return users;
  }

  async findOne(id: number) {
    const user = await this.userrepository.findOne({
      where: { user_id: id },
      relations: { companyLinks: { company: true, role: true } },
    });
    if (!user) {
      throw new NotFoundException(`User with ID #${id} not found`);
    }
    return user;
  }

  // used by the login (passport local strategy). Password is needed here to compare.
  findUserByEmail(email: string) {
    return this.userrepository.findOne({
      where: { email: email.trim().toLowerCase() },
      select: {
        user_id: true,
        name: true,
        email: true,
        password: true,
        is_super_admin: true,
      },
    });
  }

  async update(id: number, updateUserDto: UpdateUserDto, loginuser: any, companyid: number) {
    const user = await this.findOne(id);

    if (!loginuser.is_super_admin) {
      if (user.is_super_admin) {
        throw new ForbiddenException('Only Super Admin can change a Super Admin');
      }
      const companyuser = await this.companyuserrepository.findOne({
        where: { user_id: id, company_id: companyid },
      });
      if (!companyuser) {
        throw new NotFoundException('User not found in this company');
      }
      // a company admin can not change the password of a user who also works in another company
      if (updateUserDto.password && user.companyLinks.length > 1 && id !== loginuser.userId) {
        throw new ForbiddenException(
          'This user also works in other companies. Only Super Admin can change the password.',
        );
      }
    }

    if (updateUserDto.email) {
      const email = updateUserDto.email.trim().toLowerCase();
      const existinguser = await this.userrepository.findOne({ where: { email: email } });
      if (existinguser && existinguser.user_id !== id) {
        throw new ConflictException('Email is already registered');
      }
    }

    const data: any = {};
    if (updateUserDto.name) {
      data.name = updateUserDto.name.trim();
    }
    if (updateUserDto.email) {
      data.email = updateUserDto.email.trim().toLowerCase();
    }
    if (updateUserDto.password) {
      data.password = await bcrypt.hash(updateUserDto.password, 10);
    }
    if (loginuser.is_super_admin && updateUserDto.is_super_admin !== undefined) {
      data.is_super_admin = updateUserDto.is_super_admin;
    }
    if (Object.keys(data).length > 0) {
      await this.userrepository.update(id, data);
    }

    if (updateUserDto.companyAccesses) {
      if (loginuser.is_super_admin) {
        // super admin sends the full list, so remove old ones and save new ones
        await this.companyuserrepository.delete({ user_id: id });
      } else {
        // company admin can only change the role of the selected company
        await this.companyuserrepository.delete({ user_id: id, company_id: companyid });
      }
      await this.saveCompanyAccesses(id, updateUserDto.companyAccesses, loginuser, companyid);
    }

    return this.findOne(id);
  }

  async remove(id: number, loginuser: any, companyid: number) {
    if (id === loginuser.userId) {
      throw new BadRequestException('You can not delete yourself');
    }

    // company admin only removes the user from the selected company
    if (!loginuser.is_super_admin) {
      await this.companyuserrepository.delete({ user_id: id, company_id: companyid });
      return { message: 'User removed from this company' };
    }

    try {
      await this.userrepository.delete(id);
    } catch (error) {
      throw new BadRequestException('This user has created bookings, so it can not be deleted');
    }
    return { message: 'User deleted successfully' };
  }

  // company + role list. Super Admin can save any company, others only the selected company.
  async saveCompanyAccesses(userid: number, companyAccesses: any[], loginuser: any, companyid: number) {
    if (!companyAccesses) {
      return;
    }
    for (const access of companyAccesses) {
      if (!loginuser.is_super_admin && Number(access.company_id) !== companyid) {
        continue;
      }
      await this.companyuserrepository.save({
        user_id: userid,
        company_id: Number(access.company_id),
        role_id: Number(access.role_id),
      });
    }
  }

  // companies shown in the company dropdown after login
  async getUserCompanies(loginuser: any) {
    const companies: any[] = [];

    if (loginuser.is_super_admin) {
      const allcompanies = await this.companyrepository.find({ order: { company_id: 'ASC' } });
      for (const company of allcompanies) {
        companies.push({
          company_id: company.company_id,
          company_name: company.name,
          role_name: 'Super Admin',
        });
      }
      return companies;
    }

    const companyusers = await this.companyuserrepository.find({
      where: { user_id: loginuser.userId },
      relations: { company: true, role: true },
      order: { company_id: 'ASC' },
    });
    for (const companyuser of companyusers) {
      companies.push({
        company_id: companyuser.company_id,
        company_name: companyuser.company.name,
        role_name: companyuser.role.role_Name,
      });
    }
    return companies;
  }

  // permissions of the user's role in the selected company (used for CASL in react)
  async getPermissions(loginuser: any, companyid: number) {
    if (loginuser.is_super_admin) {
      return [];
    }

    const companyuser = await this.companyuserrepository.findOne({
      where: { user_id: loginuser.userId, company_id: companyid },
    });
    if (!companyuser) {
      throw new ForbiddenException('You are not a member of this company');
    }

    return this.rolepagepermissionrepository.find({
      where: { role_id: companyuser.role_id },
      relations: { page: true, permission: true },
    });
  }
}
