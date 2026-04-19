import {
  IsEmail,
  IsString,
  IsNotEmpty,
  Length,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'test@example.com' })
  @IsEmail({}, { message: '올바른 이메일 형식이 아닙니다.' })
  email: string;

  @ApiProperty({ example: 'password123!' })
  @IsString()
  @Length(8, 20, { message: '비밀번호는 8~20자 이내여야 합니다.' })
  password: string;

  @ApiProperty({ example: '코뎁트' })
  @IsString()
  @Length(2, 20, { message: '닉네임은 2~10자 이내여야 합니다.' })
  @Matches(/^[a-zA-Z0-9가-힣]*$/, {
    message: '닉네임에 특수문자는 사용할 수 없습니다.',
  })
  nickname: string;

  @ApiProperty({ example: '123456' })
  @IsNotEmpty({ message: '인증 코드는 필수입니다.' })
  emailCode: string;
}
