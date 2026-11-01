import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRoomtypeDto } from './dto/create-roomtype.dto';
import { UpdateRoomtypeDto } from './dto/update-roomtype.dto';
import { RoomType } from './entities/roomtype.entity';

@Injectable()
export class RoomtypeService {
  constructor(
    @InjectRepository(RoomType)
    private readonly roomTypeRepository: Repository<RoomType>,
  ) {}

  create(createRoomtypeDto: CreateRoomtypeDto) {
    return this.roomTypeRepository.save(createRoomtypeDto);
  }

  findAll() {
    return this.roomTypeRepository.find({ order: { room_type_id: 'ASC' } });
  }

  findOne(id: number) {
    return this.roomTypeRepository.findOne({ where: { room_type_id: id } });
  }
  update(id: number, updateRoomtypeDto: UpdateRoomtypeDto) {
    return this.roomTypeRepository.update(id, updateRoomtypeDto);
  }

  async remove(id: number) {
    try {
      return await this.roomTypeRepository.delete(id);
    } catch (error) {
      throw new BadRequestException(
        'This room type is used by a booking, so it can not be deleted',
      );
    }
  }
}
