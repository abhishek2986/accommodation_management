import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BookingStatus } from '../../bookingstatus/entities/bookingstatus.entity';
import { Company } from '../../company/entities/company.entity';
import { Customer } from '../../customer/entities/customer.entity';
import { Accommodation } from '../../accommodation/entities/accommodation.entity';
import { RoomType } from '../../roomtype/entities/roomtype.entity';
import { PaymentMethod } from '../../payment_methods/entities/payment_method.entity';
import { User } from '../../user/entities/user.entity';

@Entity('booking')
export class Booking {
  @PrimaryGeneratedColumn()
  booking_id: number;

  @Column()
  company_id: number;

  @Column()
  customer_id: number;

  @Column()
  accommodation_id: number;

  @Column()
  room_type_id: number;

  @Column()
  status_id: number;

  @Column()
  payment_method_id: number;
  @Column()
  created_by: number;

  @Column({ type: 'date' })
  check_in: string;

  @Column({ type: 'date' })
  check_out: string;

  @Column('decimal', { precision: 10, scale: 2 })
  total_price: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToOne(() => Customer)
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @ManyToOne(() => Accommodation)
  @JoinColumn({ name: 'accommodation_id' })
  accommodation: Accommodation;

  @ManyToOne(() => RoomType)
  @JoinColumn({ name: 'room_type_id' })
  roomType: RoomType;

  @ManyToOne(() => BookingStatus)
  @JoinColumn({ name: 'status_id' })
  status: BookingStatus;

  @ManyToOne(() => PaymentMethod)
  @JoinColumn({ name: 'payment_method_id' })
  paymentMethod: PaymentMethod;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
