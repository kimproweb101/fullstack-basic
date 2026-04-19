import { Entity, Column } from 'typeorm';
import { CoreEntity } from '../../common/entities/core.entity';
import { Role } from '../../common/enums/role.enum';

@Entity()
export class User extends CoreEntity {
  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ unique: true }) // 닉네임 중복 방지 제약 조건 추가
  nickname: string;

  @Column({ type: 'enum', enum: Role, default: Role.USER })
  role: Role;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  refreshToken: string | null;
}
