import { PartialType } from '@nestjs/mapped-types';
import { CreateAccommodationtypeDto } from './create-accommodationtype.dto';

export class UpdateAccommodationtypeDto extends PartialType(CreateAccommodationtypeDto) {}
