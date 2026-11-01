import { Test, TestingModule } from '@nestjs/testing';
import { AccommodationtypeController } from './accommodationtype.controller';
import { AccommodationtypeService } from './accommodationtype.service';

describe('AccommodationtypeController', () => {
  let controller: AccommodationtypeController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AccommodationtypeController],
      providers: [AccommodationtypeService],
    }).compile();

    controller = module.get<AccommodationtypeController>(AccommodationtypeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
