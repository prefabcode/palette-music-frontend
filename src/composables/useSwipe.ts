import { onBeforeUnmount, ref, watch, type Ref } from 'vue'

interface SwipeOptions {
  /** Minimum horizontal distance (px) to count as a swipe. */
  threshold?: number
  /** Max vertical drift (px) before we treat it as a scroll, not a swipe. */
  maxVertical?: number
  onSwipeRight?: () => void
  onSwipeLeft?: () => void
}

/**
 * Touch swipe detection for an element. Used on mobile album rows: a
 * left->right swipe marks the album listened. Ignored on non-touch input.
 *
 * Exposes `dragX` (live horizontal offset while swiping) so the row can show a
 * visual hint as the user drags.
 */
export function useSwipe(target: Ref<HTMLElement | null>, options: SwipeOptions = {}) {
  const { threshold = 60, maxVertical = 40, onSwipeRight, onSwipeLeft } = options

  const dragX = ref(0)
  const swiping = ref(false)

  let startX = 0
  let startY = 0
  let active = false

  function onTouchStart(e: TouchEvent) {
    if (e.touches.length !== 1) return
    active = true
    swiping.value = true
    startX = e.touches[0].clientX
    startY = e.touches[0].clientY
    dragX.value = 0
  }

  function onTouchMove(e: TouchEvent) {
    if (!active) return
    const dx = e.touches[0].clientX - startX
    const dy = e.touches[0].clientY - startY
    if (Math.abs(dy) > maxVertical) {
      reset() // vertical scroll — abandon the swipe
      return
    }
    // Only visually track rightward drag (the listened gesture).
    dragX.value = Math.max(0, Math.min(dx, threshold * 1.5))
  }

  function onTouchEnd(e: TouchEvent) {
    if (!active) return
    const dx = e.changedTouches[0].clientX - startX
    if (dx >= threshold) onSwipeRight?.()
    else if (dx <= -threshold) onSwipeLeft?.()
    reset()
  }

  function reset() {
    active = false
    swiping.value = false
    dragX.value = 0
  }

  function attach(el: HTMLElement) {
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: true })
    el.addEventListener('touchend', onTouchEnd)
    el.addEventListener('touchcancel', reset)
  }
  function detach(el: HTMLElement) {
    el.removeEventListener('touchstart', onTouchStart)
    el.removeEventListener('touchmove', onTouchMove)
    el.removeEventListener('touchend', onTouchEnd)
    el.removeEventListener('touchcancel', reset)
  }

  // (Re)attach listeners whenever the target element changes.
  watch(
    target,
    (el, prev) => {
      if (prev) detach(prev)
      if (el) attach(el)
    },
    { immediate: true },
  )

  onBeforeUnmount(() => {
    if (target.value) detach(target.value)
  })

  return { dragX, swiping }
}
