// src/posts/entities/post.entity.ts
import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { CoreEntity } from '../../common/entities/core.entity';
import { User } from '../../users/entities/user.entity';

@Entity()
export class Post extends CoreEntity {
  @Column()
  title: string;

  @Column({ type: 'text' })
  content: string;

  // 작성자 정보. 게시글 조회 시 작성자 정보(비밀번호 제외)를 함께 가져오기 위해 연결합니다.
  @ManyToOne(() => User, { eager: true, nullable: false })
  @JoinColumn()
  author: User;
}
