// src/api/posts.api.ts
import api from './axios';
import type { 
  CreatePostDto, 
  UpdatePostDto, 
  PostEntity 
} from '@/types/post.types';
import type { PageOptionsDto, PageDto } from '@/types/api.types';

export const postsApi = {
  // 게시글 작성
  create: async (data: CreatePostDto): Promise<PostEntity> => {
    const response = await api.post<PostEntity>('/posts', data);
    return response.data;
  },

  // 게시글 목록 페이징 조회
  findAll: async (params: PageOptionsDto): Promise<PageDto<PostEntity>> => {
    const response = await api.get<PageDto<PostEntity>>('/posts', { params });
    return response.data;
  },

  // 게시글 상세 조회
  findOne: async (id: string): Promise<PostEntity> => {
    const response = await api.get<PostEntity>(`/posts/${id}`);
    return response.data;
  },

  // 게시글 수정
  update: async (id: string, data: UpdatePostDto): Promise<PostEntity> => {
    const response = await api.patch<PostEntity>(`/posts/${id}`, data);
    return response.data;
  },

  // 게시글 삭제
  remove: async (id: string): Promise<void> => {
    await api.delete(`/posts/${id}`);
  },
};