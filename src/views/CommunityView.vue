<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ref, onMounted, type Ref } from 'vue'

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
  liked: boolean
}
interface Comment {
  id: string
  author: string
  createdAt: number
  text: string
  likes: number
  liked: boolean
}

// sessionStorage에서 데이터를 불러와 담을 반응형 변수를 선언합니다.
const posts: Ref<Post[]> = ref([])
const commentsByPost: Ref<Record<string, Comment[]>> = ref({})

// 컴포넌트가 화면에 렌더링될 때 sessionStorage에서 데이터를 로드합니다.
onMounted(() => {
  const storedPosts = sessionStorage.getItem('posts')
  const storedComments = sessionStorage.getItem('commentsByPost')

  if (storedPosts && storedComments) {
    // sessionStorage에 저장된 데이터가 있으면 그걸 파싱해서 사용합니다.
    posts.value = JSON.parse(storedPosts)
    commentsByPost.value = JSON.parse(storedComments)
  } else {
    // 저장된 데이터가 없으면 (앱 최초 실행 시) 기본 데이터를 생성합니다.
    const initialPosts: Post[] = [
      {
        id: 'post-1',
        author: '민지',
        avatar: '/my-avatar1.jpg',
        image: '/my-avatar1.jpg',
        createdAt: Date.now() - 3600000,
        content: '오늘은 가을 니트 + 데님🍂',
        likes: 2,
        commentCount: 2,
        liked: false,
      },
      {
        id: 'post-2',
        author: '혁수',
        avatar: '/my-avatar2.jpg',
        image: '/my-avatar2.jpg',
        createdAt: Date.now() - 1800000,
        content: '데일리 스니커즈 어떤가요? 👟',
        likes: 3,
        commentCount: 1,
        liked: false,
      },
    ]
    const initialComments: Record<string, Comment[]> = {
      'post-1': [
        {
          id: 'c1',
          author: '지훈',
          createdAt: Date.now() - 1800000,
          text: '니트 색감 너무 예뻐요 👌',
          likes: 1,
          liked: false,
        },
        {
          id: 'c2',
          author: '수진',
          createdAt: Date.now() - 600000,
          text: '어디서 사셨어요? 정보 좀요!',
          likes: 0,
          liked: false,
        },
      ],
      'post-2': [
        {
          id: 'c3',
          author: '민호',
          createdAt: Date.now() - 300000,
          text: '깔끔해서 어디에나 어울릴 듯!',
          likes: 2,
          liked: true,
        },
      ],
    }

    // 생성한 기본 데이터를 반응형 변수에 할당합니다.
    posts.value = initialPosts
    commentsByPost.value = initialComments

    // 이 기본 데이터를 다음부터 사용하기 위해 sessionStorage에 저장합니다.
    sessionStorage.setItem('posts', JSON.stringify(initialPosts))
    sessionStorage.setItem('commentsByPost', JSON.stringify(initialComments))
  }
})
// --- ▲▲▲ 여기까지 ---

const router = useRouter()
const PUBLIC_BASE = import.meta.env.BASE_URL || '/'
function togglePostLike(postId: string) {
  const post = posts.value.find((p) => p.id === postId)
  if (post) {
    // liked 상태를 반전시킵니다 (true -> false, false -> true)
    post.liked = !post.liked
    // liked 상태에 따라 likes 수를 1 더하거나 뺍니다.
    post.likes += post.liked ? 1 : -1
  }
}

function goToDetail(postId: string) {
  router.push(`/community/${postId}`)
}

function goWrite() {
  router.push('/community/write')
}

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

function resolveSrc(path?: string) {
  if (!path) return ''
  if (/^https?:\/\//.test(path) || /^data:/.test(path)) return path
  if (path.startsWith('/')) return path
  const clean = path.replace(/^\//, '')
  const base = PUBLIC_BASE.replace(/\/$/, '')
  return `${base}/${clean}`
}

function tryNextFallback(img: HTMLImageElement | null, candidates: string[]) {
  if (!img) return
  const idx = Number(img.dataset._fallbackIndex || '0')
  if (idx >= candidates.length) {
    img.onerror = null
    return
  }
  const next = candidates[idx]
  img.dataset._fallbackIndex = String(idx + 1)
  img.src = next
}

function onAvatarError(e: Event) {
  const img = e.target as HTMLImageElement
  if (!img) return
  const cleanName =
    (img.getAttribute('data-src') || '').replace(/^\//, '') ||
    img.src.split('/').pop() ||
    'avatar-fallback.png'
  const candidates = [
    `${PUBLIC_BASE}${cleanName.startsWith('/') ? '' : '/'}${cleanName}`,
    `/${cleanName}`,
    `${cleanName}`,
    `${PUBLIC_BASE}avatar-fallback.png`,
    '/avatar-fallback.png',
    'avatar-fallback.png',
  ].filter(Boolean)
  tryNextFallback(img, candidates)
}

function onPostImageError(e: Event) {
  const img = e.target as HTMLImageElement
  if (!img) return
  const cleanName =
    (img.getAttribute('data-src') || '').replace(/^\//, '') ||
    img.src.split('/').pop() ||
    'image-fallback.png'
  const candidates = [
    `${PUBLIC_BASE}${cleanName.startsWith('/') ? '' : '/'}${cleanName}`,
    `/${cleanName}`,
    `${cleanName}`,
    `${PUBLIC_BASE}image-fallback.png`,
    '/image-fallback.png',
    'image-fallback.png',
  ].filter(Boolean)
  tryNextFallback(img, candidates)
}
</script>

<template>
  <main class="community">
    <h1 class="title">💬 커뮤니티</h1>

    <div class="post-list">
      <div v-for="post in posts" :key="post.id" class="post-card">
        <div class="post-header">
          <img
            :src="resolveSrc(post.avatar)"
            :data-src="post.avatar"
            alt="avatar"
            class="avatar"
            @error="onAvatarError"
          />
          <div class="author-info">
            <p class="author">{{ post.author }}</p>
            <span class="time">{{ timeAgo(post.createdAt) }}</span>
          </div>
        </div>

        <p class="content">{{ post.content }}</p>

        <img
          v-if="post.image"
          :src="resolveSrc(post.image)"
          :data-src="post.image"
          class="post-image"
          alt="post image"
          @error="onPostImageError"
        />

        <div class="post-actions">
          <button
            class="action like-button"
            :class="{ active: post.liked }"
            @click="togglePostLike(post.id)"
          >
            ❤️ {{ post.likes }}
          </button>
          <button class="action">💬 {{ post.commentCount }}</button>
          <button class="action" @click="goToDetail(post.id)">👁️ 자세히 보기</button>
        </div>
      </div>
    </div>

    <button class="fab" @click="goWrite" aria-label="게시글 작성">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    </button>
  </main>
</template>

<style scoped>
/* 스타일은 변경할 필요가 없습니다. */
.community {
  padding: 16px;
  max-width: 600px;
  margin: 0 auto;
}
.title {
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 16px;
}

.post-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.post-card {
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}
.post-header {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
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
  color: #666;
}

.content {
  margin: 8px 0;
  white-space: pre-wrap;
}
.post-image {
  width: 100%;
  border-radius: 8px;
  margin: 8px 0;
  display: block;
  object-fit: cover;
}

.post-actions {
  display: flex;
  gap: 12px;
  margin-top: 6px;
}
.post-actions .action {
  border: none;
  background: none;
  font-size: 14px;
  cursor: pointer;
  color: #555;
}
.post-actions .action.active {
  color: #e02655;
}

.comments {
  margin-top: 8px;
  border-top: 1px solid #f0f0f0;
  padding-top: 8px;
  display: grid;
  gap: 10px;
}

.comment-form {
  display: grid;
  grid-template-columns: 1fr max-content;
  column-gap: 10px;
  row-gap: 8px;
  align-items: start;
}

.comment-input {
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 14px;
  resize: vertical;
  min-height: 40px;
  background: #fff;
}

.comment-submit {
  min-width: 72px;
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 14px;
  cursor: pointer;
  background: #007aff;
  color: #fff;
  white-space: nowrap;
}

.comment-submit:disabled {
  opacity: 0.5;
  cursor: default;
}

.comment {
  background: #fafafa;
  border-radius: 8px;
  padding: 8px 10px;
}
.comment-meta {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}
.comment-author {
  font-weight: 600;
  color: #333;
}
.comment-text {
  margin: 0 0 6px;
  font-size: 14px;
  color: #222;
}
.comment-like {
  border: none;
  background: none;
  font-size: 13px;
  cursor: pointer;
  color: #666;
}
.comment-like.active {
  color: #e02655;
}

.show-all {
  align-self: start;
  border: none;
  background: none;
  color: #007aff;
  font-size: 13px;
  cursor: pointer;
  padding: 4px 0;
}
.post-actions .action {
  border: none;
  background: none;
  font-size: 14px;
  cursor: pointer;
  color: #555; /* 기본 색상 */
  transition:
    color 0.2s,
    transform 0.2s; /* 부드러운 전환 효과 */
}

/* '좋아요'가 활성화되었을 때의 스타일 */
.post-actions .action.active {
  color: #e02655; /* 하이라이트 색상 (빨간색 계열) */
  transform: scale(1.1); /* 아이콘이 살짝 커지는 효과 */
}
.fab {
  position: fixed;
  bottom: calc(130px + env(safe-area-inset-bottom, 0px));
  right: 20px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: none;
  background: #007aff;
  color: #fff;
  font-size: 28px;
  cursor: pointer;
  display: grid;
  place-items: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}
.fab svg {
  width: 24px;
  height: 24px;
}

@media (max-width: 360px) {
  .comment-form {
    grid-template-columns: 1fr;
  }
  .comment-submit {
    justify-self: end;
    margin-top: 6px;
  }
}
</style>
