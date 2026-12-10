import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { setupSwagger } from './../src/swagger.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    setupSwagger(app);
    await app.init();
  });

  it('/ (GET) serves the branded homepage', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Content-Type', /text\/html/)
      .expect((response) => {
        expect(response.text).toContain('Library Management');
      });
  });

  it('GET /health reports API and database availability', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({
        status: 'ok',
        api: 'up',
        database: 'connected',
      });
  });

  it('serves Swagger UI and OpenAPI documentation', async () => {
    await request(app.getHttpServer())
      .get('/api/docs')
      .expect(200)
      .expect('Content-Type', /text\/html/);

    const response = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);
    expect(response.body.info).toMatchObject({
      title: 'Shani Finds API',
      version: '1.0',
    });
    expect(response.body.paths['/books']).toBeDefined();
    expect(response.body.paths['/admin/bookings']).toBeDefined();
  });

  it('GET /spaces is public', () => {
    return request(app.getHttpServer()).get('/spaces').expect(200);
  });

  it('GET /books?page=1&limit=5 returns book records', () => {
    return request(app.getHttpServer())
      .get('/books?page=1&limit=5')
      .expect(200)
      .expect((response) => {
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBeGreaterThan(0);
        expect(response.body.length).toBeLessThanOrEqual(5);
        expect(response.body[0]).toHaveProperty('title');
      });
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
