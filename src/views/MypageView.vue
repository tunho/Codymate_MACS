<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const user = ref({
  nickname: '홍길동', // 기본값
  profileImageUrl: 'https://placehold.co/100x100/EFEFEF/333?text=User',
})

const userBodyInfo = ref<{ gender: string; height: number; weight: number } | null>(null)

onMounted(() => {
  // [수정] 신체 정보와 프로필 정보를 함께 불러옵니다.
  const savedBodyInfo = localStorage.getItem('userBodyInfo')
  if (savedBodyInfo) {
    userBodyInfo.value = JSON.parse(savedBodyInfo)
  }

  const savedProfile = localStorage.getItem('userProfile')
  if (savedProfile) {
    // 저장된 닉네임이 있으면 화면에 표시
    user.value.nickname = JSON.parse(savedProfile).nickname
  } else {
    // 저장된 닉네임이 없으면 (최초 접속 시) 현재 닉네임을 localStorage에 저장
    localStorage.setItem('userProfile', JSON.stringify({ nickname: user.value.nickname }))
  }
})

// --- (나머지 스크립트는 이전과 동일) ---
const serviceMenus = [
  { icon: '🏢', text: '고객센터' },
  { icon: '📢', text: '공지사항' },
  { icon: '📄', text: '약관 및 정책' },
]
const activityMenus = [{ icon: '👀', text: '오늘의 코디 추천' }]
const goToInfoEdit = () => {
  router.push('/profile/info-edit')
}
const goToAccountSettings = () => {
  router.push('/account-settings')
}
</script>

<template>
  <div class="mypage-container">
    <section class="profile-section">
      <div class="profile-image">
        <img :src="user.profileImageUrl" alt="Profile Image" />
      </div>
      <div class="profile-info">
        <div class="nickname-wrapper" @click="goToAccountSettings">
          <h2 class="nickname">{{ user.nickname }}</h2>
          <svg
            class="arrow-icon"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </div>
        <p v-if="userBodyInfo" class="body-info-display">
          {{ userBodyInfo.gender }} · {{ userBodyInfo.height }}cm · {{ userBodyInfo.weight }}kg
        </p>
        <button class="edit-profile-button" @click="goToInfoEdit">나의 스타일 정보 수정</button>
      </div>
    </section>
    <section class="menu-section">
      <h3 class="section-title">나의 활동</h3>
      <ul>
        <li v-for="menu in activityMenus" :key="menu.text">
          <span class="menu-icon">{{ menu.icon }}</span>
          <span class="menu-text">{{ menu.text }}</span>
          <span class="arrow">&gt;</span>
        </li>
      </ul>
    </section>
    <section class="menu-section">
      <h3 class="section-title">서비스 정보</h3>
      <ul>
        <li v-for="menu in serviceMenus" :key="menu.text">
          <span class="menu-icon">{{ menu.icon }}</span>
          <span class="menu-text">{{ menu.text }}</span>
          <span class="arrow">&gt;</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
/* 스타일 부분은 수정할 내용이 없습니다. */
.mypage-container {
  padding: 20px;
  padding-bottom: 100px;
  background-color: #f8f9fa;
}
.profile-section {
  display: flex;
  align-items: center;
  margin-bottom: 30px;
  background-color: #fff;
  padding: 20px;
  border-radius: 15px;
}
.profile-image {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 20px;
  flex-shrink: 0;
}
.profile-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.profile-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.nickname {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
}
.edit-profile-button {
  background: none;
  border: 1px solid #ddd;
  border-radius: 20px;
  padding: 6px 12px;
  font-size: 0.8rem;
  cursor: pointer;
  /* [수정] 위쪽 여백을 추가하여 버튼을 아래로 내립니다. */
  margin-top: 8px;
}
.menu-section {
  margin-bottom: 30px;
  background-color: #fff;
  border-radius: 15px;
  padding: 10px 20px;
}
.section-title {
  font-size: 1rem;
  font-weight: 600;
  color: #888;
  margin: 15px 0;
}
.menu-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
.menu-section li {
  display: flex;
  align-items: center;
  padding: 18px 0;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
}
.menu-section li:last-child {
  border-bottom: none;
}
.menu-icon {
  font-size: 1.2rem;
  margin-right: 15px;
}
.menu-text {
  flex-grow: 1;
  font-size: 1rem;
}
.arrow {
  color: #ccc;
  font-size: 1.5rem;
  font-weight: bold;
}
.body-info-display {
  font-size: 0.9rem;
  color: #888;
  /* [수정] 아래쪽 여백을 살짝 줄여 버튼과의 간격을 조정합니다. */
  margin: 8px 0 8px 0;
  padding: 5px 10px;
  background-color: #f5f5f5;
  border-radius: 8px;
}
.nickname-wrapper {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}
.arrow-icon {
  width: 24px;
  height: 24px;
  stroke: #ccc;
  stroke-width: 1.5;
}
</style>
