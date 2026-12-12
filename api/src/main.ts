import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import { setupSwagger } from './swagger.js';

const JWT_SECRET_MIN_LENGTH = 32;

function requiredSecrets(): void {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < JWT_SECRET_MIN_LENGTH) {
    throw new Error(
      `JWT_SECRET must be set to at least ${JWT_SECRET_MIN_LENGTH} characters.`,
    );
  }
}

function allowedOrigins(): string[] {
  return (process.env.FRONTEND_URLS ?? process.env.APP_URL ?? '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

function corsOrigin(): string[] | boolean {
  const origins = allowedOrigins();

  if (origins.length > 0) {
    return origins;
  }

  // Never fall back to "reflect any origin" in production: an unset allow-list
  // is a configuration error, not permission to accept everyone.
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'FRONTEND_URLS (or APP_URL) must list the production frontend origin.',
    );
  }

  return true;
}

function swaggerEnabled(): boolean {
  const flag = process.env.SWAGGER_ENABLED;
  if (flag !== undefined) {
    return flag.toLowerCase() === 'true';
  }

  return process.env.NODE_ENV !== 'production';
}

function contentSecurityPolicy(): Record<string, string[] | null> {
  // The Swagger UI bundle shipped by @nestjs/swagger uses inline scripts and
  // styles. Production does not serve it, so production keeps a strict policy
  // and only development relaxes it for the docs page.
  const relaxForSwagger = swaggerEnabled();

  return {
    defaultSrc: ["'self'"],
    baseUri: ["'self'"],
    fontSrc: ["'self'", 'https:', 'data:'],
    formAction: ["'self'"],
    frameAncestors: ["'none'"],
    imgSrc: ["'self'", 'data:', 'https:'],
    objectSrc: ["'none'"],
    scriptSrc: relaxForSwagger ? ["'self'", "'unsafe-inline'"] : ["'self'"],
    scriptSrcAttr: ["'none'"],
    // The API landing page uses one inline <style> block; styles cannot execute
    // script, and injectable markup is escaped by the template itself.
    styleSrc: ["'self'", "'unsafe-inline'"],
    upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
  };
}

async function bootstrap() {
  requiredSecrets();

  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: { directives: contentSecurityPolicy() },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      referrerPolicy: { policy: 'no-referrer' },
      hsts: process.env.NODE_ENV === 'production',
    }),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      stopAtFirstError: false,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());

  app.enableCors({
    origin: corsOrigin(),
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  });

  // The Swagger UI index page ships without a viewport meta tag, which makes
  // the docs page render at a fixed 980px width on phones. Inject one.
  app.use((req: any, res: any, next: any) => {
    if (req.path !== '/api/docs' && req.path !== '/api/docs/') {
      return next();
    }
    const originalSend = res.send.bind(res);
    res.send = (body: any) => {
      if (typeof body === 'string') {
        body = body.replace(
          '<head>',
          '<head><meta name="viewport" content="width=device-width, initial-scale=1">',
        );
      }
      return originalSend(body);
    };
    next();
  });

  if (swaggerEnabled()) {
    setupSwagger(app);
  }

  await app.listen(Number(process.env.PORT ?? 3000));
}

await bootstrap();
