import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength, IsNotEmpty } from 'class-validator';
import { Transform } from 'class-transformer';

export class UpdateUserDto {
  @ApiPropertyOptional({ description: '변경할 닉네임' })
  @IsOptional()
  // 에러 해결: value의 타입을 명확하게 지정하여 unsafe return 방지
  @Transform(({ value }: { value: string | undefined }) =>
    value === '' ? undefined : value,
  )
  @IsString()
  nickname?: string;

  @ApiPropertyOptional({ description: '변경할 비밀번호' })
  @IsOptional()
  // 에러 해결: value의 타입을 명확하게 지정하여 unsafe return 방지
  @Transform(({ value }: { value: string | undefined }) =>
    value === '' ? undefined : value,
  )
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiProperty({ description: '정보 수정 전 본인 확인용 이메일 인증 코드' })
  @IsString()
  @IsNotEmpty()
  emailCode: string;
}
