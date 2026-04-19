// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
// import * as cookieParser from 'cookie-parser';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());

  // 환경별 CORS 도메인 분기 (Swagger에서 API 테스트가 가능하도록 배열 형태로 수정)
  const env = process.env.NODE_ENV || 'dev';
  const allowedOrigins =
    env === 'prod'
      ? ['https://basic.codept.kr']
      : [
          'http://localhost:5173',
          'http://localhost:8001',
          'http://localhost:8002',
          'http://localhost:8003',
          'http://localhost:8004',
          'http://localhost:8005',
          'http://localhost:3000',
          'http://localhost:3001',
          'http://127.0.0.1:3000',
        ];

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  // 전역 유효성 검사 파이프 (class-validator 작동)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger 문서 설정 (Bearer Auth 추가)
  const config = new DocumentBuilder()
    .setTitle('REST API 문서')
    .setDescription('인증 및 게시판 API 명세서')
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true, // 새로고침해도 로그인(토큰) 유지 옵션
    },
  });

  await app.listen(3000);
}
bootstrap();
