// src/utils/validation.ts

/**
 * 이메일 형식 검사
 */
export const isValidEmail = (email: string): boolean => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

/**
 * 비밀번호 유효성 검사 (영문, 숫자, 특수문자 포함 8자 이상 20자 이하)
 */
export const isValidPassword = (password: string): boolean => {
  const regex = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^&*]).{8,20}$/
  return regex.test(password)
}

/**
 * 닉네임 유효성 검사 (특수문자 제외 2~20자)
 */
export const isValidNickname = (nickname: string): boolean => {
  const regex = /^[가-힣a-zA-Z0-9]{2,20}$/
  return regex.test(nickname)
}
