import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { Company } from './entities/company.entity';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(CompanyHasUser)
    private readonly companyuserrepository: Repository<CompanyHasUser>,
  ) {}

  create(createCompanyDto: CreateCompanyDto, loginuser: any) {
    if (!loginuser.is_super_admin) {
      throw new ForbiddenException('Only Super Admin can create a company');
    }
    return this.companyRepository.save(createCompanyDto);
  }

  // Super Admin sees all companies, others see only their own companies
  async findAll(loginuser: any) {
    if (loginuser.is_super_admin) {
      return this.companyRepository.find({ order: { company_id: 'ASC' } });
    }

    const companyusers = await this.companyuserrepository.find({
      where: { user_id: loginuser.userId },
      relations: { company: true },
    });
    const companies: any[] = [];
    for (const companyuser of companyusers) {
      companies.push(companyuser.company);
    }
    return companies;
  }

  findOne(id: number) {
    return this.companyRepository.findOne({ where: { company_id: id } });
  }

  update(id: number, updateCompanyDto: UpdateCompanyDto, loginuser: any, companyid: number) {
    // a company admin can only update the selected company
    if (!loginuser.is_super_admin && id !== companyid) {
      throw new ForbiddenException('You can only update your own company');
    }
    return this.companyRepository.update(id, updateCompanyDto);
  }

  async remove(id: number, loginuser: any) {
    if (!loginuser.is_super_admin) {
      throw new ForbiddenException('Only Super Admin can delete a company');
    }
    try {
      return await this.companyRepository.delete(id);
    } catch (error) {
      throw new BadRequestException(
        'This company has accommodations or bookings, so it can not be deleted',
      );
    }
  }
}
