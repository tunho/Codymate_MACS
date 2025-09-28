import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Post {
  id: string
  author: string
  avatar?: string
  content: string
  image?: string
  createdAt: number // timestamp
  likes: number
  comments: number
}

export const usePostsStore = defineStore('posts', () => {
  const posts = ref<Post[]>([
    {
      id: 'p1',
      author: '코디메이트 유저',
      avatar: 'https://i.pravatar.cc/100?img=1',
      content: '오늘은 가을 니트 + 데님🍂',
      image: 'https://picsum.photos/400/250?random=1',
      createdAt: Date.now() - 2 * 60 * 60 * 1000,
      likes: 12,
      comments: 3,
    },
    {
      id: 'p2',
      author: '패션러버',
      avatar: 'https://i.pravatar.cc/100?img=2',
      content: '데일리 스니커즈 어떤가요? 👟',
      image: 'https://picsum.photos/400/250?random=2',
      createdAt: Date.now() - 5 * 60 * 60 * 1000,
      likes: 8,
      comments: 5,
    },
  ])

  function addPost(payload: { author: string; avatar?: string; content: string; image?: string }) {
    const id = 'p' + Math.random().toString(36).slice(2, 9)
    posts.value.unshift({
      id,
      createdAt: Date.now(),
      likes: 0,
      comments: 0,
      ...payload,
    })
  }

  return { posts, addPost }
})
