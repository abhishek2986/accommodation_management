import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CompanyHasUser } from '../../company-has-user/entities/company-has-user.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  user_id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  // select: false -> password is not returned when we get users
  @Column({ select: false })
  password: string;

  // Super Admin works in all companies. Other roles are saved per company in company_has_user.
  @Column({ default: false })
  is_super_admin: boolean;

  @OneToMany(() => CompanyHasUser, (cu) => cu.user)
  companyLinks: CompanyHasUser[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
