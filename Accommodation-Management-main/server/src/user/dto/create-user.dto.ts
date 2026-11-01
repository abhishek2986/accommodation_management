import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  // only Super Admin can set this
  @IsOptional()
  @IsBoolean()
  is_super_admin: boolean;

  // example: [{ company_id: 1, role_id: 2 }, { company_id: 2, role_id: 3 }]
  @IsOptional()
  @IsArray()
  companyAccesses: { company_id: number; role_id: number }[];
}
