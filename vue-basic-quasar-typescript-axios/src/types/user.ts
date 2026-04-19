import type { BaseEntity } from './common';

export enum Role {
  USER = 'User',
  ADMIN = 'Admin',
}

export interface User extends BaseEntity {
  email: string;
  nickname: string;
  role: Role;
}

export interface UpdateUserPayload {
  nickname?: string;
  password?: string;
  emailCode: string;
}
