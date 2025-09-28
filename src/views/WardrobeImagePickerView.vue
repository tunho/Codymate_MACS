<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useClothesStore, type ClothItem } from '@/stores/clothes'

const STORAGE_KEY = 'wardrobe:clothes' // 이전 옷장 화면에서 사용한 키와 동일해야 합니다.

type PickItem = {
  id: string | number
  imageUrl: string
  type?: string
  style?: string
  color?: string
  category?: string
}

const router = useRouter()
const route = useRoute()
const returnTo = (route.query.returnTo as string) || 'community-write'

/** 로컬 목록 (우선순위: 로컬스토리지 → Pinia clothes) */
const localClothes = ref<PickItem[]>([])

/** 보조: Pinia store에 이미지가 있는 경우 fallback */
const clothesStore = useClothesStore()
const { clothes } = storeToRefs(clothesStore)

onMounted(() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        // 이전 옷장 코드(id:number, category, imageUrl:string) 형식 수용
        localClothes.value = parsed.filter(
          (i: any) => typeof i?.imageUrl === 'string' && i.imageUrl.trim() !== '',
        )
      }
    }
    // 로컬스토리지에 없으면 Pinia에서 이미지 있는 것만 가져와 노출
    if (!localClothes.value.length && Array.isArray(clothes.value)) {
      const fromStore = (clothes.value as ClothItem[])
        .filter((c) => typeof c.imageUrl === 'string' && c.imageUrl!.trim() !== '')
        .map<PickItem>((c) => ({
          id: c.id,
          imageUrl: c.imageUrl as string,
          type: c.type,
          style: c.style,
          color: c.color,
        }))
      localClothes.value = fromStore
    }
  } catch (e) {
    console.error('Failed to load wardrobe items', e)
  }
})

const items = computed<PickItem[]>(() => localClothes.value)

function choose(url: string) {
  router.replace({ name: returnTo, query: { imageUrl: url } })
}
function close() {
  router.back()
}
</script>

<template>
  <main class="picker">
    <header class="bar">
      <button class="text-btn" @click="close">취소</button>
      <h1>옷장에서 선택</h1>
      <span class="spacer"></span>
    </header>

    <section class="grid">
      <button
        v-for="it in items"
        :key="it.id"
        class="cell"
        @click="choose(it.imageUrl)"
        type="button"
      >
        <img :src="it.imageUrl" alt="" />
        <div class="meta">
          <span v-if="it.type" class="type">{{ it.type }}</span>
          <span v-if="it.style" class="style">{{ it.style }}</span>
          <span v-if="it.color" class="color">{{ it.color }}</span>
          <span v-if="it.category" class="category">{{ it.category }}</span>
        </div>
      </button>

      <p v-if="!items.length" class="empty">이미지 등록된 옷이 없습니다.</p>
    </section>
  </main>
</template>

<style scoped>
.picker {
  max-width: 800px;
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
.spacer {
  width: 44px;
} /* 우측 정렬 맞추기용 */

.grid {
  padding: 12px 16px;
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
}
.cell {
  padding: 0;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}
.cell img {
  width: 100%;
  height: 120px;
  object-fit: cover;
  display: block;
}
.meta {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  padding: 8px;
  font-size: 12px;
  color: #555;
}
.empty {
  color: #999;
  text-align: center;
  padding: 24px;
}
</style>
