// app/validations/auth.schema.ts
import * as v from 'valibot'

export const loginSchema = v.object({
  email: v.pipe(v.string(), v.email('올바른 이메일 형식이 아닙니다.')),
  password: v.pipe(v.string(), v.minLength(6, '비밀번호는 6자 이상이어야 합니다.'))
})

export const registerSchema = v.object({
  email: v.pipe(v.string(), v.email('올바른 이메일 형식이 아닙니다.')),
  password: v.pipe(v.string(), v.minLength(8, '비밀번호는 8~20자 이내여야 합니다.'), v.maxLength(20)),
  nickname: v.pipe(v.string(), v.minLength(2, '닉네임은 2자 이상이어야 합니다.')),
  emailCode: v.pipe(v.string(), v.nonEmpty('인증 코드를 입력해주세요.'))
})

// ✨ 허술했던 부분 수정: 빈 문자열('') 허용 처리 ✨
export const updateProfileSchema = v.object({
  nickname: v.optional(
    v.union([
      v.literal(''),
      v.pipe(v.string(), v.minLength(2, '닉네임은 2자 이상이어야 합니다.'))
    ])
  ),
  password: v.optional(
    v.union([
      v.literal(''),
      v.pipe(v.string(), v.minLength(6, '비밀번호는 6자 이상이어야 합니다.'))
    ])
  ),
  emailCode: v.pipe(v.string(), v.nonEmpty('인증 코드를 입력해주세요.'))
})

export type LoginSchema = v.InferOutput<typeof loginSchema>
export type RegisterSchema = v.InferOutput<typeof registerSchema>
export type UpdateProfileSchema = v.InferOutput<typeof updateProfileSchema>
