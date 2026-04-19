// src/types/user.types.ts
export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export interface UserEntity {
  id: string
  useremail: string // 🚨 수정: email -> useremail
  usernickname: string // 🚨 수정: 백엔드 entity에 맞춤
  role: Role
  createdAt: string
  updatedAt: string
}

export interface UpdateUserDto {
  usernickname?: string // 🚨 수정: 백엔드 필드명과 일치시킴
  userpassword?: string // 🚨 수정: 백엔드 필드명과 일치시킴
  emailCode?: string
}
