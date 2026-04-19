// src/email/email.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as nodemailer from 'nodemailer';
import { EmailVerification } from './entities/email-verification.entity';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(EmailVerification)
    private readonly emailVerificationRepository: Repository<EmailVerification>,
  ) {
    // Nodemailer SMTP 설정
    this.transporter = nodemailer.createTransport({
      service: 'gmail', // 구글 이메일 사용 가정
      auth: {
        user: this.configService.get<string>('EMAIL_USER'),
        pass: this.configService.get<string>('EMAIL_PASS'), // 앱 비밀번호 사용 필요
      },
    });
  }

  // 1. 인증번호 이메일 발송
  async sendVerificationCode(email: string): Promise<void> {
    // 6자리 난수 생성
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // DB에 인증 정보 저장 (기존 미인증 내역이 있다면 덮어쓰거나 새로 생성)
    const verification = this.emailVerificationRepository.create({
      email,
      code,
    });
    await this.emailVerificationRepository.save(verification);

    // 이메일 전송 옵션
    const mailOptions = {
      from: this.configService.get<string>('EMAIL_USER'),
      to: email,
      subject: '[서비스명] 이메일 인증 번호 안내',
      text: `요청하신 인증 번호는 [ ${code} ] 입니다. 3분 이내에 입력해주세요.`,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      throw new BadRequestException(
        '이메일 발송에 실패했습니다. 이메일 주소를 확인해주세요.',
      );
    }
  }

  // 2. 인증번호 3분 유효성 검사
  async verifyCode(email: string, code: string): Promise<boolean> {
    // 해당 이메일의 가장 최근 인증번호 조회
    const verification = await this.emailVerificationRepository.findOne({
      where: { email },
      order: { createdAt: 'DESC' },
    });

    if (!verification) {
      throw new BadRequestException('인증 요청 내역이 없습니다.');
    }

    if (verification.isVerified) {
      throw new BadRequestException('이미 인증이 완료된 이메일입니다.');
    }

    // 3분 유효기간 체크 로직
    const now = new Date();
    const createdAt = new Date(verification.createdAt);
    const diffInMinutes = (now.getTime() - createdAt.getTime()) / 1000 / 60;

    if (diffInMinutes > 3) {
      throw new BadRequestException(
        '인증 번호 유효시간(3분)이 초과되었습니다. 다시 요청해주세요.',
      );
    }

    if (verification.code !== code) {
      throw new BadRequestException('인증 번호가 일치하지 않습니다.');
    }

    // 인증 완료 처리
    verification.isVerified = true;
    await this.emailVerificationRepository.save(verification);

    return true;
  }
}
