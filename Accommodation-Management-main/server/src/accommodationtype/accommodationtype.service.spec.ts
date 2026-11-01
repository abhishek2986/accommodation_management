import { Test, TestingModule } from '@nestjs/testing';
import { AccommodationtypeService } from './accommodationtype.service';

describe('AccommodationtypeService', () => {
  let service: AccommodationtypeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AccommodationtypeService],
    }).compile();

    service = module.get<AccommodationtypeService>(AccommodationtypeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
