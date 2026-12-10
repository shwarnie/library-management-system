import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return the branded API homepage', () => {
      const page = appController.getHomePage();

      expect(page).toContain('Shani Finds');
      expect(page).toContain('Library Management');
      expect(page).toContain('https://shanifinds.vercel.app');
      expect(page).toContain('/api/docs');
    });
  });
});
