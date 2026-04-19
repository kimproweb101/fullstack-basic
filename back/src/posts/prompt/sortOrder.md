order=DESC 가 가능하도록 코드 수정할 부분 안내

http://localhost:3000/posts?page=1&take=10&order=DESC

```ts [vue-basic-tanstack/src/queries/postQueries.ts]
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
```

```ts [back/src/posts/posts.service.ts]
// src/posts/posts.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './entities/post.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { User } from '../users/entities/user.entity';
import { Role } from '../common/enums/role.enum';
import { PageOptionsDto } from '../common/pagination/page-options.dto';
import { PageDto } from '../common/pagination/page.dto';
import { PageMetaDto } from '../common/pagination/page-meta.dto';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
  ) {}

  // 1. 게시글 작성
  async create(createPostDto: CreatePostDto, user: User) {
    const post = this.postRepository.create({
      ...createPostDto,
      author: user,
    });
    const savedPost = await this.postRepository.save(post);

    // 구조 분해 할당을 이용해 민감 정보 제외
    if (savedPost.author) {
      const { password, refreshToken, ...cleanAuthor } = savedPost.author;
      return { ...savedPost, author: cleanAuthor as User };
    }
    return savedPost;
  }

  // 2. 게시글 목록 조회 (공통 Pagination 적용)
  async findAll(pageOptionsDto: PageOptionsDto): Promise<PageDto<Post>> {
    const queryBuilder = this.postRepository.createQueryBuilder('post');

    queryBuilder
      .leftJoinAndSelect('post.author', 'author')
      .orderBy('post.createdAt', 'DESC')
      .skip(pageOptionsDto.skip)
      .take(pageOptionsDto.take);

    const itemCount = await queryBuilder.getCount();
    const { entities } = await queryBuilder.getRawAndEntities();

    // 구조 분해 할당을 이용해 모든 엔티티의 민감 정보 제외
    const cleanEntities = entities.map((entity) => {
      if (entity.author) {
        const { password, refreshToken, ...cleanAuthor } = entity.author;
        return { ...entity, author: cleanAuthor as User };
      }
      return entity;
    }) as Post[];

    const pageMetaDto = new PageMetaDto(pageOptionsDto, itemCount);
    return new PageDto(cleanEntities, pageMetaDto);
  }

  // 3. 게시글 상세 조회
  async findOne(id: string) {
    const post = await this.postRepository.findOne({
      where: { id },
      relations: ['author'], // 작성자 정보를 가져오기 위해 relations 추가
    });

    if (!post) {
      throw new NotFoundException('게시글을 찾을 수 없습니다.');
    }

    // 구조 분해 할당을 이용해 민감 정보 제외
    if (post.author) {
      const { password, refreshToken, ...cleanAuthor } = post.author;
      return { ...post, author: cleanAuthor as User } as Post;
    }
    return post;
  }

  // 4. 게시글 수정
  async update(id: string, updatePostDto: UpdatePostDto, user: User) {
    await this.checkOwnership(id, user); // 권한 체크
    await this.postRepository.update(id, updatePostDto);
    return this.findOne(id); // 수정된 결과 반환
  }

  // 5. 게시글 삭제 (Soft Delete)
  async remove(id: string, user: User) {
    await this.checkOwnership(id, user); // 권한 체크
    await this.postRepository.softDelete(id); // deletedAt 컬럼 업데이트
    return { message: '게시글이 삭제되었습니다.' };
  }

  // 공통 로직: 본인 또는 관리자인지 확인
  private async checkOwnership(postId: string, user: User) {
    const post = await this.findOne(postId); // 존재 여부도 함께 체크됨

    // 작성자가 아니면서 관리자도 아닌 경우
    if (post.author?.id !== user.id && user.role !== Role.ADMIN) {
      throw new ForbiddenException('해당 게시글에 대한 권한이 없습니다.');
    }
    return post;
  }
}

```

```ts [back/src/posts/posts.controller.ts]
// src/posts/posts.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PostsService } from './posts.service';
import { UpdatePostDto } from './dto/update-post.dto';
import { Public } from '../common/decorators/public.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';
import { PageOptionsDto } from '../common/pagination/page-options.dto';
import { PageDto } from '../common/pagination/page.dto';
import { Post as PostEntity } from './entities/post.entity';
import { CreatePostDto } from './dto/create-post.dto';

@ApiTags('Posts (게시판)')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: '게시글 작성',
    description: '로그인한 회원만 가능합니다.',
  })
  create(@Body() createPostDto: CreatePostDto, @GetUser() user: User) {
    return this.postsService.create(createPostDto, user);
  }

  @Public() // 비회원 접근 가능
  @Get()
  @ApiOperation({ summary: '게시글 목록 페이징 조회' })
  findAll(
    @Query() pageOptionsDto: PageOptionsDto,
  ): Promise<PageDto<PostEntity>> {
    return this.postsService.findAll(pageOptionsDto);
  }

  @Public() // 비회원 접근 가능
  @Get(':id')
  @ApiOperation({ summary: '게시글 상세 조회' })
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @Patch(':id')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: '게시글 수정',
    description: '작성자 본인 또는 관리자만 가능합니다.',
  })
  update(
    @Param('id') id: string,
    @Body() updatePostDto: UpdatePostDto,
    @GetUser() user: User,
  ) {
    return this.postsService.update(id, updatePostDto, user);
  }

  @Delete(':id')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: '게시글 삭제',
    description: '작성자 본인 또는 관리자만 가능 (소프트 딜리트 적용).',
  })
  remove(@Param('id') id: string, @GetUser() user: User) {
    return this.postsService.remove(id, user);
  }
}

```

