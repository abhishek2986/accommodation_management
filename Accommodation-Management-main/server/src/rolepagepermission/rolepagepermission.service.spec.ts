import { Test, TestingModule } from '@nestjs/testing';
import { RolepagepermissionService } from './rolepagepermission.service';

describe('RolepagepermissionService', () => {
  let service: RolepagepermissionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RolepagepermissionService],
    }).compile();

    service = module.get<RolepagepermissionService>(RolepagepermissionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
