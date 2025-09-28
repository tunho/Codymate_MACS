import { ref, onMounted, onUnmounted } from 'vue'

interface Opts {
  threshold?: number // 몇 px 이상 움직일 때만 반응
  idleDelay?: number // 스크롤 멈춘 뒤 다시 보이기까지 지연(ms)
}

export function useScrollHide(opts: Opts = {}) {
  const { threshold = 8, idleDelay = 800 } = opts
  const isHidden = ref(false)

  let lastY = 0
  let idleTimer: number | null = null

  const onScroll = () => {
    const y = window.scrollY
    const dy = y - lastY

    if (Math.abs(dy) >= threshold) {
      // 아래로 스크롤 → 숨김 / 위로 스크롤 → 표시
      isHidden.value = dy > 0
      lastY = y
    }

    // 멈춘 뒤에는 자동 표시
    if (idleTimer) clearTimeout(idleTimer)
    idleTimer = window.setTimeout(() => {
      isHidden.value = false
    }, idleDelay)
  }

  onMounted(() => {
    lastY = window.scrollY
    window.addEventListener('scroll', onScroll, { passive: true })
  })
  onUnmounted(() => {
    if (idleTimer) clearTimeout(idleTimer)
    window.removeEventListener('scroll', onScroll)
  })

  return { isHidden }
}
