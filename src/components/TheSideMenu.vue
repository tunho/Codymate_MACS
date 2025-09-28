<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useScrollHide } from '@/composables/useScrollHide'

const isMenuOpen = ref(false)
const { isHidden } = useScrollHide({ threshold: 8, idleDelay: 400 })

const menuItems = [
  { name: '마이페이지', path: '/mypage' },
  { name: '취향 등록', path: '/profile/info-edit' },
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

<template>
  <div>
    <button
      @click="toggleMenu"
      class="menu-button"
      :class="{ 'is-hide': (isHidden && !isMenuOpen) || isMenuOpen }"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <line x1="4" x2="20" y1="12" y2="12" />
        <line x1="4" x2="20" y1="6" y2="6" />
        <line x1="4" x2="20" y1="18" y2="18" />
      </svg>
    </button>

    <div v-if="isMenuOpen" @click="closeMenu" class="menu-backdrop"></div>

    <aside class="side-menu" :class="{ 'is-open': isMenuOpen }">
      <header class="side-menu-header">
        <div class="header-left">
          <span class="header-title">메뉴</span>
        </div>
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

<style scoped>
.menu-button {
  position: fixed;
  top: 20px;
  left: 20px;
  /* [수정] z-index 값을 매우 높게 설정 */
  z-index: 2001;
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
  color: #333;

  transition:
    transform 0.28s ease,
    opacity 0.28s ease;
}

.menu-button.is-hide {
  transform: translateY(-120%);
  opacity: 0;
  pointer-events: none;
}

.menu-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  /* [수정] z-index 값을 높게 설정 */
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
  /* [수정] z-index 값을 backdrop보다 높게, 최상위로 설정 */
  z-index: 2000;
  padding-top: 64px; /* 헤더 높이만큼 안쪽 여백 추가 */
  box-sizing: border-box;

  /* [수정] 배경을 흰색으로 변경하고 글래스모피즘 효과 제거 */
  background: #ffffff;
  border-right: 1px solid #e0e0e0; /* 경계선 색상 조정 */
}

.side-menu-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 64px;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  /* [수정] 배경을 흰색으로 변경하고 글래스모피즘 효과 제거 */
  background: #ffffff;
  border-bottom: 1px solid #e0e0e0; /* 경계선 색상 조정 */
}

.side-menu.is-open {
  transform: translateX(0);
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
  background-color: #f5f5f5; /* 흰색 배경에 어울리게 호버 색상 변경 */
}

/* [수정] 다크모드일 때도 흰색 배경 유지 및 가독성 확보 */
@media (prefers-color-scheme: dark) {
  .side-menu {
    background: #ffffff;
    border-right: 1px solid #e0e0e0;
  }
  .side-menu-header {
    background: #ffffff;
    border-bottom: 1px solid #e0e0e0;
  }
  .header-title {
    color: #222; /* 흰 배경에 맞게 글자색 변경 */
  }
  .header-close {
    color: #333; /* 흰 배경에 맞게 글자색 변경 */
  }
  .side-menu li a {
    color: #333;
  }
}

.header-title {
  font-size: 16px;
  font-weight: 700;
  color: #222;
}

.header-close {
  background: none;
  border: none;
  padding: 6px;
  cursor: pointer;
  color: #333;
}
</style>
