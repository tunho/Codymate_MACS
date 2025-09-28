<script setup lang="ts">
import { ref, nextTick, computed, onMounted, watch } from 'vue' // ← onMounted, watch 추가

type Cloth = { id: number; category: string; imageUrl: string }

// type Cloth ... 아래에 추가
const SEED_CLOTHES: Cloth[] = [
  { id: 101, category: '상의', imageUrl: '/101.jpeg' },
  { id: 102, category: '상의', imageUrl: '/102.jpeg' },
  { id: 201, category: '하의', imageUrl: '/201.jpeg' },
  { id: 202, category: '하의', imageUrl: '/202.jpeg' },
  { id: 203, category: '하의', imageUrl: '/203.jpeg' },
  { id: 301, category: '아우터', imageUrl: '/301.jpeg' },
  { id: 302, category: '아우터', imageUrl: '/302.jpeg' },
  { id: 303, category: '아우터', imageUrl: '/303.jpeg' },
  { id: 401, category: '신발', imageUrl: '/401.jpeg' },
  { id: 402, category: '신발', imageUrl: '/402.jpeg' },
  { id: 403, category: '신발', imageUrl: '/403.jpeg' },
  { id: 501, category: '악세서리', imageUrl: '/501.jpeg' },
  { id: 502, category: '악세서리', imageUrl: '/502.jpeg' },
  { id: 601, category: '가방', imageUrl: '/601.jpeg' },
  { id: 602, category: '가방', imageUrl: '/602.jpeg' },
]

const STORAGE_KEY = 'wardrobe:clothes' // ← 로컬스토리지 키

// 초기 값
const clothes = ref<Cloth[]>(SEED_CLOTHES)

// ✅ 마운트 시 저장된 값 복원
onMounted(() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) clothes.value = parsed
    }
  } catch (e) {
    console.error('Failed to load wardrobe from storage', e)
  }
})

// ✅ 변경될 때마다 저장
watch(
  clothes,
  (v) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(v))
    } catch (e) {
      console.error('Failed to save wardrobe to storage', e)
      // 저장 용량 초과 시 안내 등을 추가해도 좋아요
    }
  },
  { deep: true },
)

const categories = ['상의', '하의', '아우터', '신발', '악세서리', '가방']
const allTabs = ['전체', ...categories]
const selectedTab = ref<string>('전체')

const filteredClothes = computed(() =>
  selectedTab.value === '전체'
    ? clothes.value
    : clothes.value.filter((c) => c.category === selectedTab.value),
)

/* --- 갤러리/카메라 선택 모달 ... (기존 그대로) --- */
const isSourcePickerOpen = ref(false)
const galleryInput = ref<HTMLInputElement | null>(null)
const cameraInput = ref<HTMLInputElement | null>(null)

const openSourcePicker = () => {
  isSourcePickerOpen.value = true
}
const chooseGallery = () => {
  isSourcePickerOpen.value = false
  galleryInput.value?.click()
}
const chooseCamera = () => {
  isSourcePickerOpen.value = false
  const isMobile = /Mobi/i.test(window.navigator.userAgent)
  if (isMobile) {
    cameraInput.value?.click()
    return
  }
  startPCWebcam()
}

/* --- 파일 선택 처리 ... (기존 그대로) --- */
const pickedBlob = ref<Blob | null>(null)
const previewUrl = ref<string | null>(null)
const onFileSelected = (e: Event) => {
  const input = e.target as HTMLInputElement
  if (input.files?.length) proceedToDetails(input.files[0])
}
const isDetailsOpen = ref(false)
const form = ref({ category: categories[0] })
const proceedToDetails = (blob: Blob) => {
  pickedBlob.value = blob
  previewUrl.value = URL.createObjectURL(blob)
  isDetailsOpen.value = true
}

/* --- PC 웹캠 ... (기존 그대로) --- */
const isCameraOpen = ref(false)
const videoElement = ref<HTMLVideoElement | null>(null)
const startPCWebcam = async () => {
  try {
    isCameraOpen.value = true
    await nextTick()
    const stream = await navigator.mediaDevices.getUserMedia({ video: true })
    if (videoElement.value) videoElement.value.srcObject = stream
  } catch (e) {
    alert('카메라 사용 불가')
    isCameraOpen.value = false
  }
}
const stopPCWebcam = () => {
  if (videoElement.value?.srcObject) {
    ;(videoElement.value.srcObject as MediaStream).getTracks().forEach((t) => t.stop())
    videoElement.value.srcObject = null
  }
  isCameraOpen.value = false
}
const capturePhotoFromWebcam = () => {
  const v = videoElement.value
  if (!v) return
  const c = document.createElement('canvas')
  c.width = v.videoWidth
  c.height = v.videoHeight
  c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height)
  c.toBlob((b) => {
    if (b) {
      stopPCWebcam()
      proceedToDetails(b)
    }
  }, 'image/jpeg')
}

/* --- Blob → DataURL 저장 유틸 (영속성 보장) --- */
const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result as string)
    r.onerror = reject
    r.readAsDataURL(blob)
  })

/* --- 상세 입력 시트 --- */
const confirmDetails = async () => {
  if (!pickedBlob.value) return
  // ✅ ObjectURL 대신 DataURL로 저장해서 라우팅/새로고침에도 유지
  const dataUrl = await blobToDataUrl(pickedBlob.value)
  clothes.value.unshift({
    id: Date.now(),
    category: form.value.category,
    imageUrl: dataUrl,
  })
  resetDetails(true) // 프리뷰 URL revoke
}

const resetDetails = (revoke = true) => {
  isDetailsOpen.value = false
  if (revoke && previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = null
  pickedBlob.value = null
  form.value = { category: categories[0] }
}
const cancelDetails = () => resetDetails(true)

/* --- 사진 확대 + 삭제 모달 --- */
const isPreviewOpen = ref(false)
const previewCloth = ref<Cloth | null>(null)
const openPreview = (cloth: Cloth) => {
  previewCloth.value = cloth
  isPreviewOpen.value = true
}
const closePreview = () => {
  isPreviewOpen.value = false
  previewCloth.value = null
}
const deleteCloth = () => {
  if (!previewCloth.value) return
  clothes.value = clothes.value.filter((c) => c.id !== previewCloth.value!.id)
  closePreview()
}
</script>

<template>
  <div class="wardrobe-container">
    <header class="sticky-header">
      <button class="glass-button camera-button" @click="openSourcePicker" type="button">
        <span class="button-icon">📷</span><span>옷 추가하기</span>
      </button>
    </header>

    <nav class="tabs-wrap">
      <div class="tabs">
        <button
          v-for="t in allTabs"
          :key="t"
          type="button"
          :class="['tab', selectedTab === t ? 'is-active' : '']"
          @click="selectedTab = t"
        >
          {{ t }}
        </button>
      </div>
    </nav>

    <main class="clothes-list">
      <div v-if="filteredClothes.length === 0" class="empty">아직 등록된 옷이 없어요.</div>
      <div v-else class="items-grid">
        <div v-for="i in filteredClothes" :key="i.id" class="cloth-item" @click="openPreview(i)">
          <img :src="i.imageUrl" />
        </div>
      </div>
    </main>

    <teleport to="body">
      <div v-if="isSourcePickerOpen" class="picker-modal" @click.self="isSourcePickerOpen = false">
        <div class="picker-card">
          <h3>이미지 선택</h3>
          <button class="picker-btn" @click="chooseGallery" type="button">앨범에서 선택</button>
          <button class="picker-btn" @click="chooseCamera" type="button">카메라로 촬영</button>
          <button class="picker-cancel" @click="isSourcePickerOpen = false" type="button">
            취소
          </button>
        </div>
      </div>
    </teleport>
    <input
      ref="galleryInput"
      type="file"
      accept="image/*"
      style="display: none"
      @change="onFileSelected"
    />
    <input
      ref="cameraInput"
      type="file"
      accept="image/*"
      capture="environment"
      style="display: none"
      @change="onFileSelected"
    />

    <teleport to="body">
      <div v-if="isCameraOpen" class="camera-modal">
        <video ref="videoElement" autoplay playsinline class="camera-video"></video>
        <div class="camera-controls">
          <button class="capture-btn" @click="capturePhotoFromWebcam" type="button">촬영</button>
          <button class="close-btn" @click="stopPCWebcam" type="button">닫기</button>
        </div>
      </div>
    </teleport>

    <teleport to="body">
      <div v-if="isDetailsOpen" class="details-sheet" @click.self="cancelDetails">
        <div class="details-card">
          <h3>세부 정보 입력</h3>
          <div class="preview">
            <img v-if="previewUrl" :src="previewUrl" />
            <div v-else>미리보기</div>
          </div>

          <h4>카테고리</h4>
          <div class="category-grid">
            <button
              v-for="c in categories"
              :key="c"
              :class="['category-btn', form.category === c ? 'active' : '']"
              @click="form.category = c"
              type="button"
            >
              {{ c }}
            </button>
          </div>

          <div class="actions">
            <button @click="cancelDetails" type="button">취소</button>
            <button @click="confirmDetails" type="button">추가</button>
          </div>
        </div>
      </div>
    </teleport>

    <teleport to="body">
      <div v-if="isPreviewOpen" class="preview-modal" @click.self="closePreview">
        <div class="preview-content">
          <img :src="previewCloth?.imageUrl" alt="preview" />
          <button class="delete-btn" @click="deleteCloth" type="button" aria-label="사진 삭제">
            삭제
          </button>
        </div>
      </div>
    </teleport>
  </div>
</template>

<style scoped>
.wardrobe-container {
  padding-bottom: 80px;
}

/* 상단 헤더 */
.sticky-header {
  position: sticky;
  top: 0;
  padding: 15px 20px;
  z-index: 200;
}
.camera-button {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 15px 20px;
  font-weight: bold;
  font-size: 1.1rem;
  border-radius: 16px;
  border: none;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease-in-out;
  cursor: pointer;

  background: #333; /* ✅ 검은색 */
  color: #fff;
}
.camera-button:hover {
  background: #333;
  color: #fff;
}
.button-icon {
  margin-right: 10px;
  font-size: 1.4rem;
}

/* -------- 탭 바 -------- */
.tabs-wrap {
  padding: 10px 14px 0;
}
.tabs {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 10px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.45);
  box-shadow: inset 0 1px 0 rgba(0, 0, 0, 0.03);
}
.tab {
  flex: 0 0 auto;
  padding: 10px 16px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.6);
  color: #333;
  font-weight: 700;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: all 0.18s ease;
}
.tab:hover {
  background: #cae7ff; /* 파스텔 하늘색 */
}
.tab.is-active {
  background: #3399ff; /* 기본 하늘색 */
  color: #fff;
  border-color: transparent;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.08);
}

/* 비었을 때 */
.empty {
  padding: 40px 20px;
  text-align: center;
  color: rgba(0, 0, 0, 0.45);
  font-weight: 600;
}

/* 리스트 */
.clothes-list {
  padding: 14px;
}
.items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 12px;
}
.cloth-item {
  aspect-ratio: 1/1;
  border-radius: 12px;
  overflow: hidden;
  background: #3399ff; /* 기본 하늘색 */
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
  cursor: pointer;
}
.cloth-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 모달 공통 */
.picker-modal,
.camera-modal,
.details-sheet,
.preview-modal {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.4);
  animation: fadeIn 0.25s ease;
}
.picker-modal {
  z-index: 1000;
}
.camera-modal {
  z-index: 1100;
  flex-direction: column;
}
.details-sheet {
  z-index: 1200;
}
.preview-modal {
  z-index: 1300;
}

/* 선택 카드 */
.picker-card {
  background: #fff;
  padding: 20px;
  border-radius: 16px;
  width: 85%;
  max-width: 360px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15);
  animation: popIn 0.25s ease;
  text-align: center;
}
.picker-btn {
  width: 100%;
  padding: 14px;
  margin: 8px 0;
  border-radius: 14px;
  border: none;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  background: #3399ff;
  color: #fff;
  transition: all 0.2s;
}
.picker-btn:hover {
  background: #8ac9fd; /* hover 시 짙은 파랑 */
}
.picker-cancel {
  background: transparent;
  border: none;
  outline: none;
  color: #267acc;
  font-weight: bold;
  margin-top: 12px;
  cursor: pointer;
}

/* 카메라 모달 (버튼 하단 가로 정렬) */
.camera-video {
  width: 90%;
  max-width: 640px;
  aspect-ratio: 4/3;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  background: #000;
}
.camera-controls {
  position: absolute;
  bottom: 15px;
  width: 90%;
  max-width: 640px;
  display: flex;
  gap: 20px;
  justify-content: center;
}
.capture-btn,
.close-btn {
  flex: 0 0 auto;
  padding: 12px 20px;
  border-radius: 14px;
  border: none;
  outline: none;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  background: #3399ff;
  color: #fff;
  transition: all 0.2s;
}
.capture-btn:hover,
.close-btn:hover {
  background: #267acc;
}

/* 상세 시트 */
.details-card {
  background: #fff;
  padding: 20px;
  border-radius: 16px;
  max-width: 380px;
  width: 90%;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
  animation: popIn 0.25s ease;
}
.preview img {
  width: 100%;
  border-radius: 10px;
  margin-bottom: 10px;
}

/* 카테고리 버튼 */
.category-btn {
  padding: 12px;
  border-radius: 14px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  color: #333;
  transition: all 0.2s;
  margin-bottom: 25px;
  margin-right: 7px;
}
.category-btn:hover:not(.active) {
  background: #d6f5ff; /* 파스텔 하늘색 */
  color: #fff;
}
.category-btn.active {
  background: #3399ff; /* 기본 하늘색 */
  color: #fff;
}

.actions {
  display: flex;
  gap: 10px;
}
.actions button {
  flex: 1;
  padding: 12px;
  border-radius: 14px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  background: #3399ff;
  color: #fff;
  transition: all 0.2s;
}
.actions button:hover {
  background: #267acc;
}

/* 확대 미리보기 */
.preview-content {
  position: relative;
  max-width: 90%;
  max-height: 90%;
}
.preview-content img {
  width: 100%;
  height: auto;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}
.delete-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  background: #3399ff;
  border: none;
  border-radius: 8px;
  padding: 6px 16px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  transition: all 0.2s;
}
.delete-btn:hover {
  background: #267acc;
  color: #fff;
}

/* 애니메이션 */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes popIn {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
