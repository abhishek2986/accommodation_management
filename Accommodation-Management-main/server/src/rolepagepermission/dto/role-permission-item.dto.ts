import { IsInt } from 'class-validator';

// One page + permission pair sent when saving a role's permissions.
export class RolePermissionItemDto {
  @IsInt()
  page_id: number;

  @IsInt()
  permission_id: number;
}
