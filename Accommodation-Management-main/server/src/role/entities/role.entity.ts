import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CompanyHasUser } from '../../company-has-user/entities/company-has-user.entity';
import { RolePagePermission } from '../../rolepagepermission/entities/rolepagepermission.entity';

@Entity('role')
export class Role {
  @PrimaryGeneratedColumn()
  role_id: number;

  @Column()
  role_Name: string;

  @OneToMany(() => CompanyHasUser, (companyUser) => companyUser.role)
  companyUsers: CompanyHasUser[];

  @OneToMany(() => RolePagePermission, (rolePermission) => rolePermission.role)
  rolePermissions: RolePagePermission[];
}
