 - 아래 backend api 를 기준으로 production 수준으로 vue quasar 을 설계
 - 코드는 작성하지말고 디렉토리 및 파일 구조 작성
 - component 는 멀티워드로 작성
 - axios 공통화
 - quasar2 는 typescript 사용하지 않고 javascript 로 설치함
 - composable 사용
 - 유효성 검사는 별도 폴더로 분리


```ts [www/fullstack-basic/back/src/auth/auth.controller.ts]
// src/auth/auth.controller.ts
import { Controller, Post, Body, UseGuards, Req, Res } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Public } from '../common/decorators/public.decorator';
import { AuthGuard } from '@nestjs/passport';
import type { Response, Request } from 'express';

@ApiTags('Auth (인증)')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({
    summary: '회원가입',
    description: '이메일 인증 완료 후 3분 이내에 가입을 요청합니다.',
  })
  @ApiResponse({ status: 201, description: '회원가입 성공' })
  @ApiResponse({
    status: 400,
    description: '유효성 검사 실패 또는 인증번호 만료/불일치',
  })
  @ApiResponse({ status: 409, description: '이미 존재하는 이메일' })
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('login')
  @ApiOperation({
    summary: '로그인',
    description: '이메일과 비밀번호로 로그인하여 토큰을 발급받습니다.',
  })
  @ApiResponse({
    status: 201,
    description:
      '로그인 성공 (AccessToken은 Body, RefreshToken은 Cookie로 반환)',
  })
  @ApiResponse({ status: 401, description: '이메일 또는 비밀번호 불일치' })
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response, // 쿠키 설정을 위해 Res 객체 주입
  ) {
    const tokens = await this.authService.login(loginDto);

    // Refresh Token을 HttpOnly 쿠키에 저장
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // 상용(HTTPS) 환경에서만 true
      sameSite: 'strict', // CSRF 방어
      maxAge: 24 * 60 * 60 * 1000, // 24시간
    });

    // 프론트엔드에는 Access Token만 응답
    return { accessToken: tokens.accessToken };
  }

  // --- 로그아웃 API 추가 ---
  @Post('logout')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: '로그아웃',
    description:
      'DB의 리프레시 토큰을 무효화하고 클라이언트의 쿠키를 삭제합니다..',
  })
  @ApiResponse({ status: 201, description: '로그아웃 성공' }) // Post 기본 응답은 201
  async logout(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    // JwtStrategy를 통과한 req.user 객체에서 id를 추출합니다.
    const userId = req.user.id;

    // 1. DB에서 토큰 null 처리
    await this.authService.logout(userId);

    // 2. 브라우저의 HttpOnly 쿠키 삭제
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    return { message: '로그아웃 되었습니다.' };
  }

  @Public()
  @UseGuards(AuthGuard('jwt-refresh'))
  @Post('refresh')
  @ApiBearerAuth('access-token') // 스웨거용 (실제론 쿠키 사용)
  @ApiOperation({
    summary: 'Access Token 갱신',
    description: 'Refresh Token을 담아 새로운 토큰을 발급받습니다.',
  })
  @ApiResponse({ status: 201, description: '토큰 갱신 성공' })
  @ApiResponse({
    status: 401,
    description: '유효하지 않거나 만료된 Refresh Token',
  })
  refreshTokens(@Req() req: any) {
    const userId = req.user.sub;
    const refreshToken = req.user.refreshToken;
    return this.authService.refreshTokens(userId, refreshToken);
  }
}

```

```ts [www/fullstack-basic/back/src/email/email.controller.ts]
// src/email/email.controller.ts
import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { EmailService } from './email.service';
import { SendEmailDto } from './dto/send-email.dto';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Email (이메일 인증)') // 스웨거에서 그룹화될 이름
@Controller('email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Public() // 회원가입 전이므로 비회원 허용
  @Post('send-verification')
  @ApiOperation({
    summary: '이메일 인증번호 발송',
    description:
      '입력한 이메일로 6자리 인증번호를 보냅니다. 유효시간은 3분입니다.',
  })
  @ApiResponse({
    status: 201,
    description: '인증번호 발송 성공',
    schema: {
      example: {
        message: '인증번호가 이메일로 발송되었습니다. 3분 이내에 입력해주세요.',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '잘못된 이메일 형식이거나 발송 실패',
  })
  async sendVerification(@Body() sendEmailDto: SendEmailDto) {
    await this.emailService.sendVerificationCode(sendEmailDto.email);
    return {
      message: '인증번호가 이메일로 발송되었습니다. 3분 이내에 입력해주세요.',
    };
  }
}

```

```ts [www/fullstack-basic/back/src/posts/posts.controller.ts]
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

```ts [www/fullstack-basic/back/src/users/users.controller.ts]
// src/users/users.controller.ts
import {
  Controller,
  Get,
  Body,
  Patch,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from './entities/user.entity';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Users (유저 관리)')
@ApiBearerAuth('access-token')
@UseGuards(RolesGuard) // 이 컨트롤러 내에서 @Roles 를 사용하기 위해 Guard 적용
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(Role.ADMIN) // 관리자만 가능
  @ApiOperation({ summary: '모든 회원 리스트 조회 (관리자 전용)' })
  findAll() {
    return this.usersService.findAll();
  }

  @Get('me')
  @ApiOperation({ summary: '내 정보 보기' })
  findMe(@GetUser() user: User) {
    return this.usersService.findOne(user.id);
  }

  @Patch('me')
  @ApiOperation({
    summary: '내 정보 수정',
    description: '요청 시 이메일 인증 코드(emailCode) 필수',
  })
  updateMe(@GetUser() user: User, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(user.id, updateUserDto);
  }

  @Delete('me')
  @ApiOperation({ summary: '회원 탈퇴 (소프트 딜리트)' })
  removeMe(@GetUser() user: User) {
    return this.usersService.remove(user.id);
  }
}

```