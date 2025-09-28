// stores/clothes.ts

import { ref } from 'vue'
import { defineStore } from 'pinia'

// ----------------------
// 1. 타입 정의

// ----------------------
export type ClothType = '상의' | '하의' | '신발' | '아우터' | '가방' | '악세서리'
export interface ClothItem {
  id: string
  type: ClothType
  style: string
  color: string
  imageUrl?: string
}
export interface Favorite {
  id: string
  name: string
  concept: string
  schedule: string
  weather: string
  createdAt: number
  itemIds: Partial<Record<ClothType, string>>
}

// ----------------------
// 2. Mock 데이터 (실제 데이터베이스 역할)
// ----------------------
const initialClothesData: ClothItem[] = [
  { id: 't1', type: '상의', style: '캐주얼', color: '흰색', imageUrl: '' },
  { id: 't2', type: '상의', style: '캐주얼', color: '검은색', imageUrl: '' },
  { id: 't3', type: '상의', style: '스포티', color: '회색', imageUrl: '' },
  { id: 't4', type: '상의', style: '포멀', color: '남색', imageUrl: '' },
  { id: 'b1', type: '하의', style: '캐주얼', color: '청색', imageUrl: '' },
  { id: 'b2', type: '하의', style: '캐주얼', color: '베이지', imageUrl: '' },
  { id: 'b3', type: '하의', style: '포멀', color: '검은색', imageUrl: '' },
  { id: 's1', type: '신발', style: '스포티', color: '흰색', imageUrl: '' },
  { id: 's2', type: '신발', style: '캐주얼', color: '갈색', imageUrl: '' },
  { id: 's3', type: '신발', style: '포멀', color: '검은색', imageUrl: '' },
  { id: 'o1', type: '아우터', style: '캐주얼', color: '카키', imageUrl: '' },
  { id: 'o2', type: '아우터', style: '포멀', color: '네이비', imageUrl: '' },
  { id: 'a1', type: '가방', style: '캐주얼', color: '검은색', imageUrl: '' },
  { id: 'a2', type: '가방', style: '포멀', color: '브라운', imageUrl: '' },
  { id: 'ac1', type: '악세서리', style: '미니멀', color: '실버', imageUrl: '' },
  { id: 'ac2', type: '악세서리', style: '클래식', color: '골드', imageUrl: '' },
]

// ----------------------
// 3. Pinia Store 정의
// ----------------------
export const useClothesStore = defineStore('clothes', () => {
  // State (상태)
  const clothes = ref<ClothItem[]>(initialClothesData)
  const favorites = ref<Favorite[]>([])

  // Actions (액션/함수)
  function addFavorite(fav: Favorite) {
    // 이미 존재하는지 확인 후 중복 방지 로직 추가 가능
    favorites.value.push(fav)
    console.log(`[STORE] "${fav.name}" 저장됨. 총 ${favorites.value.length}개.`)
  }

  function removeFavorite(id: string) {
    favorites.value = favorites.value.filter((f) => f.id !== id)
    console.log(`[STORE] ID:${id} 제거됨.`)
  }

  // 반환 (State와 Actions)
  return {
    clothes,
    favorites,
    addFavorite,
    removeFavorite,
  }
})
