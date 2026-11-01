import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompanyHasUser } from '../company-has-user/entities/company-has-user.entity';
import { RolePagePermission } from '../rolepagepermission/entities/rolepagepermission.entity';
import { ActionNames, CompanyPages, PageNames } from '../utils/constants';

// Runs after AuthGuard('jwt'), so req.user is the logged in user.
// It checks:
// 1. the user belongs to the selected company (companyid header)
// 2. the user's role in that company has permission for this page and action
@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    @InjectRepository(CompanyHasUser)
    private companyuserrepository: Repository<CompanyHasUser>,
    @InjectRepository(RolePagePermission)
    private rolepagepermissionrepository: Repository<RolePagePermission>,
  ) {}
  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const user = req.user;
    const companyid = Number(req.headers.companyid);

    const url = req.path.split('/')[1];
    const pagename = PageNames[url];
    const action = ActionNames[req.method];

    if (user.is_super_admin) {
      return true;
    }

    if (!companyid && CompanyPages.includes(url)) {
      throw new ForbiddenException('Please select a company');
    }

    if (!companyid) {
      throw new ForbiddenException('Please select a company');
    }

    const companyuser = await this.companyuserrepository.findOne({
      where: { user_id: user.userId, company_id: companyid },
    });
    if (!companyuser) {
      throw new ForbiddenException('You are not a member of this company');
    }

    const permission = await this.rolepagepermissionrepository.findOne({
      where: {
        role_id: companyuser.role_id,
        page: { page_name: pagename },
        permission: { permission_type: action },
      },
      relations: { page: true, permission: true },
    });
    if (!permission) {
      throw new ForbiddenException(
        `You do not have ${action} permission for ${pagename}`,
      );
    }

    return true;
  }
}
