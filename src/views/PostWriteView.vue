<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
// --- ▼▼▼ 수정된 부분: usePostsStore import 제거 ▼▼▼ ---
// import { usePostsStore } from '@/stores/posts'

const router = useRouter()
const route = useRoute()
// const postStore = usePostsStore() // postStore 사용 제거

const content = ref('')
const imageFile = ref<File | null>(null)
const previewUrl = ref<string | null>(null)
const MAX_LEN = 500

// 옷장 픽커에서 돌아온 경우: ?imageUrl=...
watch(
  () => route.query.imageUrl,
  (url) => {
    if (typeof url === 'string' && url.length) {
      previewUrl.value = decodeURIComponent(url)
      imageFile.value = null // 파일 업로드와 중복 방지
    }
  },
  { immediate: true },
)

function onFileChange(e: Event) {
  const t = e.target as HTMLInputElement
  const f = t.files?.[0]
  if (!f) {
    imageFile.value = null
    previewUrl.value = null
    return
  }
  imageFile.value = f
  previewUrl.value = URL.createObjectURL(f) // ✅ FileReader 대신 blob URL 사용
}

// --- ▼▼▼ 수정된 부분: submit 함수 로직 변경 ▼▼▼ ---
function submit() {
  // 1. 내용이나 이미지가 있는지 확인
  if (!content.value.trim() && !previewUrl.value) return

  // 2. sessionStorage에서 기존 게시물 목록을 불러옴
  const storedPosts = sessionStorage.getItem('posts')
  const posts = storedPosts ? JSON.parse(storedPosts) : []

  // 3. 새 게시물 객체를 생성 (목록 페이지의 Post 타입과 형식을 맞춰야 함)
  const newPost = {
    id: `post-${Date.now()}`, // 고유 ID 생성
    author: '나', // 현재 사용자 정보
    avatar: '/my-avatar-user.png', // 현재 사용자 프로필 이미지
    createdAt: Date.now(),
    content: content.value.trim(),
    image: previewUrl.value || undefined,
    likes: 0,
    commentCount: 0,
    liked: false,
  }

  // 4. 게시물 배열의 맨 앞에 새 게시물을 추가
  posts.unshift(newPost)

  // 5. 변경된 전체 게시물 배열을 다시 sessionStorage에 저장
  sessionStorage.setItem('posts', JSON.stringify(posts))

  // 6. 목록 페이지로 이동
  router.replace('/community')
}
// --- ▲▲▲ 여기까지 ---

function cancel() {
  router.back()
}

// 옷장 선택 페이지로 이동하는 함수
function openWardrobePicker() {
  router.push('/community/pick-image')
}
</script>

<template>
  <main class="write">
    <header class="bar">
      <button class="text-btn" @click="cancel">취소</button>
      <h1>새 글</h1>
      <button
        class="text-btn primary"
        :disabled="!content.trim() && !imageFile && !previewUrl"
        @click="submit"
      >
        등록
      </button>
    </header>

    <section class="form">
      <textarea
        v-model="content"
        :maxlength="MAX_LEN"
        class="content"
        placeholder="오늘의 코디/질문을 공유해보세요!"
        rows="6"
      />
      <div class="count">{{ content.length }} / {{ MAX_LEN }}</div>

      <div class="uploader">
        <label class="upload-box">
          <input type="file" accept="image/*" @change="onFileChange" hidden />
          <span>📷 사진 추가</span>
        </label>
        <label class="upload-box">
          <input type="file" accept="image/*" capture="environment" @change="onFileChange" hidden />
          <span>📷 카메라로 촬영</span>
        </label>

        <img v-if="previewUrl" :src="previewUrl" class="preview" />
      </div>
    </section>
  </main>
</template>

<style scoped>
/* 스타일은 기존과 동일합니다. */
.write {
  max-width: 600px;
  margin: 0 auto;
}
.bar {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #fff;
  border-bottom: 1px solid #eee;
}
.text-btn {
  background: none;
  border: none;
  font-size: 15px;
  color: #666;
}
.text-btn.primary {
  color: #007aff;
  font-weight: 700;
}
.text-btn:disabled {
  opacity: 0.4;
  pointer-events: none;
}
.form {
  padding: 16px;
}
.content {
  width: 100%;
  border: 1px solid #e5e5e5;
  border-radius: 10px;
  padding: 12px;
  font-size: 14px;
  resize: vertical;
  background: #fff;
}
.count {
  text-align: right;
  font-size: 12px;
  color: #888;
  margin-top: 6px;
}
.uploader {
  margin-top: 12px;
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}
.upload-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 14px;
  border: 1px dashed #cfcfcf;
  border-radius: 10px;
  cursor: pointer;
  color: #444;
  background: #fafafa;
}
.pick-wardrobe {
  border: 1px solid #e5e5e5;
  border-radius: 10px;
  padding: 10px 14px;
  background: #fff;
  cursor: pointer;
  font-size: 14px;
}
.preview {
  display: block;
  width: 100%;
  max-height: 360px;
  object-fit: cover;
  border-radius: 10px;
  margin-top: 10px;
}
</style>
