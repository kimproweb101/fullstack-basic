// src/validations/userValidation.js
import { isRequired } from './authValidation'

export const isValidNickname = (val) => {
  if (isRequired(val) !== true) return isRequired(val)
  return (val.length >= 2 && val.length <= 20) || '닉네임은 2~20자 사이여야 합니다.'
}
