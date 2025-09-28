<template>
  <div class="wrap">
    <header class="head">
      <button class="back" @click="$router.back()">←</button>
      <h1>옷 등록</h1>
    </header>

    <section class="card glass form">
      <label class="row">
        <span class="label">종류</span>
        <select v-model="type" class="input">
          <option v-for="t in TYPES" :key="t" :value="t">{{ t }}</option>
        </select>
      </label>

      <label class="row">
        <span class="label">스타일</span>
        <input v-model="style" class="input" placeholder="예: 캐주얼 / 포멀 / 스포티 ..." />
      </label>

      <label class="row">
        <span class="label">색상</span>
        <input v-model="color" class="input" placeholder="예: 흰색 / 검은색 / 베이지 ..." />
      </label>

      <div class="uploader">
        <div class="row">
          <input
            id="img"
            type="file"
            accept="image/*"
            capture="environment"
            @change="onFile"
            hidden
          />
          <label for="img" class="btn">📷 이미지 선택</label>
          <button v-if="imageDataUrl" class="btn subtle" @click="clearImage" type="button">
            이미지 제거
          </button>
        </div>
        <img v-if="imageDataUrl" :src="imageDataUrl" class="preview" alt="preview" />
      </div>

      <div class="actions">
        <button class="submit" @click="save">등록</button>
        <button class="btn subtle" @click="resetForm" type="button">초기화</button>
      </div>
    </section>

    <div class="space" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

// ✅ clothes.ts 스토어에 맞춤
import { useClothesStore } from '@/stores/clothes'
import type { ClothType, ClothItem } from '@/stores/clothes'

const router = useRouter()
const store = useClothesStore()

// 폼 상태
const type = ref<ClothType>('상의')
const style = ref('')
const color = ref('')
const imageDataUrl = ref<string | null>(null)

// 선택지(스토어가 상수 목록을 내보내지 않으므로 로컬에서 정의)
const TYPES: ClothType[] = ['상의', '하의', '신발', '아우터', '가방', '악세서리']

function onFile(e: Event) {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  if (!f) return
  const reader = new FileReader()
  reader.onload = () => (imageDataUrl.value = String(reader.result))
  reader.readAsDataURL(f)
}

function clearImage() {
  imageDataUrl.value = null
}

function genId(): string {
  try {
    return crypto.randomUUID()
  } catch {
    /* old safari */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function save() {
  if (!style.value.trim()) {
    alert('스타일을 입력하세요.')
    return
  }
  if (!color.value.trim()) {
    alert('색상을 입력하세요.')
    return
  }

  const item: ClothItem = {
    id: genId(),
    type: type.value,
    style: style.value.trim(),
    color: color.value.trim(),
    imageUrl: imageDataUrl.value || '',
  }

  // clothes.ts는 addCloth 액션이 없으므로 배열에 직접 추가
  store.clothes.push(item)

  alert('등록되었습니다!')
  router.push('/wardrobe')
}

function resetForm() {
  type.value = '상의'
  style.value = ''
  color.value = ''
  imageDataUrl.value = null
}
</script>

<style scoped>
.wrap {
  padding: 20px 20px 100px;
  color: var(--text-1);
}
.head {
  display: flex;
  align-items: center;
  gap: 10px;
  position: sticky;
  top: 0;
  background: rgba(0, 0, 0, 0.25);
  backdrop-filter: blur(8px);
  padding: 10px 0 12px;
  z-index: 5;
  border-bottom: 1px solid var(--border-1);
}
.head h1 {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
}
.back {
  border: 1px solid var(--border-1);
  background: rgba(255, 255, 255, 0.04);
  border-radius: 8px;
  padding: 6px 10px;
  cursor: pointer;
  color: var(--text-1);
}

.card {
  border-radius: 16px;
  padding: 14px;
}
.glass {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.03));
  border: 1px solid var(--border-1);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.22);
}

.form {
  display: grid;
  gap: 14px;
}
.row {
  display: grid;
  gap: 8px;
}
.label {
  font-size: 0.9rem;
  color: var(--text-2);
}

.input,
select {
  width: 100%;
  padding: 12px 12px;
  border-radius: 12px;
  border: 1px solid var(--border-1);
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-1);
}

.uploader {
  display: grid;
  gap: 10px;
}
.btn {
  border: 1px solid var(--border-1);
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  padding: 10px 14px;
  cursor: pointer;
  font-weight: 700;
  color: var(--text-1);
}
.btn.subtle {
  background: rgba(255, 255, 255, 0.03);
}

.preview {
  width: 100%;
  border-radius: 12px;
  object-fit: cover;
}

.actions {
  display: flex;
  gap: 8px;
}
.submit {
  flex: 1;
  padding: 12px 14px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #6b8dff, #a86bff);
  color: #fff;
  font-weight: 800;
  cursor: pointer;
}
.space {
  height: 40px;
}
</style>
