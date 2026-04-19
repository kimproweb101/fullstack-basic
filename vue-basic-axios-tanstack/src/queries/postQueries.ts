// src/queries/postQueries.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query';
import { unref, type Ref } from 'vue'; // 🚨 unref와 Ref 임포트 추가
import { postsApi } from '@/api/posts.api';
import type { CreatePostDto, UpdatePostDto } from '@/types/post.types';
import type { PageOptionsDto } from '@/types/api.types'; // 🚨 올바른 경로로 수정됨

// Query Key 팩토리 (오타 방지 및 키 관리 용이성)
export const postKeys = {
  all: ['posts'] as const,
  lists: () => [...postKeys.all, 'list'] as const,
  list: (filters: Ref<PageOptionsDto> | PageOptionsDto) => [...postKeys.lists(), unref(filters)] as const,
  details: () => [...postKeys.all, 'detail'] as const,
  detail: (id: string) => [...postKeys.details(), id] as const,
};

// 게시글 목록 페이징 조회
export const usePostsQuery = (params: Ref<PageOptionsDto> | PageOptionsDto) => {
  return useQuery({
    // Vue Query가 파라미터 변경을 감지하도록 ref 원본을 키 배열에 넣습니다.
    queryKey: ['posts', 'list', params], 
    // 🚨 핵심: API 호출 시에는 unref()를 사용해 순수한 { page: 1, take: 10 } 데이터만 전송합니다.
    queryFn: () => postsApi.findAll(unref(params)),
    placeholderData: (previousData) => previousData,
  });
};

// 게시글 상세 조회
export const usePostQuery = (id: string) => {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => postsApi.findOne(id),
    enabled: !!id, // id가 있을 때만 요청
  });
};

// 게시글 작성
export const useCreatePostMutation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreatePostDto) => postsApi.create(data),
    onSuccess: () => {
      // 작성 성공 시 목록 캐시를 무효화하여 최신 데이터 리패치
      queryClient.invalidateQueries({ queryKey: postKeys.lists() });
    },
  });
};

// 게시글 수정
export const useUpdatePostMutation = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdatePostDto) => postsApi.update(id, data),
    onSuccess: () => {
      // 수정된 상세 데이터와 전체 목록 캐시 무효화
      queryClient.invalidateQueries({ queryKey: postKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: postKeys.lists() });
    },
  });
};

// 게시글 삭제
export const useDeletePostMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => postsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postKeys.lists() });
    },
  });
};