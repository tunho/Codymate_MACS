<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 옷장에 있는 이미지 데이터 (예시)
const wardrobeImages = ref([
  { id: 1, imageUrl: '/101.jpeg' },
  { id: 2, imageUrl: '/102.jpeg' },
  { id: 3, imageUrl: '/201.jpeg' },
  { id: 4, imageUrl: '/202.jpeg' },
  { id: 5, imageUrl: '/301.jpeg' },
  { id: 6, imageUrl: '/401.jpeg' },
  { id: 7, imageUrl: '/501.jpeg' },
  { id: 8, imageUrl: '/601.jpeg' },
])

/**
 * 이미지를 선택하고 글쓰기 페이지로 돌아가는 함수
 * @param imageUrl 선택한 이미지의 URL
 */
function selectImage(imageUrl: string) {
  // 글쓰기 페이지로 이동하면서 URL 쿼리 파라미터에 이미지 주소를 담아 보냅니다.
  router.push(`/community/write?imageUrl=${encodeURIComponent(imageUrl)}`)
}
</script>

<template>
  <main class="picker">
    <header class="bar">
      <button class="back-btn" @click="router.back()">← 뒤로</button>
      <h1>옷장에서 사진 선택</h1>
      <div class="spacer"></div>
    </header>

    <div class="image-grid">
      <div
        v-for="item in wardrobeImages"
        :key="item.id"
        class="image-item"
        @click="selectImage(item.imageUrl)"
      >
        <img :src="item.imageUrl" alt="wardrobe item" />
      </div>
    </div>
  </main>
</template>

<style scoped>
.picker {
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
.bar h1 {
  font-size: 16px;
  font-weight: 600;
}
.back-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
}
.spacer {
  width: 24px; /* '뒤로' 버튼과 너비를 맞추기 위한 빈 공간 */
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr); /* 3열 그리드 */
  gap: 4px;
  padding: 4px;
}
.image-item {
  aspect-ratio: 1 / 1; /* 1:1 비율 (정사각형) */
  cursor: pointer;
  overflow: hidden;
  transition: transform 0.2s ease;
}
.image-item:hover {
  transform: scale(0.97);
}
.image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover; /* 이미지가 잘리더라도 컨테이너를 꽉 채움 */
}
</style>
