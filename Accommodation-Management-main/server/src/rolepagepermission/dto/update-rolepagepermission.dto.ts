import { PartialType } from '@nestjs/mapped-types';
import { CreateRolepagepermissionDto } from './create-rolepagepermission.dto';

export class UpdateRolepagepermissionDto extends PartialType(CreateRolepagepermissionDto) {}
