// src/composables/usePosts.js
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { postApi } from 'src/api/postApi'

export function usePosts() {
  const $q = useQuasar()
  const router = useRouter()
  const loading = ref(false)
  const posts = ref([])
  const post = ref(null)

  // 페이징 메타 데이터
  const pagination = ref({ page: 1, rowsPerPage: 10, rowsNumber: 0 })

  const fetchPosts = async (pageOptions = {}) => {
    loading.value = true
    try {
      const { data } = await postApi.findAll(pageOptions)
      posts.value = data.data // PageDto의 data 배열
      pagination.value.page = data.meta.page
      pagination.value.rowsNumber = data.meta.itemCount
    } catch (error) {
      console.error(error)
      $q.notify({ type: 'negative', message: '게시글 목록을 불러오지 못했습니다.' })
    } finally {
      loading.value = false
    }
  }

  const fetchPost = async (id) => {
    loading.value = true
    try {
      const { data } = await postApi.findOne(id)
      post.value = data
    } catch (error) {
      console.error(error)
      $q.notify({ type: 'negative', message: '게시글을 불러오지 못했습니다.' })
      router.push('/posts')
    } finally {
      loading.value = false
    }
  }

  const createPost = async (createDto) => {
    loading.value = true
    try {
      const { data } = await postApi.create(createDto)
      $q.notify({ type: 'positive', message: '게시글이 작성되었습니다.' })
      router.push(`/posts/${data.id}`)
    } catch (error) {
      console.error(error)
      $q.notify({ type: 'negative', message: '게시글 작성 실패' })
    } finally {
      loading.value = false
    }
  }

  const updatePost = async (id, updateDto) => {
    loading.value = true
    try {
      await postApi.update(id, updateDto)
      $q.notify({ type: 'positive', message: '게시글이 수정되었습니다.' })
      router.push(`/posts/${id}`)
    } catch (error) {
      console.error(error)
      $q.notify({ type: 'negative', message: '게시글 수정 실패' })
    } finally {
      loading.value = false
    }
  }

  const deletePost = async (id) => {
    try {
      await postApi.remove(id)
      $q.notify({ type: 'positive', message: '게시글이 삭제되었습니다.' })
      router.push('/posts')
    } catch (error) {
      console.error(error)
      $q.notify({ type: 'negative', message: '게시글 삭제 실패' })
    }
  }

  return {
    loading,
    posts,
    post,
    pagination,
    fetchPosts,
    fetchPost,
    createPost,
    updatePost,
    deletePost,
  }
}
