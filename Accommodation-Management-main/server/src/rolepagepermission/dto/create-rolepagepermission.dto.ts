import { IsInt } from 'class-validator';

export class CreateRolepagepermissionDto {
  @IsInt()
  role_id: number;
  @IsInt()
  page_id: number;
  @IsInt()
  permission_id: number;
}
