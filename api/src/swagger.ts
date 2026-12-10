import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { swaggerThemeCss } from './swagger-theme.js';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Shani Finds API')
    .setDescription('REST API for the Shani Finds Library Management System.')
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'bearer',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api/docs', app, document, {
    customCss: swaggerThemeCss,
    customSiteTitle: 'Shani Finds | API Documentation',
    swaggerOptions: { persistAuthorization: true },
  });
}
