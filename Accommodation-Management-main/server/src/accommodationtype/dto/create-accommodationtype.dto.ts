import { IsNotEmpty, IsString } from 'class-validator';

export class CreateAccommodationtypeDto {
  @IsString()
  @IsNotEmpty()
  name: string;
}
