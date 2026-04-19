import type { BaseEntity } from './common';
import type { User } from './user';

export interface Post extends BaseEntity {
  title: string;
  content: string;
  author?: User; // 목록 조회 시 작성자 정보 포함
}

export interface CreatePostPayload {
  title: string;
  content: string;
}

export interface UpdatePostPayload {
  title?: string;
  content?: string;
}
