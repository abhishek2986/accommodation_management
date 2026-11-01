import { Test, TestingModule } from '@nestjs/testing';
import { RolepagepermissionController } from './rolepagepermission.controller';
import { RolepagepermissionService } from './rolepagepermission.service';

describe('RolepagepermissionController', () => {
  let controller: RolepagepermissionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RolepagepermissionController],
      providers: [RolepagepermissionService],
    }).compile();

    controller = module.get<RolepagepermissionController>(RolepagepermissionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
