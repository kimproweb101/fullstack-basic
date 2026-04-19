// src/common/decorators/public.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
// 이 데코레이터가 붙은 컨트롤러나 메서드는 JWT 인증을 무시합니다.
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
