import { Test } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  it('reports the API and database as healthy when the database responds', async () => {
    const prisma = { $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]) };
    const module = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: PrismaService, useValue: prisma }],
    }).compile();
    const controller = module.get(HealthController);

    await expect(controller.check()).resolves.toEqual({
      status: 'ok',
      api: 'up',
      database: 'connected',
    });
    await module.close();
  });

  it('returns a degraded status without exposing database errors', async () => {
    const prisma = {
      $queryRaw: vi.fn().mockRejectedValue(new Error('private database details')),
    };
    const module = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: PrismaService, useValue: prisma }],
    }).compile();
    const controller = module.get(HealthController);

    await expect(controller.check()).rejects.toMatchObject({
      status: 503,
      response: {
        status: 'degraded',
        api: 'up',
        database: 'unavailable',
      },
    });
    await module.close();
  });
});
