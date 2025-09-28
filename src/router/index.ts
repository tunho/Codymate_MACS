import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },

    // --- 사이드 메뉴/하단 네비 경로들 ---
    {
      path: '/wardrobe',
      name: 'wardrobe',
      component: () => import('@/views/WardrobeView.vue'),
    },
    {
      path: '/mypage',
      name: 'mypage',
      component: () => import('@/views/MypageView.vue'),
    },
    {
      path: '/profile/edit',
      name: 'profile-edit',
      component: () => import('../views/ProfileEditView.vue'),
    },
    {
      path: '/clothing/add',
      name: 'clothing-add',
      component: () => import('../views/ClothingAddView.vue'),
    },
    {
      path: '/community',
      name: 'community',
      component: () => import('@/views/CommunityView.vue'),
    },

    // ✅ RecommendView 추가
    {
      path: '/recommend',
      name: 'recommend',
      component: () => import('@/views/RecommendView.vue'),
    },
    {
      path: '/community/write',
      name: 'community-write',
      component: () => import('@/views/PostWriteView.vue'),
    },

    {
      path: '/account-settings',
      name: 'account-settings',
      component: () => import('@/views/AccountSettingsView.vue'),
    },
    {
      path: '/account-settings/edit-nickname',
      name: 'edit-nickname',
      component: () => import('@/views/NicknameEditView.vue'),
    },

    {
      path: '/profile/info-edit',
      name: 'info-edit',
      component: () => import('@/views/InfoEditView.vue'), // TODO: 나중에 ProfileEditView.vue로 변경
    },

    {
      path: '/community/pick-image',
      name: 'community-pick-image',
      component: () => import('@/views/WardrobeImagePickerView.vue'),
    },

    {
      path: '/community/:id',
      name: 'community-detail',
      component: () => import('@/views/CommunityDetailView.vue'),
      props: true,
    },
  ],
})

export default router
