<template>
  <main class="start">
    <!-- --- 기존 HomeView 컨텐츠 --- -->
    <section class="hero">
      <div class="brand">
        <div class="logo">
          <img :src="logoUrl" alt="코디메이트 로고" />
        </div>
        <div class="titles">
          <h1>코디메이트</h1>
        </div>
      </div>
      <p class="subtitle">생활 속 불편함 해결 — 옷 고민 끝!</p>
    </section>

    <section class="glass card weather-card">
      <h2>오늘의 날씨</h2>
      <div class="weather-row">
        <div class="weather-main">
          <div class="loc">{{ weather.location }}</div>
          <div class="temp">{{ weather.temp }}°C</div>
          <div class="cond">{{ weather.condition }}</div>
        </div>
        <div class="weather-side">
          <p v-if="weather.condition === '비'" class="tip">☔️ 비가 올 수 있으니 우산을 챙기세요!</p>
          <p v-else-if="weather.temp <= 5" class="tip">🧥 쌀쌀해요. 따뜻하게 입어요!</p>
          <p v-else class="tip">☀️ 맑은 하루 보내세요!</p>
        </div>
      </div>
    </section>

    <section class="glass card">
      <h2>빠른 시작</h2>
      <div class="actions">
        <button class="action" @click="goProfile">
          <span class="icon">🧍</span>
          <span class="txt">
            <strong>프로필 작성</strong>
            <small>나이 · 성별 · 키 · 체형</small>
          </span>
          <span class="chev">›</span>
        </button>

        <button class="action" @click="openSourcePicker">
          <span class="icon">📷</span>
          <span class="txt">
            <strong>옷 등록</strong>
            <small>사진으로 옷 저장</small>
          </span>
          <span class="chev">›</span>
        </button>
      </div>
    </section>

    <!-- --- RecommendView 컨텐츠(통합) --- -->
    <section class="recommend-section card">
      <h2 class="section-title">코디 추천</h2>
      <p class="recommend-subtitle">
        원하는 스타일과 일정을 고르면 내 옷장에서 자동으로 코디해드려요.
      </p>

      <div class="select-group">
        <!-- 스타일 -->
        <div class="custom-select" @click="toggleDropdown('style')">
          <button class="select-trigger">
            <strong>오늘의 스타일</strong>
            <span>{{ conceptMap[styleConcept] || '스타일 선택' }}</span>
            <span class="arrow">{{ isStyleOpen ? '▲' : '▼' }}</span>
          </button>
          <div :class="['select-options', { open: isStyleOpen }]">
            <button
              v-for="c in styleConcepts"
              :key="c.value"
              :class="{ active: styleConcept === c.value }"
              @click.stop="selectConcept('style', c.value)"
            >
              {{ c.label }}
            </button>
          </div>
        </div>

        <!-- 일정 -->
        <div class="custom-select" @click="toggleDropdown('schedule')">
          <button class="select-trigger">
            <strong>오늘의 일정</strong>
            <span>{{ scheduleConceptMap[scheduleConcept] || '일정 선택' }}</span>
            <span class="arrow">{{ isScheduleOpen ? '▲' : '▼' }}</span>
          </button>
          <div :class="['select-options', { open: isScheduleOpen }]">
            <button
              v-for="s in scheduleConcepts"
              :key="s.value"
              :class="{ active: scheduleConcept === s.value }"
              @click.stop="selectConcept('schedule', s.value)"
            >
              {{ s.label }}
            </button>
          </div>
        </div>

        <!-- 날씨 -->
        <div class="custom-select" @click="toggleDropdown('weather')">
          <button class="select-trigger">
            <strong>오늘의 날씨</strong>
            <span>{{ weatherConceptMap[weatherConcept] || '날씨 선택' }}</span>
            <span class="arrow">{{ isWeatherOpen ? '▲' : '▼' }}</span>
          </button>
          <div :class="['select-options', { open: isWeatherOpen }]">
            <button
              v-for="w in weatherConcepts"
              :key="w.value"
              :class="{ active: weatherConcept === w.value }"
              @click.stop="selectConcept('weather', w.value)"
            >
              {{ w.label }}
            </button>
          </div>
        </div>
      </div>

      <div class="row button-row">
        <button class="primary" @click="recommend">코디 추천 받기</button>
        <button class="secondary" @click="reroll" :disabled="!outfit">다시 추천하기</button>
      </div>
    </section>

    <!-- 결과 -->
    <section v-if="outfit" class="recommend-section card result-card">
      <div class="head">
        <h2>추천 코디</h2>
      </div>

      <div class="grid">
        <div v-for="(item, key) in outfit" :key="key" class="item">
          <div class="thumb">
            <img v-if="item?.imageUrl" :src="item.imageUrl" :alt="String(key)" />
            <div v-else class="ph">없음</div>
          </div>
          <div class="meta">
            <strong>{{ key }}</strong>
            <small v-if="item && (item.style || item.color)">
              {{ [item.style, item.color].filter(Boolean).join(' · ') }}
            </small>
            <small v-else>옷장</small>
          </div>
        </div>
      </div>

      <div class="hair-rec">
        <h3>어울리는 헤어스타일</h3>
        <p>{{ recommendedHair }}</p>
      </div>

      <p v-if="missingCount > 0" class="warn">
        일부 카테고리의 옷이 부족해요. 옷장에 추가해보세요.
      </p>
    </section>

    <section class="hint"></section>
  </main>
</template>

<script setup lang="ts">
import { ref, nextTick, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import logoUrl from '@/assets/코디메이트로고 small.png'

type Cloth = { id: number; category: string; imageUrl: string }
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

const clothes = ref<Cloth[]>(SEED_CLOTHES)
/** ----------------------------
 * 기본 카드/네비 이동
 * ---------------------------- */
const router = useRouter()
const goProfile = () => router.push('/profile/info-edit')

/** ----------------------------
 * 날씨(샘플)
 * ---------------------------- */
const weather = ref({
  location: '전주시',
  temp: 22,
  condition: '비' as '맑음' | '비' | '눈' | '흐림',
})

/** ----------------------------
 * 추천 컨셉(드롭다운)
 * ---------------------------- */
const styleConcept = ref<string>('casual')
const scheduleConcept = ref<string>('school')
const weatherConcept = ref<string>('sunny')

const isStyleOpen = ref(false)
const isScheduleOpen = ref(false)
const isWeatherOpen = ref(false)

const styleConcepts = [
  { value: 'casual', label: '캐주얼' },
  { value: 'formal', label: '포멀 / 드레스업' },
  { value: 'businessCasual', label: '비즈니스 캐주얼' },
  { value: 'semiFormal', label: '세미포멀' },
  { value: 'street', label: '스트릿' },
  { value: 'amekaji', label: '아메카지' },
  { value: 'minimal', label: '미니멀' },
  { value: 'modern', label: '모던' },
  { value: 'vintage', label: '빈티지' },
  { value: 'retro', label: '레트로' },
  { value: 'preppy', label: '프레피' },
  { value: 'classic', label: '클래식' },
  { value: 'chic', label: '시크' },
  { value: 'sporty', label: '스포티 / 애슬레저' },
  { value: 'hiphop', label: '힙합' },
  { value: 'romantic', label: '로맨틱' },
  { value: 'feminine', label: '페미닌' },
  { value: 'western', label: '웨스턴' },
  { value: 'military', label: '밀리터리' },
]

const scheduleConcepts = [
  { value: 'school', label: '학교' },
  { value: 'outdoor', label: '야외활동' },
  { value: 'date', label: '데이트' },
  { value: 'wedding', label: '결혼식장' },
  { value: 'concert', label: '연주회' },
  { value: 'interview', label: '면접' },
  { value: 'presentation', label: '발표' },
  { value: 'cafe', label: '카페' },
  { value: 'shopping', label: '쇼핑' },
  { value: 'trip', label: '여행' },
  { value: 'walk', label: '산책' },
  { value: 'indoorSports', label: '실내체육' },
  { value: 'groceries', label: '장보기' },
  { value: 'work', label: '회사 (출근 포함)' },
  { value: 'party', label: '파티' },
  { value: 'dinner', label: '회식' },
  { value: 'gathering', label: '모임' },
  { value: 'theater', label: '공연 / 영화관' },
  { value: 'museum', label: '전시회 / 미술관' },
  { value: 'workout', label: '운동 / 헬스' },
  { value: 'drive', label: '드라이브' },
  { value: 'vacation', label: '바캉스 / 휴양지' },
  { value: 'camping', label: '캠핑' },
  { value: 'businessMeeting', label: '비즈니스 미팅' },
  { value: 'formalEvent', label: '공식 행사' },
]

const weatherConcepts = [
  { value: 'sunny', label: '맑음' },
  { value: 'cloudy', label: '흐림' },
  { value: 'rain', label: '비' },
  { value: 'snow', label: '눈' },
  { value: 'shower', label: '소나기' },
  { value: 'thunder', label: '천둥/번개' },
  { value: 'fog', label: '안개' },
  { value: 'dust', label: '황사/미세먼지' },
  { value: 'windy', label: '바람 강함' },
]

const conceptMap = styleConcepts.reduce(
  (acc, c) => ({ ...acc, [c.value]: c.label }),
  {} as Record<string, string>,
)
const scheduleConceptMap = scheduleConcepts.reduce(
  (acc, c) => ({ ...acc, [c.value]: c.label }),
  {} as Record<string, string>,
)
const weatherConceptMap = weatherConcepts.reduce(
  (acc, c) => ({ ...acc, [c.value]: c.label }),
  {} as Record<string, string>,
)

function toggleDropdown(type: 'style' | 'schedule' | 'weather') {
  isStyleOpen.value = type === 'style' ? !isStyleOpen.value : false
  isScheduleOpen.value = type === 'schedule' ? !isScheduleOpen.value : false
  isWeatherOpen.value = type === 'weather' ? !isWeatherOpen.value : false
}
function selectConcept(type: 'style' | 'schedule' | 'weather', value: string) {
  if (type === 'style') styleConcept.value = value
  else if (type === 'schedule') scheduleConcept.value = value
  else if (type === 'weather') weatherConcept.value = value
  isStyleOpen.value = false
  isScheduleOpen.value = false
  isWeatherOpen.value = false
}

/** ----------------------------
 * 추천 로직(옷장 → 없으면 시드)
 * ---------------------------- */
type ClothType = '상의' | '하의' | '신발' | '아우터' | '가방' | '악세서리'
type OutfitItem = {
  id: string | number
  type: ClothType
  imageUrl: string
  style?: string
  color?: string
  source?: 'wardrobe' | 'seed'
}
const parts: ClothType[] = ['상의', '하의', '신발', '아우터', '가방', '악세서리']

type WardrobeRow = { id: number; category: ClothType; imageUrl: string }
const WARDROBE_KEY = 'wardrobe:clothes'

function readWardrobe(): WardrobeRow[] {
  try {
    const raw = localStorage.getItem(WARDROBE_KEY)
    const arr = raw ? (JSON.parse(raw) as WardrobeRow[]) : []
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}
function groupWardrobe(): Record<ClothType, WardrobeRow[]> {
  const g: Record<ClothType, WardrobeRow[]> = {
    상의: [],
    하의: [],
    신발: [],
    아우터: [],
    가방: [],
    악세서리: [],
  }
  for (const w of readWardrobe()) {
    if (g[w.category]) g[w.category].push(w)
  }
  return g
}

// public/ 경로의 시드 이미지 (비었을 때 대비)
const SEED_IMAGES: Record<ClothType, string[]> = {
  상의: ['/101.jpeg', '/102.jpeg'],
  하의: ['/201.jpeg', '/202.jpeg', '/203.jpeg'],
  아우터: ['/301.jpeg', '/302.jpeg', '/303.jpeg'],
  신발: ['/401.jpeg', '/402.jpeg', '/403.jpeg'],
  악세서리: ['/501.jpeg', '/502.jpeg'],
  가방: ['/601.jpeg', '/602.jpeg'],
}

function pickRandom<T>(arr: T[]): T | undefined {
  if (!arr.length) return undefined
  return arr[Math.floor(Math.random() * arr.length)]
}

const outfit = ref<Partial<Record<ClothType, OutfitItem>> | null>(null)
const isFavorite = ref(false)
const currentOutfitId = ref<string | null>(null)

function buildOutfit() {
  const res: Partial<Record<ClothType, OutfitItem>> = {}
  const wmap = groupWardrobe()

  for (const p of parts) {
    const fromWardrobe = pickRandom(wmap[p] || [])
    if (fromWardrobe) {
      res[p] = {
        id: fromWardrobe.id,
        type: p,
        imageUrl: fromWardrobe.imageUrl,
        source: 'wardrobe',
      }
      continue
    }
    const seed = pickRandom(SEED_IMAGES[p] || [])
    if (seed) {
      res[p] = {
        id: `seed-${seed}`,
        type: p,
        imageUrl: seed,
        source: 'seed',
      }
    }
  }

  outfit.value = res
  currentOutfitId.value = String(Date.now())
  isFavorite.value = false
}

onMounted(() => {
  buildOutfit()
})

function recommend() {
  buildOutfit()
}
function reroll() {
  if (!outfit.value) return
  buildOutfit()
}

const missingCount = computed(() =>
  !outfit.value ? 0 : parts.filter((p) => !outfit.value?.[p]).length,
)

const recommendedHair = computed(() => {
  if (!outfit.value) return '코디를 추천받으면 헤어스타일 추천이 나타납니다.'
  const style = styleConcept.value
  if (style === 'formal') return '깔끔한 포마드/리젠트 혹은 로우 번(Low Bun)을 추천합니다.'
  return '자연스러운 텍스처의 내추럴 스타일이나 가벼운 볼륨펌을 추천합니다.'
})

/** ----------------------------
 * 즐겨찾기 (로컬스토리지)
 * ---------------------------- */
type Favorite = {
  id: string
  name: string
  concept: string
  schedule: string
  weather: string
  createdAt: number
  itemIds: Partial<Record<ClothType, string | number>>
}
const FAV_KEY = 'favorites:outfits'

function readFavs(): Favorite[] {
  try {
    const raw = localStorage.getItem(FAV_KEY)
    const arr = raw ? JSON.parse(raw) : []
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}
function writeFavs(list: Favorite[]) {
  localStorage.setItem(FAV_KEY, JSON.stringify(list))
}
function removeFavoriteLocal(id: string) {
  writeFavs(readFavs().filter((f) => f.id !== id))
}
function addFavoriteLocal(fav: Favorite) {
  const list = readFavs()
  list.unshift(fav)
  writeFavs(list)
}

/** ----------------------------
 * 토스트
 * ---------------------------- */
function toast(msg: string) {
  const el = document.createElement('div')
  el.className = 'toast'
  el.textContent = msg
  document.body.appendChild(el)
  requestAnimationFrame(() => el.classList.add('show'))
  setTimeout(() => {
    el.classList.remove('show')
    setTimeout(() => el.remove(), 200)
  }, 1400)
}

const categories = ['상의', '하의', '아우터', '신발', '악세서리', '가방']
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
</script>

<style scoped>
/* --- 기존 HomeView 스타일 --- */
.start {
  min-height: 100dvh;
  display: grid;
  align-content: start;
  gap: 14px;
  padding: 22px 14px 80px; /* 하단 네비게이션과 겹치지 않도록 padding-bottom 조정 */
  background: transparent;
  color: var(--text-1);
}
.hero {
  display: grid;
  gap: 8px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.logo {
  width: 48px;
  height: 48px;
}
.logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.titles h1 {
  margin: 0;
  font-size: 22px;
}
.subtitle {
  font-size: 12.5px;
  color: var(--text-2);
}
.card {
  border-radius: 16px;
  padding: 12px;
}
.glass {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.03));
  border: 1px solid var(--border-1);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.22);
}
h2 {
  margin: 6px 2px 10px;
  font-size: 15px;
  font-weight: 700;
}
.actions {
  display: grid;
  gap: 8px;
}
.action {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-1);
  text-align: left;
}
.action .icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 18px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--border-1);
}
.action .txt {
  display: flex;
  flex-direction: column;
}
.action .txt strong {
  font-size: 14px;
}
.action .txt small {
  font-size: 11.5px;
  color: var(--text-2);
  margin-top: 4px;
}
.action .chev {
  margin-left: auto;
  font-size: 18px;
  color: #cbd3f7;
}
.weather-card {
  background: linear-gradient(160deg, #6b93b3, #4b799e);
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 8px 26px rgba(75, 121, 158, 0.3);
}
.weather-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.weather-main {
  display: flex;
  align-items: end;
  gap: 10px;
}
.loc {
  font-size: 13px;
  color: #e0f0ff;
}
.temp {
  font-size: 26px;
  font-weight: 800;
  color: #ffffff;
}
.cond {
  font-size: 13px;
  color: #e0f0ff;
}
.tip {
  margin: 0;
  font-size: 12.5px;
  color: #d1e9ff;
  text-align: right;
}
.hint {
  text-align: center;
  font-size: 12px;
  color: var(--text-2);
}

/* --- RecommendView 스타일(통합) --- */
.recommend-section.card {
  border-radius: 18px;
  padding: 18px 14px;
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  border: 1px solid #e5e7eb;
  color: #3a3a3a;
}
.recommend-subtitle {
  margin: 4px 0 0;
  font-size: 14px;
  color: #6b7280;
  margin-top: -4px;
  margin-bottom: 16px;
}
.recommend-section h2 {
  color: #1f2937;
  font-size: 18px;
  margin: 0 0 4px 0;
}
.recommend-section h3 {
  margin: 8px 0 4px;
  font-size: 14px;
  font-weight: 700;
  color: #4b5563;
}
.section-title {
  margin-bottom: 20px;
}
.select-group {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 20px;
}
.custom-select {
  position: relative;
  width: 100%;
}
.select-trigger {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 14px 16px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.04);
  cursor: pointer;
  color: #1f2937;
  text-align: left;
}
.select-trigger strong {
  font-weight: 700;
  font-size: 15px;
}
.select-trigger span {
  font-size: 14px;
  color: #6b7280;
}
.select-trigger .arrow {
  font-size: 10px;
  margin-left: 10px;
  color: #6b7280;
}
.select-options {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 10;
  margin-top: 6px;
  padding: 10px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #d1d5db;
  max-height: 200px;
  overflow-y: auto;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition:
    opacity 0.2s,
    transform 0.2s,
    visibility 0.2s;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}
.select-options.open {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}
.select-options button {
  display: block;
  width: 100%;
  text-align: left;
  padding: 8px 10px;
  border: none;
  background: transparent;
  color: #374151;
  font-size: 14px;
  border-radius: 8px;
  cursor: pointer;
}
.select-options button:hover {
  background: #f3f4f6;
}
.select-options button.active {
  background: #374151;
  color: #fff;
  font-weight: 600;
}
.button-row {
  display: flex;
  gap: 10px;
}
.primary {
  flex: 1;
  padding: 14px;
  border-radius: 12px;
  font-weight: 700;
  color: #ffffff;
  border: 0;
  background: #2f2f2f;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.18);
}
.secondary {
  flex: 1;
  padding: 14px;
  border-radius: 12px;
  font-weight: 700;
  color: #2f2f2f;
  border: 1px solid #2f2f2f;
  background: transparent;
}
.secondary:disabled {
  border-color: #cfcfcf;
  color: #9aa0a6;
  background: #efefef;
  cursor: not-allowed;
}
.result-card .head {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  margin-bottom: 12px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.item {
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  background: #f7f7f8;
}
.thumb {
  width: 100%;
  aspect-ratio: 1 / 1;
  background: #ffffff;
}
.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ph {
  display: grid;
  place-items: center;
  color: #9ca3af;
  font-size: 12px;
  height: 100%;
}
.meta {
  padding: 6px 8px;
  text-align: center;
}
.meta strong {
  display: block;
  font-size: 12px;
  color: #1f2937;
}
.meta small {
  font-size: 10px;
  color: #6b7280;
}
.hair-rec {
  padding: 10px 0 0;
  border-top: 1px solid #e5e7eb;
  margin-top: 12px;
}
.hair-rec p {
  font-size: 13px;
  color: #4b5563;
  margin: 0;
}
.warn {
  margin-top: 12px;
  font-size: 12px;
  color: #6b7280;
  text-align: center;
}
.favorite-btn {
  width: 100%;
  padding: 12px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 14px;
  margin-top: 16px;
}
.favorite-btn.add {
  color: #ffffff;
  border: 0;
  background: #2f2f2f;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
}
.favorite-btn.remove {
  color: #2f2f2f;
  border: 1px solid #2f2f2f;
  background: transparent;
}
.toast {
  position: fixed;
  left: 50%;
  bottom: 80px;
  transform: translateX(-50%) translateY(10px);
  background: #2f2f2f;
  color: #ffffff;
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  opacity: 0;
  transition: 0.2s ease;
  z-index: 9999;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.12);
}
.toast.show {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}
</style>
