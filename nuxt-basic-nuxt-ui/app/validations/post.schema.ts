// app/validations/post.schema.ts
import * as v from 'valibot'

export const postSchema = v.object({
  title: v.pipe(v.string(), v.nonEmpty('제목을 입력해주세요.')),
  content: v.pipe(v.string(), v.nonEmpty('내용을 입력해주세요.'))
})

export type PostSchema = v.InferOutput<typeof postSchema>
