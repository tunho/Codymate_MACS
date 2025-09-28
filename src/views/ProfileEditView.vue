<script setup lang="ts">
import { ref } from 'vue';

// 사용자 프로필 데이터를 저장할 ref 변수
const gender = ref('');
const age = ref<number | null>(null);
const preferredStyles = ref<string[]>([]);

// 선택 가능한 스타일 목록
const styleOptions = ['캐주얼', '스트릿', '미니멀', '클래식', '고프코어', '모던', '빈티지'];

// 스타일 선택/해제 토글 함수
const toggleStyle = (style: string) => {
  const index = preferredStyles.value.indexOf(style);
  if (index === -1) {
    preferredStyles.value.push(style);
  } else {
    preferredStyles.value.splice(index, 1);
  }
};

// 프로필 저장 함수 (현재는 콘솔에 로그만 출력)
const saveProfile = () => {
  if (!gender.value || !age.value || preferredStyles.value.length === 0) {
    alert('모든 항목을 입력하거나 선택해주세요.');
    return;
  }
  console.log('Profile Saved:', {
    gender: gender.value,
    age: age.value,
    styles: preferredStyles.value,
  });
  alert('프로필이 저장되었습니다!');
  // TODO: router.push('/mypage') 등으로 페이지 이동 로직 추가
};
</script>

<template>
  <div class="profile-edit-container">
    <h1 class="page-title">취향 작성</h1>
    <p class="page-subtitle">정확한 추천을 위해 정보를 입력해주세요.</p>

    <!-- 성별 선택 -->
    <section class="form-section">
      <h2 class="section-title">성별</h2>
      <div class="options-group">
        <button :class="{ selected: gender === 'male' }" @click="gender = 'male'" class="option-button">
          👨 남성
        </button>
        <button :class="{ selected: gender === 'female' }" @click="gender = 'female'" class="option-button">
          👩 여성
        </button>
      </div>
    </section>

    <!-- 나이 입력 -->
    <section class="form-section">
      <h2 class="section-title">나이</h2>
      <input type="number" v-model="age" placeholder="나이를 숫자로 입력하세요" class="text-input" />
    </section>

    <!-- 선호 스타일 선택 -->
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
          {{ style }}
        </button>
      </div>
    </section>

    <!-- 저장 버튼 -->
    <div class="footer">
      <button @click="saveProfile" class="save-button">저장하기</button>
    </div>
  </div>
</template>

<style scoped>
.profile-edit-container {
  padding: 20px;
  padding-bottom: 100px; /* 저장 버튼에 가려지지 않도록 여유 공간 */
}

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
}

.options-group {
  display: flex;
  gap: 10px;
}

.option-button {
  flex: 1;
  padding: 15px;
  font-size: 1rem;
  border: 1px solid #ddd;
  border-radius: 10px;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.option-button.selected {
  background-color: #333;
  color: #fff;
  border-color: #333;
}

.text-input {
  width: 100%;
  padding: 15px;
  font-size: 1rem;
  border: 1px solid #ddd;
  border-radius: 10px;
  box-sizing: border-box;
}

.text-input:focus {
  outline: none;
  border-color: #333;
  box-shadow: 0 0 0 2px rgba(51, 51, 51, 0.1);
}

.style-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.style-tag {
  padding: 10px 18px;
  font-size: 0.9rem;
  border: 1px solid #ddd;
  border-radius: 20px;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.style-tag.selected {
  background-color: #333;
  color: #fff;
  border-color: #333;
}

.footer {
  position: fixed;
  bottom: 80px; /* 하단 네비게이션바 바로 위 */
  left: 0;
  right: 0;
  padding: 0 20px 20px;
  background: linear-gradient(to top, white 70%, rgba(255, 255, 255, 0));
}

.save-button {
  width: 100%;
  padding: 18px;
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
  background-color: #2196F3; /* 포인트 컬러 */
  border: none;
  border-radius: 12px;
  cursor: pointer;
  box-shadow: 0 4px 20px rgba(33, 150, 243, 0.4);
  transition: all 0.2s ease;
}

.save-button:hover {
  transform: translateY(-2px);
}
</style>
