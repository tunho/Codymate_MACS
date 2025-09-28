<script setup lang="ts">
import { RouterView } from 'vue-router'
import TheHeader from '@/components/TheHeader.vue' // [수정] TheHeader만 가져옵니다.
import TheBottomNav from '@/components/TheBottomNav.vue'
</script>

<template>
  <div class="app-container">
    <TheHeader /> <!-- [수정] TheSideMenu를 삭제하고 TheHeader만 사용합니다. -->
    <RouterView />
    <TheBottomNav />
  </div>
</template>

<style>
/* 앱 전체에 적용될 기본 스타일 */
#app {
  width: 100%;
  min-height: 100vh;
  background-color: #f8f9fa;
}

body, html {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  -webkit-tap-highlight-color: transparent;
}

.app-container {
  /* 상단 바 높이(60px)와 하단 네비게이션 높이를 고려하여 여백 추가 */
  padding-top: 60px;
  padding-bottom: 90px;
  box-sizing: border-box;
}
</style>

