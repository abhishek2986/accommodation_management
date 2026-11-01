import { IsNotEmpty, IsString } from 'class-validator';

export class CreateRoomtypeDto {
  @IsString()
  @IsNotEmpty()
  name: string;
}
