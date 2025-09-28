<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// --- 모달 상태 및 데이터 ---
const isBodyShapeModalVisible = ref(false)
const isBoneShapeModalVisible = ref(false)
const isEtcModalVisible = ref(false)
const etcStyleInput = ref('')

const openBodyShapeModal = () => (isBodyShapeModalVisible.value = true)
const closeBodyShapeModal = () => (isBodyShapeModalVisible.value = false)
const openBoneShapeModal = () => (isBoneShapeModalVisible.value = true)
const closeBoneShapeModal = () => (isBoneShapeModalVisible.value = false)

const openEtcModal = () => (isEtcModalVisible.value = true)
const closeEtcModal = () => {
  isEtcModalVisible.value = false
  etcStyleInput.value = ''
}
const saveEtcStyle = () => {
  console.log('기타 의견:', etcStyleInput.value)
  alert('소중한 의견 감사합니다. 빠른 시일 내에 적용하도록 노력하겠습니다.')
  closeEtcModal()
}

// --- 데이터 ---
const bodyShapeDescriptions = [
  { name: '슬림', description: '전체적으로 뼈대가 가늘고 마른 체형' },
  { name: '보통', description: '전체적으로 균형이 잡힌 표준적인 체형' },
  { name: '근육형', description: '지방이 적고 근육이 발달한 탄탄한 체형' },
  { name: '상체비만', description: '어깨, 가슴 등 상체가 하체에 비해 발달한 체형' },
  { name: '하체비만', description: '엉덩이, 허벅지 등 하체가 상체에 비해 발달한 체형' },
  { name: '역삼각형', description: '넓은 어깨와 잘록한 허리를 가진 체형' },
  { name: '직사각형', description: '어깨, 허리, 골반의 너비가 비슷한 일자형 체형' },
]
const boneShapeDescriptions = [
  { name: '내추럴', description: '뼈와 관절이 발달하고 프레임이 느껴지는 타입' },
  { name: '웨이브', description: '뼈가 가늘고 몸의 라인이 부드러운 곡선인 타입' },
  { name: '스트레이트', description: '몸에 입체감이 있고 탄력이 느껴지는 타입' },
]

const styleOptions = ['캐주얼', '스트릿', '미니멀', '클래식', '고프코어', '모던', '빈티지']
const preferredStyles = ref<string[]>([])
const toggleStyle = (style: string) => {
  const index = preferredStyles.value.indexOf(style)
  if (index === -1) {
    preferredStyles.value.push(style)
  } else {
    preferredStyles.value.splice(index, 1)
  }
}
const bodyInfo = ref({
  age: 25,
  height: 175,
  weight: 68,
  gender: '남성',
  shape: '보통',
  boneShape: '내추럴',
})
const bodyShapeOptions = ['슬림', '보통', '근육형', '상체비만', '하체비만', '역삼각형', '직사각형']
const boneShapeOptions = ['내추럴', '웨이브', '스트레이트']
const saveAndGoBack = () => {
  localStorage.setItem('userBodyInfo', JSON.stringify(bodyInfo.value))

  console.log('저장된 정보:', bodyInfo.value)
  alert('신체 정보가 저장되었습니다!')
  router.back()
}
</script>

<template>
  <div class="body-info-edit-container">
    <div v-if="isBodyShapeModalVisible" class="modal-overlay" @click="closeBodyShapeModal">
      <div class="modal-content" @click.stop>
        <h3 class="modal-title">체형 안내</h3>
        <ul>
          <li v-for="item in bodyShapeDescriptions" :key="item.name">
            <strong>{{ item.name }}</strong
            >: {{ item.description }}
          </li>
        </ul>
        <button class="modal-close-button" @click="closeBodyShapeModal">닫기</button>
      </div>
    </div>
    <div v-if="isBoneShapeModalVisible" class="modal-overlay" @click="closeBoneShapeModal">
      <div class="modal-content" @click.stop>
        <h3 class="modal-title">골격 안내</h3>
        <ul>
          <li v-for="item in boneShapeDescriptions" :key="item.name">
            <strong>{{ item.name }}</strong
            >: {{ item.description }}
          </li>
        </ul>
        <button class="modal-close-button" @click="closeBoneShapeModal">닫기</button>
      </div>
    </div>
    <div v-if="isEtcModalVisible" class="modal-overlay" @click="closeEtcModal">
      <div class="modal-content" @click.stop>
        <h3 class="modal-title">선호 스타일 제안</h3>
        <p class="modal-subtitle">원하는 스타일을 자유롭게 적어주세요.</p>
        <textarea v-model="etcStyleInput" class="modal-textarea"></textarea>
        <div class="modal-button-group">
          <button class="modal-cancel-button" @click="closeEtcModal">취소</button
          ><button class="modal-save-button" @click="saveEtcStyle">저장</button>
        </div>
      </div>
    </div>

    <h1 class="page-title">내 신체 정보 수정</h1>
    <p class="page-subtitle">정확한 추천을 위해 정보를 업데이트해주세요.</p>

    <section class="form-section">
      <h2 class="section-title">나이</h2>
      <div class="age-control">
        <button @click="bodyInfo.age > 0 ? bodyInfo.age-- : 0">-</button
        ><span>{{ bodyInfo.age }} 세</span><button @click="bodyInfo.age++">+</button>
      </div>
    </section>
    <section class="form-section">
      <h2 class="section-title">성별</h2>
      <div class="gender-control">
        <button :class="{ selected: bodyInfo.gender === '남성' }" @click="bodyInfo.gender = '남성'">
          👨 남성</button
        ><button
          :class="{ selected: bodyInfo.gender === '여성' }"
          @click="bodyInfo.gender = '여성'"
        >
          👩 여성
        </button>
      </div>
    </section>
    <section class="form-section">
      <div class="slider-header">
        <h2 class="section-title">키 (cm)</h2>
        <span class="slider-value">{{ bodyInfo.height }} cm</span>
      </div>
      <input type="range" min="130" max="220" v-model="bodyInfo.height" class="slider" />
    </section>
    <section class="form-section">
      <div class="slider-header">
        <h2 class="section-title">몸무게 (kg)</h2>
        <span class="slider-value">{{ bodyInfo.weight }} kg</span>
      </div>
      <input type="range" min="30" max="150" v-model="bodyInfo.weight" class="slider" />
    </section>
    <section class="form-section">
      <div class="section-header">
        <h2 class="section-title">체형</h2>
        <button class="info-button" @click="openBodyShapeModal">ⓘ</button>
      </div>
      <div class="shape-control">
        <button
          v-for="shape in bodyShapeOptions"
          :key="shape"
          :class="{ selected: bodyInfo.shape === shape }"
          @click="bodyInfo.shape = shape"
          class="shape-tag"
        >
          {{ shape }}
        </button>
      </div>
    </section>
    <section class="form-section">
      <div class="section-header">
        <h2 class="section-title">골격</h2>
        <button class="info-button" @click="openBoneShapeModal">ⓘ</button>
      </div>
      <div class="shape-control">
        <button
          v-for="shape in boneShapeOptions"
          :key="shape"
          :class="{ selected: bodyInfo.boneShape === shape }"
          @click="bodyInfo.boneShape = shape"
          class="shape-tag"
        >
          {{ shape }}
        </button>
      </div>
    </section>
    <section class="form-section">
      <h2 class="section-title">선호 스타일 <small>(중복 선택 가능)</small></h2>
      <div class="style-grid">
        <button
          v-for="style in styleOptions"
          :key="style"
          :class="{ selected: preferredStyles.includes(style) }"
          @click="toggleStyle(style)"
          class="style-tag"
        >
          {{ style }}</button
        ><button class="style-tag" @click="openEtcModal">기타</button>
      </div>
    </section>

    <div class="footer">
      <button @click="saveAndGoBack" class="save-button">저장하기</button>
    </div>
  </div>
</template>

<style scoped>
/* [수정] 전체 컨테이너의 하단 여백 조정 */
.body-info-edit-container {
  padding: 20px;
  padding-bottom: 20px; /* 하단 여백을 줄여서 버튼과 가깝게 */
}

/* --- (기존 스타일 대부분 유지) --- */
.page-title {
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 8px;
}
.page-subtitle {
  font-size: 1rem;
  color: #666;
  margin-bottom: 40px;
}
.form-section {
  margin-bottom: 35px;
}
.section-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 15px;
}
.section-title small {
  font-weight: 400;
  color: #888;
  font-size: 1rem;
}
.age-control {
  display: flex;
  align-items: center;
  gap: 10px;
  background-color: #f8f9fa;
  padding: 10px;
  border-radius: 12px;
}
.age-control span {
  flex-grow: 1;
  text-align: center;
  font-size: 1.1rem;
  font-weight: 500;
}
.age-control button {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  border: 1px solid #ddd;
  background-color: #fff;
  font-size: 1.5rem;
  cursor: pointer;
}
.gender-control {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.gender-control button {
  padding: 20px;
  font-size: 1.1rem;
  border: 1px solid #ddd;
  border-radius: 12px;
  background-color: #f8f9fa;
  cursor: pointer;
  transition: all 0.2s ease;
}
.gender-control button.selected {
  background-color: #333;
  color: #fff;
  border-color: #333;
}
.slider-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.slider-header .section-title {
  margin-bottom: 0;
}
.slider-value {
  font-size: 1rem;
  font-weight: 500;
  color: #333;
}
.slider {
  width: 100%;
  margin-top: 15px;
  -webkit-appearance: none;
  appearance: none;
  height: 8px;
  background: #f0f0f0;
  border-radius: 5px;
  outline: none;
}
.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 22px;
  height: 22px;
  background: #2196f3;
  cursor: pointer;
  border-radius: 50%;
}
.slider::-moz-range-thumb {
  width: 22px;
  height: 22px;
  background: #2196f3;
  cursor: pointer;
  border-radius: 50%;
}
.shape-control,
.style-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.shape-tag,
.style-tag {
  padding: 10px 18px;
  font-size: 0.9rem;
  border: 1px solid #ddd;
  border-radius: 20px;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.2s ease;
}
.shape-tag.selected,
.style-tag.selected {
  background-color: #333;
  color: #fff;
  border-color: #333;
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.section-header .section-title {
  margin-bottom: 15px;
}
.info-button {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid #ccc;
  background-color: #fff;
  color: #888;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}
.info-button:hover {
  background-color: #f0f0f0;
  border-color: #aaa;
}
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}
.modal-content {
  background-color: #fff;
  padding: 25px;
  border-radius: 15px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
}
.modal-title {
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 1.3rem;
}
.modal-content ul {
  padding-left: 0;
  list-style: none;
  margin-bottom: 25px;
}
.modal-content li {
  margin-bottom: 12px;
  font-size: 0.95rem;
  line-height: 1.5;
}
.modal-content li strong {
  display: inline-block;
  min-width: 70px;
  font-weight: 600;
}
.modal-close-button {
  width: 100%;
  padding: 12px;
  font-size: 1rem;
  font-weight: 600;
  color: #555;
  background-color: #f0f0f0;
  border: 1px solid #ddd;
  border-radius: 10px;
  cursor: pointer;
}
.modal-subtitle {
  margin-top: -15px;
  margin-bottom: 20px;
  font-size: 0.9rem;
  color: #888;
}
.modal-textarea {
  width: 100%;
  min-height: 100px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
  resize: vertical;
  font-size: 1rem;
  box-sizing: border-box;
}
.modal-button-group {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}
.modal-cancel-button,
.modal-save-button {
  flex: 1;
  padding: 12px;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 10px;
  border: none;
  cursor: pointer;
}
.modal-cancel-button {
  background-color: #f0f0f0;
  border: 1px solid #ddd;
  color: #555;
}
.modal-save-button {
  background-color: #2196f3;
  color: #fff;
}

/* [수정] 하단 저장 버튼 스타일 */
.footer {
  /* position: fixed 관련 속성 모두 제거 */
  padding-top: 15px; /* 마지막 섹션과의 간격 */
}

.save-button {
  width: 100%;
  padding: 18px;
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
  background-color: #2196f3;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  box-shadow: 0 4px 20px rgba(33, 150, 243, 0.4);
}
</style>
