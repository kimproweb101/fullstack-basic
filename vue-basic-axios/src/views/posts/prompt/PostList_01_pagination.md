- 페이지 네이션 고도화 프로덕션 레벨의 기획 1안, 2안, 3안 작성하고 코드는 작성하지마

```vue [vue-basic-axios/src/views/posts/PostListView.vue]
<template>
  <div class="board-container">
    <div class="board-header">
      <h2>게시판</h2>
      <router-link
        v-if="authStore.isAuthenticated"
        to="/posts/create"
        class="btn-primary"
        style="width: auto; padding: 0.5rem 1rem"
        >글쓰기</router-link
      >
    </div>

    <table class="board-table">
      <thead>
        <tr>
          <th>번호</th>
          <th>제목</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="post in posts" :key="post.id">
          <td>{{ post.id }}</td>
          <td>
            <router-link :to="`/posts/${post.id}`">{{ post.title }}</router-link>
          </td>
        </tr>
        <tr v-if="posts.length === 0">
          <td colspan="2" style="text-align: center; padding: 2rem">게시글이 없습니다.</td>
        </tr>
      </tbody>
    </table>

    <div class="pagination">
      <button @click="changePage(page - 1)" :disabled="page <= 1">이전</button>
      <span>{{ page }}</span>
      <button @click="changePage(page + 1)" :disabled="posts.length < take">다음</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { postsApi } from '@/api/posts'
import { useAuthStore } from '@/stores/useAuthStore'

const authStore = useAuthStore()
const posts = ref<any[]>([])
const page = ref(1)
const take = ref(10)

const fetchPosts = async () => {
  try {
    const res = await postsApi.getPosts(page.value, take.value)
    posts.value = res.data.data || res.data // 백엔드 응답 구조에 맞게 조정 필요
  } catch (error) {
    console.error('목록 조회 실패:', error)
  }
}

const changePage = (newPage: number) => {
  page.value = newPage
  fetchPosts()
}

onMounted(fetchPosts)
</script>

<style scoped>
.board-container {
  max-width: 800px;
  margin: 0 auto;
}
.board-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}
.board-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 2rem;
}
.board-table th,
.board-table td {
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
  text-align: left;
}
.board-table th {
  background-color: #f9fafb;
  font-weight: 600;
}
.pagination {
  display: flex;
  justify-content: center;
  gap: 1rem;
  align-items: center;
}
.pagination button {
  padding: 0.5rem 1rem;
  border: 1px solid #d1d5db;
  background: white;
  cursor: pointer;
  border-radius: 4px;
}
.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
```

```json [응답]
{
  "data": [
    {
      "id": "dfe51f3b-3c7f-4036-8431-4e5a4deb7cfa",
      "createdAt": "2026-04-12T09:42:02.667Z",
      "updatedAt": "2026-04-12T09:42:02.667Z",
      "deletedAt": null,
      "version": 1,
      "title": "3231",
      "content": "<p>321</p>",
      "author": {
        "id": "9f28bc49-e397-422d-9c2d-830fb5666d41",
        "createdAt": "2026-04-11T12:37:15.640Z",
        "updatedAt": "2026-04-12T09:50:06.883Z",
        "deletedAt": null,
        "version": 18,
        "email": "kimcannonstudy7@gmail.com",
        "nickname": "kimcannonstudy7",
        "role": "User"
      }
    },
    {
      "id": "fd490fe5-8d97-46e0-9bbb-16124bc52ca1",
      "createdAt": "2026-04-12T09:41:56.095Z",
      "updatedAt": "2026-04-12T09:41:56.095Z",
      "deletedAt": null,
      "version": 1,
      "title": "321",
      "content": "<p>321</p>",
      "author": {
        "id": "9f28bc49-e397-422d-9c2d-830fb5666d41",
        "createdAt": "2026-04-11T12:37:15.640Z",
        "updatedAt": "2026-04-12T09:50:06.883Z",
        "deletedAt": null,
        "version": 18,
        "email": "kimcannonstudy7@gmail.com",
        "nickname": "kimcannonstudy7",
        "role": "User"
      }
    },
    {
      "id": "08397224-aa2d-460a-98b4-52987c7845ba",
      "createdAt": "2026-04-12T09:41:52.540Z",
      "updatedAt": "2026-04-12T09:41:52.540Z",
      "deletedAt": null,
      "version": 1,
      "title": "321",
      "content": "<p>321</p>",
      "author": {
        "id": "9f28bc49-e397-422d-9c2d-830fb5666d41",
        "createdAt": "2026-04-11T12:37:15.640Z",
        "updatedAt": "2026-04-12T09:50:06.883Z",
        "deletedAt": null,
        "version": 18,
        "email": "kimcannonstudy7@gmail.com",
        "nickname": "kimcannonstudy7",
        "role": "User"
      }
    },
    {
      "id": "491fd7c7-a97d-4b96-aed7-494d91ec0b0e",
      "createdAt": "2026-04-12T09:41:48.764Z",
      "updatedAt": "2026-04-12T09:41:48.764Z",
      "deletedAt": null,
      "version": 1,
      "title": "32",
      "content": "<p>321</p>",
      "author": {
        "id": "9f28bc49-e397-422d-9c2d-830fb5666d41",
        "createdAt": "2026-04-11T12:37:15.640Z",
        "updatedAt": "2026-04-12T09:50:06.883Z",
        "deletedAt": null,
        "version": 18,
        "email": "kimcannonstudy7@gmail.com",
        "nickname": "kimcannonstudy7",
        "role": "User"
      }
    },
    {
      "id": "a2df7202-ab7e-4f07-85a6-0bbf7e44e4ce",
      "createdAt": "2026-04-12T09:41:45.264Z",
      "updatedAt": "2026-04-12T09:41:45.264Z",
      "deletedAt": null,
      "version": 1,
      "title": "321",
      "content": "<p>32</p>",
      "author": {
        "id": "9f28bc49-e397-422d-9c2d-830fb5666d41",
        "createdAt": "2026-04-11T12:37:15.640Z",
        "updatedAt": "2026-04-12T09:50:06.883Z",
        "deletedAt": null,
        "version": 18,
        "email": "kimcannonstudy7@gmail.com",
        "nickname": "kimcannonstudy7",
        "role": "User"
      }
    },
    {
      "id": "6d02d03e-c1c0-4db9-aab5-a9e7f48d13e4",
      "createdAt": "2026-04-12T09:41:41.512Z",
      "updatedAt": "2026-04-12T09:41:41.512Z",
      "deletedAt": null,
      "version": 1,
      "title": "321",
      "content": "<p>321</p>",
      "author": {
        "id": "9f28bc49-e397-422d-9c2d-830fb5666d41",
        "createdAt": "2026-04-11T12:37:15.640Z",
        "updatedAt": "2026-04-12T09:50:06.883Z",
        "deletedAt": null,
        "version": 18,
        "email": "kimcannonstudy7@gmail.com",
        "nickname": "kimcannonstudy7",
        "role": "User"
      }
    },
    {
      "id": "f2af9ff0-c8d4-4865-8140-37060cdbf3c1",
      "createdAt": "2026-04-12T09:41:34.800Z",
      "updatedAt": "2026-04-12T09:41:34.800Z",
      "deletedAt": null,
      "version": 1,
      "title": "321",
      "content": "<p>321</p>",
      "author": {
        "id": "9f28bc49-e397-422d-9c2d-830fb5666d41",
        "createdAt": "2026-04-11T12:37:15.640Z",
        "updatedAt": "2026-04-12T09:50:06.883Z",
        "deletedAt": null,
        "version": 18,
        "email": "kimcannonstudy7@gmail.com",
        "nickname": "kimcannonstudy7",
        "role": "User"
      }
    },
    {
      "id": "50ff3b33-8fd7-4010-96dd-ff9ff5369279",
      "createdAt": "2026-04-12T09:41:30.544Z",
      "updatedAt": "2026-04-12T09:41:30.544Z",
      "deletedAt": null,
      "version": 1,
      "title": "321",
      "content": "<p>32</p>",
      "author": {
        "id": "9f28bc49-e397-422d-9c2d-830fb5666d41",
        "createdAt": "2026-04-11T12:37:15.640Z",
        "updatedAt": "2026-04-12T09:50:06.883Z",
        "deletedAt": null,
        "version": 18,
        "email": "kimcannonstudy7@gmail.com",
        "nickname": "kimcannonstudy7",
        "role": "User"
      }
    },
    {
      "id": "7f5071da-a5af-44fa-bde0-dfca1ce70ee1",
      "createdAt": "2026-04-12T09:40:53.238Z",
      "updatedAt": "2026-04-12T09:40:53.238Z",
      "deletedAt": null,
      "version": 1,
      "title": "22",
      "content": "<p>223</p>",
      "author": {
        "id": "9f28bc49-e397-422d-9c2d-830fb5666d41",
        "createdAt": "2026-04-11T12:37:15.640Z",
        "updatedAt": "2026-04-12T09:50:06.883Z",
        "deletedAt": null,
        "version": 18,
        "email": "kimcannonstudy7@gmail.com",
        "nickname": "kimcannonstudy7",
        "role": "User"
      }
    },
    {
      "id": "38e7f337-bcdb-427f-90ed-17559a6ca7d5",
      "createdAt": "2026-04-12T09:30:01.867Z",
      "updatedAt": "2026-04-12T09:30:01.867Z",
      "deletedAt": null,
      "version": 1,
      "title": "test",
      "content": "<p>test</p>",
      "author": {
        "id": "9f28bc49-e397-422d-9c2d-830fb5666d41",
        "createdAt": "2026-04-11T12:37:15.640Z",
        "updatedAt": "2026-04-12T09:50:06.883Z",
        "deletedAt": null,
        "version": 18,
        "email": "kimcannonstudy7@gmail.com",
        "nickname": "kimcannonstudy7",
        "role": "User"
      }
    }
  ],
  "meta": {
    "page": 1,
    "take": 10,
    "itemCount": 12,
    "pageCount": 2,
    "hasPreviousPage": false,
    "hasNextPage": true
  }
}
```
