// src/validations/postValidation.js
import { isRequired } from './authValidation'

export const isValidTitle = (val) => {
  if (isRequired(val) !== true) return isRequired(val)
  return val.length <= 100 || '제목은 100자를 초과할 수 없습니다.'
}

export const isValidContent = (val) => {
  if (isRequired(val) !== true) return isRequired(val)
  return val.length >= 5 || '내용을 5자 이상 입력해주세요.'
}
