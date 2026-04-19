// src/types/auth.types.ts
export interface RegisterDto {
  useremail: string
  userpassword?: string
  usernickname: string
  emailCode?: string
}

export interface LoginDto {
  useremail: string
  userpassword?: string
}

export interface AuthResponse {
  accessToken: string
}
