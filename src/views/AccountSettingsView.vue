<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 마이페이지에 있던 계정 관리 메뉴 데이터를 가져옵니다.
const accountMenus = [
  { icon: '👤', text: '닉네임 수정' },
  { icon: '📧', text: '대표 이메일 변경' },
  { icon: '📱', text: '휴대폰 번호 변경' },
  { icon: '💻', text: '로그인 기기 관리' },
  { icon: '🤝', text: '소셜 계정 연동' },
]

const handleMenuClick = (menuText: string) => {
  if (menuText === '닉네임 수정') {
    router.push('/account-settings/edit-nickname')
  } else {
    alert(`'${menuText}' 메뉴를 클릭했습니다.`)
  }
}
</script>

<template>
  <div class="account-settings-container">
    <h1 class="page-title">계정 관리</h1>

    <section class="menu-section">
      <ul>
        <li v-for="menu in accountMenus" :key="menu.text" @click="handleMenuClick(menu.text)">
          <span class="menu-icon">{{ menu.icon }}</span>
          <span class="menu-text">{{ menu.text }}</span>
          <span class="arrow">&gt;</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
/* MypageView.vue의 스타일과 통일성을 맞춥니다. */
.account-settings-container {
  padding: 20px;
  background-color: #f8f9fa;
  min-height: 100vh;
}

.page-title {
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 20px;
}

.menu-section {
  background-color: #fff;
  border-radius: 15px;
  padding: 10px 20px;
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
}
</style>
