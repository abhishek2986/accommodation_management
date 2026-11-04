import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CompanyCustomer } from '../company-customer/entities/company-customer.entity';
import { Booking } from '../booking/entities/booking.entity';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    @InjectRepository(CompanyCustomer)
    private companycustomerrepository: Repository<CompanyCustomer>,
    @InjectRepository(Booking) private bookingrepository: Repository<Booking>,
  ) {}

  async create(createCustomerDto: CreateCustomerDto, companyid: number) {
    const email = createCustomerDto.email.trim().toLowerCase();
    let customer = await this.customerRepository.findOne({
      where: { email: email },
    });

    if (customer) {
      const link = await this.companycustomerrepository.findOne({
        where: { customer_id: customer.customer_id, company_id: companyid },
      });
      if (link) {
        throw new BadRequestException(
          'This customer already exists in this company',
        );
      }
    } else {
      customer = await this.customerRepository.save({
        name: createCustomerDto.name,
        email: email,
        phone: createCustomerDto.phone,
      });
    }

    await this.companycustomerrepository.save({
      customer_id: customer.customer_id,
      company_id: companyid,
    });
    return customer;
  }

  async findAll(companyid: number) {
    const links = await this.companycustomerrepository.find({
      where: { company_id: companyid },
      relations: { customer: true },
      order: { customer_id: 'ASC' },
    });
    const customers: any[] = [];
    for (const link of links) {
      customers.push(link.customer);
    }
    return customers;
  }

  async findOne(id: number, companyid: number) {
    const link = await this.companycustomerrepository.findOne({
      where: { customer_id: id, company_id: companyid },
      relations: { customer: true },
    });
    if (!link) {
      throw new NotFoundException('Customer not found in this company');
    }
    return link.customer;
  }
  async findBookings(id: number, companyid: number) {
    await this.findOne(id, companyid);
    return this.bookingrepository.find({
      where: { customer_id: id, company_id: companyid },
      relations: { accommodation: true, roomType: true, status: true },
      order: { check_in: 'DESC' },
    });
  }

  async update(
    id: number,
    updateCustomerDto: UpdateCustomerDto,
    companyid: number,
  ) {
    await this.findOne(id, companyid);
    try {
      return await this.customerRepository.update(+id, updateCustomerDto);
    } catch (error) {
      throw new BadRequestException(
        'This email is already used by another customer',
      );
    }
  }

  async remove(id: number, companyid: number) {
    await this.findOne(id, companyid);

    const bookingcount = await this.bookingrepository.count({
      where: { customer_id: id, company_id: companyid },
    });
    if (bookingcount > 0) {
      throw new BadRequestException(
        'This customer has bookings, so it can not be deleted',
      );
    }

    await this.companycustomerrepository.delete({
      customer_id: id,
      company_id: companyid,
    });
    const othercompanies = await this.companycustomerrepository.count({
      where: { customer_id: id },
    });

    if (othercompanies === 0) {
      await this.customerRepository.delete(id);
    }
    return { message: 'Customer deleted' };
  }
}
