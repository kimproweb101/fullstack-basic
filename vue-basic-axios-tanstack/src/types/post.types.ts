// src/types/post.types.ts
import type { UserEntity } from './user.types';

export interface PostEntity {
  id: string;
  title: string;
  content: string;
  author: UserEntity;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePostDto {
  title: string;
  content: string;
}

export interface UpdatePostDto {
  title?: string;
  content?: string;
}