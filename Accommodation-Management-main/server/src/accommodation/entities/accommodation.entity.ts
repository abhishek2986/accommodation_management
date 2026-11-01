import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { AccommodationType } from '../../accommodationtype/entities/accommodationtype.entity';
import { Location } from '../../location/entities/location.entity';
import { Company } from '../../company/entities/company.entity';

@Entity('accommodation')
export class Accommodation {
  @PrimaryGeneratedColumn()
  accommodation_id: number;

  @Column()
  company_id: number;

  @Column()
  location_id: number;

  @Column()
  accommodation_type_id: number;

  @Column()
  name: string;

  @Column()
  address: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToOne(() => Location)
  @JoinColumn({ name: 'location_id' })
  location: Location;

  @ManyToOne(() => AccommodationType)
  @JoinColumn({ name: 'accommodation_type_id' })
  type: AccommodationType;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
