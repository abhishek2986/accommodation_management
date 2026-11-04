import { IsInt } from 'class-validator';

export class CompanyAccessDto {
  @IsInt()
  company_id: number;

  @IsInt()
  role_id: number;
}
