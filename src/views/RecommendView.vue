<template>
  <main class="rec">
    <!-- 타이틀 -->
    <section class="hero">
      <div class="titles">
        <h1>코디 추천</h1>
        <p>원하는 스타일과 일정을 고르면 내 옷장에서 자동으로 코디해드려요.</p>
      </div>
    </section>

    <!-- 카드 먼저 배치 -->
    <section class="glass card">
      <h2 class="section-title">컨셉 및 조건 선택</h2>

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
    <section v-if="outfit" class="glass card result-card">
      <div class="head">
        <h2>추천 코디</h2>
      </div>

      <div class="grid">
        <div v-for="(item, key) in outfit" :key="key" class="item">
          <div class="thumb">
            <img v-if="item?.imageUrl" :src="item.imageUrl" :alt="key" />
            <div v-else class="ph">없음</div>
          </div>
          <div class="meta">
            <strong>{{ key }}</strong>
            <small v-if="item">{{ item.style }} · {{ item.color }}</small>
            <small v-else>아이템 없음</small>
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

      <button :class="['favorite-btn', isFavorite ? 'remove' : 'add']" @click="toggleFavorite">
        {{ isFavorite ? '즐겨찾기에서 제거' : '★ 즐겨찾기에 담기' }}
      </button>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useClothesStore } from '@/stores/clothes'
import type { ClothItem, ClothType, Favorite } from '@/stores/clothes'

const store = useClothesStore()
const router = useRouter()

const styleConcept = ref<string>('casual')
const scheduleConcept = ref<string>('school')
const weatherConcept = ref<string>('sunny')
const outfit = ref<Partial<Record<ClothType, ClothItem>> | null>(null)
const isFavorite = ref(false)
const currentOutfitId = ref<string | null>(null)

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
  { value: 'goth', label: '고스' },
  { value: 'punk', label: '펑크' },
  { value: 'bohemian', label: '보헤미안' },
  { value: 'romantic', label: '로맨틱' },
  { value: 'feminine', label: '페미닌' },
  { value: 'country', label: '컨트리' },
  { value: 'western', label: '웨스턴' },
  { value: 'military', label: '밀리터리' },
  { value: 'resort', label: '리조트' },
  { value: 'luxury', label: '럭셔리' },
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

const parts: ClothType[] = ['상의', '하의', '신발', '아우터', '가방', '악세서리']

function pickRandom<T>(arr: T[]): T | undefined {
  if (!arr.length) return undefined
  return arr[Math.floor(Math.random() * arr.length)]
}

function toggleDropdown(type: 'style' | 'schedule' | 'weather') {
  isStyleOpen.value = type === 'style' ? !isStyleOpen.value : false
  isScheduleOpen.value = type === 'schedule' ? !isScheduleOpen.value : false
  isWeatherOpen.value = type === 'weather' ? !isWeatherOpen.value : false
}

function selectConcept(type: 'style' | 'schedule' | 'weather', value: string) {
  if (type === 'style') {
    styleConcept.value = value
    isStyleOpen.value = false
  } else if (type === 'schedule') {
    scheduleConcept.value = value
    isScheduleOpen.value = false
  } else if (type === 'weather') {
    weatherConcept.value = value
    isWeatherOpen.value = false
  }
}

function buildOutfit() {
  const styleTag = conceptMap[styleConcept.value]?.split('/')[0].trim() || ''
  const res: Partial<Record<ClothType, ClothItem>> = {}

  for (const p of parts) {
    const byConcept = store.clothes.filter((c) => c.type === p && c.style.includes(styleTag))
    const allOfType = store.clothes.filter((c) => c.type === p)
    res[p] = pickRandom(byConcept.length ? byConcept : allOfType)
  }
  outfit.value = res
  currentOutfitId.value = String(Date.now())
  isFavorite.value = false
}

onMounted(() => {
  buildOutfit() // 페이지 로드 시 자동 추천 실행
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
  const weather = weatherConcept.value

  if (weather === 'rain' || weather === 'snow' || weather === 'fog') {
    return '습하거나 젖기 쉬운 날씨입니다. 모자나 비니를 활용하거나, 깔끔하게 묶는 포니테일, 또는 잘 풀리지 않는 숏컷을 추천합니다.'
  }

  if (style === 'formal' || style === 'classic' || style === 'businessCasual') {
    return '깔끔하게 정돈된 포마드, 리젠트 컷 혹은 우아한 로우 번(Low Bun)을 추천합니다.'
  } else if (style === 'sporty' || style === 'outdoor') {
    return '활동적인 포니테일, 캡모자와 잘 어울리는 스타일 혹은 짧은 크롭컷을 추천합니다.'
  } else if (style === 'romantic' || style === 'feminine') {
    return '자연스러운 웨이브의 C컬 펌이나 뱅 스타일, 또는 반묶음이 잘 어울립니다.'
  } else if (style === 'street' || style === 'hiphop') {
    return '자유로운 느낌의 브레이즈, 비니나 버킷햇과 매치할 수 있는 스타일을 추천합니다.'
  } else if (style === 'minimal' || style === 'modern') {
    return '군더더기 없는 단정한 단발, 혹은 깔끔하게 빗어 넘긴 슬릭백 스타일을 추천합니다.'
  }
  return '자연스러운 텍스처를 살린 내추럴 스타일이나 가벼운 볼륨펌을 추천합니다.'
})

function toggleFavorite() {
  if (!outfit.value) return
  if (isFavorite.value) {
    store.removeFavorite(currentOutfitId.value!)
    isFavorite.value = false
    toast('즐겨찾기에서 제거했어요.')
  } else {
    saveFavoriteAction()
  }
}

function saveFavoriteAction() {
  if (!outfit.value || !currentOutfitId.value) return

  const idMap: Partial<Record<ClothType, string>> = {}
  for (const p of parts) {
    const it = outfit.value[p]
    if (it) idMap[p] = it.id
  }
  const name = prompt('즐겨찾기 이름을 입력하세요 (선택)') || new Date().toLocaleString()

  const fav: Favorite = {
    id: currentOutfitId.value,
    name,
    concept: styleConcept.value,
    schedule: scheduleConcept.value,
    weather: weatherConcept.value,
    createdAt: Date.now(),
    itemIds: idMap,
  }
  store.addFavorite(fav)
  isFavorite.value = true
  toast(`"${name}" 코디를 즐겨찾기에 저장했어요.`)
  router.push('/favorites')
}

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
</script>

<style scoped>
/* ---------------------------------------------------- */
/* 기능 동일, 팔레트만 화이트 & 그레이로 변경 */
/* ---------------------------------------------------- */
.rec {
  min-height: 100dvh;
  padding: 18px 14px 80px;
  display: grid;
  gap: 1px; /* 원래 14px → 6px 정도로 줄이기 */
  color: #3a3a3a;
  background-color: #f6f7f9;
  background-image:
    radial-gradient(800px 500px at 90% -10%, rgba(209, 213, 219, 0.5), transparent 60%),
    radial-gradient(600px 600px at -10% 100%, rgba(156, 163, 175, 0.4), transparent 60%);
}

.titles {
  text-align: left;
}
.titles h1 {
  color: #1f1f1f;
  margin: 0;
  font-size: 24px;
  font-weight: 700;
}
.titles p {
  margin: 4px 0 0;
  font-size: 14px;
  color: #6b7280;
}

.card {
  border-radius: 18px;
  padding: 18px 14px;
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  border: 1px solid #e5e7eb;
}

h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
}
h3 {
  margin: 8px 0 4px;
  font-size: 14px;
  font-weight: 700;
  color: #4b5563;
}

.hero {
  padding: 8px 0; /* 위아래 여백 최소화 */
  margin-bottom: 8px; /* 다음 섹션과의 간격만 적당히 */
}

/* -------------------------- Spacing: h2 ↔ selects (일정하고 넓게) */
.section-title {
  margin-bottom: 20px;
} /* h2 아래 여백 = 버튼 간격과 동일 */
.select-group {
  display: flex;
  flex-direction: column;
  gap: 20px; /* 버튼들 사이 간격(균일) */
  margin-bottom: 20px; /* 버튼 블록과 아래 버튼행 간격 */
}

/* -------------------------- Select */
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
.select-trigger:focus-visible {
  outline: 2px solid rgba(156, 163, 175, 0.5);
  outline-offset: 2px;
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

/* -------------------------- Buttons */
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
  transition:
    transform 0.08s ease,
    box-shadow 0.2s ease,
    background 0.2s ease;
}
.primary:hover {
  background: #1e1e1e;
}
.primary:active {
  transform: translateY(1px);
}
.primary:focus-visible {
  outline: 2px solid rgba(156, 163, 175, 0.5);
  outline-offset: 2px;
}

.secondary {
  flex: 1;
  padding: 14px;
  border-radius: 12px;
  font-weight: 700;
  color: #2f2f2f;
  border: 1px solid #2f2f2f;
  background: transparent;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease;
}
.secondary:hover {
  background: #f3f4f6;
}
.secondary:disabled {
  border-color: #cfcfcf;
  color: #9aa0a6;
  background: #efefef;
  cursor: not-allowed;
  box-shadow: none;
}

/* -------------------------- Result / Grid */
.result-card {
  padding: 16px 14px;
}
.head {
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
  display: block;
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

/* -------------------------- Hair rec */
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

/* -------------------------- Note / Toast */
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
  transition:
    transform 0.08s ease,
    box-shadow 0.2s ease,
    background 0.2s ease,
    color 0.2s ease;
}
.favorite-btn.add {
  color: #ffffff;
  border: 0;
  background: #2f2f2f;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
}
.favorite-btn.add:hover {
  background: #1e1e1e;
}
.favorite-btn.add:active {
  transform: translateY(1px);
}

.favorite-btn.remove {
  color: #2f2f2f;
  border: 1px solid #2f2f2f;
  background: transparent;
}
.favorite-btn.remove:hover {
  background: #f3f4f6;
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
