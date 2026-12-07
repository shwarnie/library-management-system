import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('GET /spaces is public', () => {
    return request(app.getHttpServer()).get('/spaces').expect(200);
  });

  it('rejects unauthenticated borrow requests', () => {
    return request(app.getHttpServer())
      .post('/borrow-requests')
      .send({ bookIds: [1] })
      .expect(401);
  });

  it('rejects unauthenticated bookings', () => {
    return request(app.getHttpServer())
      .post('/bookings')
      .send({
        spaceId: 1,
        date: '2026-12-10',
        startTime: '10:00',
        endTime: '11:00',
      })
      .expect(401);
  });

  it('rejects unauthenticated admin booking management', () => {
    return request(app.getHttpServer()).get('/admin/bookings').expect(401);
  });

  it('rejects unauthenticated review creation', () => {
    return request(app.getHttpServer())
      .post('/books/1/reviews')
      .send({ rating: 5, comment: 'Excellent' })
      .expect(401);
  });

  afterEach(async () => {
    await app.close();
  });
});
