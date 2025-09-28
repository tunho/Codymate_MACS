<template>
  <div>
    <!-- 상단 바 -->
    <header class="app-header">
      <!-- [수정] 메뉴 버튼 SVG 아이콘 교체 -->
      <button @click="toggleMenu" class="menu-button">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
          />
        </svg>
      </button>

      <!-- 로고 -->
      <div class="logo-container">
        <img :src="logoUrl" alt="코디메이트 로고" class="logo" />
      </div>
    </header>

    <!-- 사이드 메뉴 (기존 TheSideMenu.vue의 내용) -->
    <div v-if="isMenuOpen" @click="closeMenu" class="menu-backdrop"></div>
    <aside class="side-menu" :class="{ 'is-open': isMenuOpen }">
      <header class="side-menu-header">
        <span class="header-title">메뉴</span>
        <button class="header-close" @click="closeMenu" aria-label="닫기">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </header>
      <nav>
        <ul>
          <li v-for="item in menuItems" :key="item.name">
            <RouterLink :to="item.path" @click="closeMenu">{{ item.name }}</RouterLink>
          </li>
        </ul>
      </nav>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import logoUrl from '@/assets/코디메이트로고.png'

// --- TheSideMenu.vue에서 가져온 스크립트 ---
const isMenuOpen = ref(false)

const menuItems = [
  { name: '마이페이지', path: '/mypage' },
  { name: '취향 등록', path: '/profile/edit' },
  { name: '커뮤니티', path: '/community' },
  { name: '코디 추천', path: '/recommend' },
  { name: '내 옷장 보기', path: '/wardrobe' },
]

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
}
const closeMenu = () => {
  isMenuOpen.value = false
}
</script>

<style scoped>
/* --- 상단 바 스타일 --- */
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  display: flex;
  justify-content: space-between; /* 양쪽 정렬 */
  align-items: center;
  padding: 0 20px; /* 좌우 여백 */
  background-color: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  z-index: 1000;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.menu-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
  color: #333;
  /* [추가] Y축(세로)으로 3px만큼 아래로 이동 */
  transform: translateY(3px);
}

.logo-container {
  position: absolute; /* 로고를 중앙에 절대 배치 */
  left: 50%;
  transform: translateX(-50%);
  height: 100%;
  display: flex;
  align-items: center;
}

.logo {
  height: 36px;
  width: auto;
}

/* --- 사이드 메뉴 스타일 (기존 TheSideMenu.vue) --- */
.menu-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1999;
  transition: opacity 0.3s ease;
}

.side-menu {
  position: fixed;
  top: 0;
  left: 0;
  width: 280px;
  height: 100%;
  transform: translateX(-100%);
  transition: transform 0.3s ease-in-out;
  z-index: 2000;
  background: #ffffff;
  border-right: 1px solid #e0e0e0;
}

.side-menu.is-open {
  transform: translateX(0);
}

.side-menu-header {
  height: 64px;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e0e0e0;
}

.header-title {
  font-size: 16px;
  font-weight: 700;
}

.header-close {
  background: none;
  border: none;
  padding: 6px;
  cursor: pointer;
}

.side-menu ul {
  list-style: none;
  padding: 20px;
  margin: 0;
}

.side-menu li a {
  display: block;
  padding: 15px 10px;
  color: #333;
  text-decoration: none;
  font-size: 1.1rem;
  font-weight: 500;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.side-menu li a:hover {
  background-color: #f5f5f5;
}
</style>
