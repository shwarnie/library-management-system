import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';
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

  it('GET /books/:id/recommendations returns up to four same-genre books', async () => {
    const list = await request(app.getHttpServer())
      .get('/books?page=1&limit=100')
      .expect(200);
    const selected = list.body[0];
    expect(selected).toBeDefined();

    const response = await request(app.getHttpServer())
      .get(`/books/${selected.id}/recommendations`)
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeLessThanOrEqual(4);
    expect(
      response.body.every(
        (book: { genreId: number }) => book.genreId === selected.genreId,
      ),
    ).toBe(true);
    expect(
      response.body.some((book: { id: number }) => book.id === selected.id),
    ).toBe(false);
  });

  it('GET /books/:id/recommendations returns 404 for an unknown book', () => {
    return request(app.getHttpServer())
      .get('/books/2147483647/recommendations')
      .expect(404);
  });

  it('does not let a token claim a librarian role the database does not grant', async () => {
    const prisma = app.get(PrismaService);
    const patron = await prisma.user.findFirst({
      where: { role: Role.PATRON },
      select: { id: true, email: true },
    });
    expect(patron).not.toBeNull();

    const jwt = app.get(JwtService);
    const token = await jwt.signAsync({
      sub: patron!.id,
      email: patron!.email,
      role: Role.LIBRARIAN,
    });

    await request(app.getHttpServer())
      .get('/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((response) => {
        expect(response.body.role).toBe(Role.PATRON);
      });

    await request(app.getHttpServer())
      .get('/admin/bookings')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('rejects malformed, expired, and unknown-user tokens', async () => {
    const jwt = app.get(JwtService);
    const expired = await jwt.signAsync(
      { sub: 1, email: 'user@example.com', role: Role.PATRON },
      { expiresIn: -1 },
    );
    const unknownUser = await jwt.signAsync({
      sub: 2147483647,
      email: 'missing@example.com',
      role: Role.PATRON,
    });

    for (const token of ['not-a-jwt', expired, unknownUser]) {
      await request(app.getHttpServer())
        .get('/admin/bookings')
        .set('Authorization', `Bearer ${token}`)
        .expect(401);
    }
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

  it('allows a database librarian to access librarian endpoints', async (context) => {
    const librarian = await app.get(PrismaService).user.findFirst({
      where: { role: Role.LIBRARIAN },
      select: { id: true, email: true },
    });

    if (!librarian) {
      context.skip();
      return;
    }

    const token = await app.get(JwtService).signAsync({
      sub: librarian.id,
      email: librarian.email,
      role: Role.LIBRARIAN,
    });

    await request(app.getHttpServer())
      .get('/admin/bookings')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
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
