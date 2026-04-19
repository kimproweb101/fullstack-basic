export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  nickname: string;
  emailCode: string;
}

export interface AuthResponse {
  accessToken: string;
  message?: string;
}
