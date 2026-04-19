import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm'; // Not 연산자 추가
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { EmailService } from '../email/email.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    private emailService: EmailService,
  ) {}

  async findAll() {
    return this.userRepository.find({
      select: ['id', 'email', 'nickname', 'role', 'createdAt'],
    });
  }

  async findOne(id: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('유저를 찾을 수 없습니다.');
    const { password, refreshToken, ...result } = user;
    return result;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('유저를 찾을 수 없습니다.');

    // 1. 이메일 인증 코드 검증
    await this.emailService.verifyCode(user.email, updateUserDto.emailCode);

    // 2. 닉네임 변경 시 중복 체크 (본인 제외)
    if (updateUserDto.nickname) {
      const existingNickname = await this.userRepository.findOne({
        where: {
          nickname: updateUserDto.nickname,
          id: Not(id), // 나 자신이 아닌 다른 유저들 중에서 검색
        },
      });
      if (existingNickname)
        throw new ConflictException('이미 사용 중인 닉네임입니다.');
    }

    // 3. 비밀번호 해싱
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    const { emailCode, ...updateData } = updateUserDto;
    await this.userRepository.update(id, updateData);

    return { message: '회원 정보가 성공적으로 수정되었습니다.' };
  }

  async remove(id: string) {
    await this.userRepository.softDelete(id);
    return { message: '회원 탈퇴가 완료되었습니다.' };
  }
}
