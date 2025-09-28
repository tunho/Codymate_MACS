<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useScrollHide } from '../composables/useScrollHide'

const { isHidden } = useScrollHide({ threshold: 8, idleDelay: 400 })
// 네비게이션 아이템 목록
const navItems = [
  { name: '홈', path: '/', icon: 'home' },
  { name: '옷장', path: '/wardrobe', icon: 'wardrobe' },
  { name: '커뮤니티', path: '/community', icon: 'community' },
  { name: '마이', path: '/mypage', icon: 'mypage' },
]
</script>

<template>
  <nav class="bottom-nav" :class="{ 'is-hide': isHidden }">
    <RouterLink
      v-for="item in navItems"
      :key="item.name"
      :to="item.path"
      class="nav-item"
      active-class="active"
    >
      <svg
        v-if="item.icon === 'home'"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>

      <svg
        v-if="item.icon === 'wardrobe'"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2Z" />
        <path d="M10 9.5v5" />
        <path d="M14 9.5v5" />
        <path d="M2 15h20" />
      </svg>

      <svg
        v-if="item.icon === 'community'"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
      </svg>

      <svg
        v-if="item.icon === 'mypage'"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>

      <span class="nav-text">{{ item.name }}</span>
    </RouterLink>
  </nav>
</template>
<style scoped>
.bottom-nav {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: calc(100% - 40px);
  max-width: 500px;
  height: 65px;
  display: flex;
  justify-content: space-around;
  align-items: center;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.1);
  z-index: 1000;

  /* 애니메이션 */
  transition:
    transform 0.28s ease,
    opacity 0.28s ease;
}

.bottom-nav.is-hide {
  transform: translate(-50%, 140%);
  opacity: 0;
  pointer-events: none;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: #888;
  transition: color 0.3s ease;
  flex: 1;
}
.nav-item svg {
  margin-bottom: 4px;
}
.nav-text {
  font-size: 12px;
  font-weight: 500;
}
.nav-item.active {
  color: #1a1a1a;
  font-weight: 700;
}
</style>
