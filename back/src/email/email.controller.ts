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
