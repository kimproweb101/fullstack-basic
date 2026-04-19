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
