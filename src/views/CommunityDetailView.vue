<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { computed, ref, watch, nextTick, type Ref } from 'vue'

// --- ▼▼▼ 핵심 변경 사항 ▼▼▼ ---

// 데이터 타입을 정의합니다.
interface Post {
  id: string
  author: string
  avatar: string
  image: string
  createdAt: number
  content: string
  likes: number
  commentCount: number
}
interface Comment {
  id: string
  author: string
  createdAt: number
  text: string
  likes: number
  liked: boolean
}

// sessionStorage에서 데이터를 즉시 읽어와 반응형 변수를 초기화합니다.
const posts: Ref<Post[]> = ref(JSON.parse(sessionStorage.getItem('posts') || '[]'))
const commentsByPost: Ref<Record<string, Comment[]>> = ref(
  JSON.parse(sessionStorage.getItem('commentsByPost') || '{}'),
)

// `watch`를 사용해 데이터(posts, commentsByPost)에 변경이 생길 때마다
// 자동으로 sessionStorage에 최신 데이터를 저장합니다.
watch(
  [posts, commentsByPost],
  ([newPosts, newComments]) => {
    sessionStorage.setItem('posts', JSON.stringify(newPosts))
    sessionStorage.setItem('commentsByPost', JSON.stringify(newComments))
  },
  { deep: true }, // 객체 내부의 속성 변경까지 감지하기 위한 옵션
)
// --- ▲▲▲ 여기까지 ---

const route = useRoute()
const router = useRouter()
const postId = route.params.id as string

// sessionStorage에서 로드한 데이터를 기반으로 현재 게시물과 댓글을 계산합니다.
const post = computed(() => posts.value.find((p) => p.id === postId))
const comments = computed(() => commentsByPost.value[postId] || [])

const newComment = ref('')
const inputRef = ref<HTMLTextAreaElement | null>(null)

/**
 * 댓글 등록 로직: 반응형 데이터를 수정하면 watch가 자동으로 sessionStorage에 저장합니다.
 */
function submitComment() {
  const text = newComment.value.trim()
  if (!text || !post.value) return // post.value가 존재하는지 확인

  const newCommentData: Comment = {
    id: `c${Date.now()}`,
    author: '현재사용자',
    createdAt: Date.now(),
    text,
    likes: 0,
    liked: false,
  }

  if (!commentsByPost.value[postId]) {
    commentsByPost.value[postId] = []
  }
  commentsByPost.value[postId].push(newCommentData)

  // 중요: 목록 페이지와의 연동을 위해 게시물의 댓글 수도 업데이트합니다.
  post.value.commentCount += 1

  newComment.value = ''
  nextTick(() => inputRef.value?.focus())
}

/**
 * 댓글 좋아요 로직: 반응형 데이터를 수정하면 watch가 자동으로 sessionStorage에 저장합니다.
 */
function toggleCommentLike(commentId: string) {
  const comment = commentsByPost.value[postId]?.find((c) => c.id === commentId)
  if (comment) {
    comment.liked = !comment.liked
    comment.likes += comment.liked ? 1 : -1
  }
}

/**
 * 타임스탬프를 "방금 전", "...분 전" 등으로 변환합니다.
 */
function timeAgo(ts: number) {
  const diff = Date.now() - ts
  const m = Math.floor(diff / 60000)
  if (m < 1) return '방금 전'
  if (m < 60) return `${m}분 전`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}시간 전`
  const d = Math.floor(h / 24)
  return `${d}일 전`
}
</script>

<template>
  <main class="detail" v-if="post">
    <header class="bar">
      <button class="back" @click="router.back()">←</button>
      <h1>게시글 상세</h1>
    </header>

    <section class="post">
      <div class="post-header">
        <img :src="post.avatar || 'https://i.pravatar.cc/100?img=5'" class="avatar" />
        <div class="author-info">
          <p class="author">{{ post.author }}</p>
          <span class="time">{{ timeAgo(post.createdAt) }}</span>
        </div>
      </div>
      <p class="content">{{ post.content }}</p>
      <img v-if="post.image" :src="post.image" class="post-image" />
    </section>

    <section class="comments">
      <h2>댓글 {{ comments.length }}개</h2>
      <div class="comment-form">
        <textarea
          ref="inputRef"
          v-model="newComment"
          placeholder="댓글을 입력하세요"
          rows="2"
          class="comment-input"
          @keydown.enter.exact.prevent="submitComment"
        />
        <button class="comment-submit" :disabled="!newComment.trim()" @click="submitComment">
          등록
        </button>
      </div>
      <div v-if="comments.length > 0">
        <div v-for="c in comments" :key="c.id" class="comment">
          <div class="comment-meta">
            <span class="author">{{ c.author }}</span>
            <span class="time">{{ timeAgo(c.createdAt) }}</span>
          </div>
          <p class="text">{{ c.text }}</p>
          <button class="like" :class="{ active: c.liked }" @click="toggleCommentLike(c.id)">
            ❤️ {{ c.likes }}
          </button>
        </div>
      </div>
      <p v-else style="text-align: center; color: #888; padding: 20px 0">첫 댓글을 작성해보세요!</p>
    </section>
  </main>
  <div v-else class="loading">게시글을 불러오는 중이거나 찾을 수 없습니다.</div>
</template>

<style scoped>
/* 스타일은 변경할 필요가 없습니다. */
.detail {
  max-width: 600px;
  margin: 0 auto;
  padding-bottom: 80px;
}
.bar {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-bottom: 1px solid #eee;
  background: #fff;
  z-index: 10;
}
.bar h1 {
  font-size: 18px;
  font-weight: bold;
}
.back {
  border: none;
  background: none;
  font-size: 20px;
  cursor: pointer;
}
.post {
  padding: 16px;
  background: #fff;
  border-bottom: 8px solid #f5f5f5;
}
.post-header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 8px;
  object-fit: cover;
}
.author-info {
  display: flex;
  flex-direction: column;
}
.author {
  font-weight: bold;
}
.time {
  font-size: 12px;
  color: #888;
}
.content {
  margin: 10px 0;
  white-space: pre-wrap;
}
.post-image {
  width: 100%;
  border-radius: 8px;
  margin-top: 10px;
}
.comments {
  padding: 16px;
}
.comments h2 {
  margin-bottom: 12px;
  font-size: 16px;
  font-weight: 600;
}
.comment-form {
  display: grid;
  grid-template-columns: 1fr max-content;
  gap: 8px;
  margin-bottom: 16px;
}
.comment-input {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 8px;
  font-size: 14px;
  resize: vertical;
}
.comment-submit {
  background: #007aff;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  cursor: pointer;
}
.comment-submit:disabled {
  opacity: 0.5;
  cursor: default;
}
.comment {
  background: #fafafa;
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 10px;
}
.comment-meta {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}
.comment .author {
  font-weight: 600;
  color: #333;
}
.text {
  font-size: 14px;
  margin: 4px 0;
}
.like {
  border: none;
  background: none;
  font-size: 13px;
  cursor: pointer;
  color: #666;
}
.like.active {
  color: #e02655;
}
.loading {
  text-align: center;
  padding: 40px;
  color: #555;
}
</style>
