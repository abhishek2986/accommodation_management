import { IsDateString, IsInt, IsNumber, Min } from 'class-validator';

export class CreateBookingDto {
  @IsInt()
  customer_id: number;

  @IsInt()
  accommodation_id: number;

  @IsInt()
  room_type_id: number;

  @IsInt()
  status_id: number;

  @IsInt()
  payment_method_id: number;

  @IsDateString()
  check_in: string;

  @IsDateString()
  check_out: string;

  @IsNumber()
  @Min(0)
  total_price: number;
}
