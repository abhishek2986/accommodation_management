import { IsNotEmpty, IsString } from 'class-validator';

export class CreateBookingstatusDto {
  @IsString()
  @IsNotEmpty()
  name: string;
}
