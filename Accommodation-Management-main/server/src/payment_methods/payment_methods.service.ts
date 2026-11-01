import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePaymentMethodDto } from './dto/create-payment_method.dto';
import { UpdatePaymentMethodDto } from './dto/update-payment_method.dto';
import { PaymentMethod } from './entities/payment_method.entity';

@Injectable()
export class PaymentMethodsService {
  constructor(
    @InjectRepository(PaymentMethod)
    private readonly paymentMethodRepository: Repository<PaymentMethod>,
  ) {}

  create(createPaymentMethodDto: CreatePaymentMethodDto) {
    return this.paymentMethodRepository.save(createPaymentMethodDto);
  }

  findAll() {
    return this.paymentMethodRepository.find({
      order: { payment_method_id: 'ASC' },
    });
  }

  findOne(id: number) {
    return this.paymentMethodRepository.findOne({
      where: { payment_method_id: id },
    });
  }

  update(id: number, updatePaymentMethodDto: UpdatePaymentMethodDto) {
    return this.paymentMethodRepository.update(id, updatePaymentMethodDto);
  }

  async remove(id: number) {
    try {
      return await this.paymentMethodRepository.delete(id);
    } catch (error) {
      throw new BadRequestException(
        'This payment method is used by a booking, so it can not be deleted',
      );
    }
  }
}
