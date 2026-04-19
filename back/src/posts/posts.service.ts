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
      const {
        password: _password,
        refreshToken,
        ...cleanAuthor
      } = savedPost.author;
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
