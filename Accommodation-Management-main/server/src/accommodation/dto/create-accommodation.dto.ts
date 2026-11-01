import { IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CreateAccommodationDto {
  @IsInt()
  location_id: number;

  @IsInt()
  accommodation_type_id: number;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  address: string;
}
