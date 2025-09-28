import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Comment {
  id: string
  author: string
  text: string
  likes: number
  liked?: boolean
  createdAt: number
}

export const useCommentsStore = defineStore('comments', () => {
  const commentsByPost = ref<Record<string, Comment[]>>({
    p1: [
      {
        id: 'c1',
        author: '민지',
        text: '가을 니트 색감이 너무 따뜻해 보여요 🍁',
        likes: 3,
        createdAt: Date.now() - 60 * 60 * 1000, // 1시간 전
      },
      {
        id: 'c2',
        author: '준호',
        text: '데님이랑 조합이 진짜 찰떡이네요 😎',
        likes: 2,
        createdAt: Date.now() - 40 * 60 * 1000, // 40분 전
      },
      {
        id: 'c3',
        author: '라라',
        text: '완전 가을 감성 코디네요 🍂🍂',
        likes: 1,
        createdAt: Date.now() - 20 * 60 * 1000, // 20분 전
      },
      {
        id: 'c4',
        author: '현우',
        text: '니트 어디 제품인지 궁금해요!',
        likes: 0,
        createdAt: Date.now() - 10 * 60 * 1000, // 10분 전
      },
      {
        id: 'c5',
        author: '소연',
        text: '따뜻하면서도 캐주얼해서 데이트룩으로 딱이네요 ❤️',
        likes: 0,
        createdAt: Date.now() - 5 * 60 * 1000, // 5분 전
      },
    ],
    p2: [
      {
        id: 'c1',
        author: '토니',
        text: '깔끔해서 어디에나 잘 어울릴 것 같아요 👍',
        likes: 3,
        createdAt: Date.now() - 2 * 60 * 60 * 1000, // 2시간 전
      },
      {
        id: 'c2',
        author: '민지',
        text: '컬러가 베이직해서 진짜 데일리템으로 딱이네요 👟',
        likes: 2,
        createdAt: Date.now() - 90 * 60 * 1000, // 1시간 30분 전
      },
      {
        id: 'c3',
        author: '라라',
        text: '청바지랑 매치하면 완전 힙해질 듯 😍',
        likes: 1,
        createdAt: Date.now() - 60 * 60 * 1000, // 1시간 전
      },
      {
        id: 'c4',
        author: '현우',
        text: '편해 보이는데 장시간 걸어도 괜찮나요?',
        likes: 0,
        createdAt: Date.now() - 30 * 60 * 1000, // 30분 전
      },
      {
        id: 'c5',
        author: '소연',
        text: '화이트 스니커즈는 사계절 내내 필수템이죠 ✨',
        likes: 0,
        createdAt: Date.now() - 10 * 60 * 1000, // 10분 전
      },
    ],
  })

  function addComment(postId: string, text: string) {
    const list = commentsByPost.value[postId] || (commentsByPost.value[postId] = [])
    list.unshift({
      id: 'c' + Math.random().toString(36).slice(2, 9),
      author: '나',
      text,
      likes: 0,
      createdAt: Date.now(),
    })
  }

  function toggleCommentLike(postId: string, commentId: string) {
    const list = commentsByPost.value[postId]
    if (!list) return
    const c = list.find((x) => x.id === commentId)
    if (!c) return
    c.liked = !c.liked
    c.likes += c.liked ? 1 : -1
  }

  return { commentsByPost, addComment, toggleCommentLike }
})
