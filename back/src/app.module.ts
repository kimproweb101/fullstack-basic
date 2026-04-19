// src/app.module.ts (최종 완성본)
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';

import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { EmailModule } from './email/email.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV === 'prod' ? '.env.prod' : '.env.dev',
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST || 'db',
      port: parseInt(process.env.POSTGRES_PORT || '5432', 10), // 에러 수정: 기본값을 parseInt 내부로 이동
      username: process.env.POSTGRES_USER || 'devuser',
      password: process.env.POSTGRES_PASSWORD || 'devpass',
      database: process.env.POSTGRES_DB || 'devdb',
      autoLoadEntities: true,
      synchronize: process.env.NODE_ENV !== 'prod',
    }),
    EmailModule,
    AuthModule,
    UsersModule,
    PostsModule, // 추가됨
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard, // 글로벌 가드 적용
    },
  ],
})
export class AppModule {}
