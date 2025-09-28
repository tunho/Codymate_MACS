<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const nickname = ref('')

// 페이지가 열릴 때, 브라우저에 저장된 현재 닉네임을 불러옵니다.
onMounted(() => {
  const savedProfile = localStorage.getItem('userProfile')
  if (savedProfile) {
    nickname.value = JSON.parse(savedProfile).nickname || ''
  }
})

// 닉네임 저장 함수
const saveNickname = () => {
  if (!nickname.value.trim()) {
    alert('닉네임을 입력해주세요.')
    return
  }

  // 기존 프로필 정보를 불러와 닉네임만 업데이트
  const savedProfile = localStorage.getItem('userProfile')
  const profileData = savedProfile ? JSON.parse(savedProfile) : {}
  profileData.nickname = nickname.value

  // 업데이트된 정보를 다시 localStorage에 저장
  localStorage.setItem('userProfile', JSON.stringify(profileData))

  alert('닉네임이 저장되었습니다.')
  router.back() // 이전 페이지(계정 관리)로 돌아가기
}
</script>

<template>
  <div class="nickname-edit-container">
    <h1 class="page-title">닉네임 수정</h1>
    <div class="form-section">
      <input
        type="text"
        v-model="nickname"
        placeholder="새 닉네임을 입력하세요"
        class="nickname-input"
      />
    </div>
    <button @click="saveNickname" class="save-button">저장하기</button>
  </div>
</template>

<style scoped>
.nickname-edit-container {
  padding: 20px;
}
.page-title {
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 30px;
}
.form-section {
  margin-bottom: 20px;
}
.nickname-input {
  width: 100%;
  padding: 15px;
  font-size: 1rem;
  border: 1px solid #ddd;
  border-radius: 10px;
  box-sizing: border-box;
}
.nickname-input:focus {
  outline: none;
  border-color: #333;
  box-shadow: 0 0 0 2px rgba(51, 51, 51, 0.1);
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
}
</style>
