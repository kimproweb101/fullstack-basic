// app/composables/usePost.ts
export const usePost = () => {
  const { $api } = useNuxtApp()

  // 게시글 수정 (PATCH)
  const updatePost = async (id: string | number, payload: { title?: string; content?: string }) => {
    return await $api(`/posts/${id}`, {
      method: 'PATCH',
      body: payload
    })
  }

  // 게시글 삭제 (DELETE)
  const deletePost = async (id: string | number) => {
    return await $api(`/posts/${id}`, {
      method: 'DELETE'
    })
  }

  return {
    updatePost,
    deletePost
  }
}