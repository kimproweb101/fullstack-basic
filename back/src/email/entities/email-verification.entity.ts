// src/email/entities/email-verification.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity()
export class EmailVerification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ comment: '인증을 요청한 이메일' })
  email: string;

  @Column({ comment: '발급된 6자리 인증 코드' })
  code: string;

  @CreateDateColumn({ comment: '인증 요청 시간' })
  createdAt: Date;

  @Column({ default: false, comment: '인증 완료 여부' })
  isVerified: boolean;
}
