<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { useNav, useSlideContext } from '@slidev/client'

// Footer, slide number and progress bar of the original reveal.js decks, on every slide
// including the title slide. The footer is the deck's `footer` front matter, written as in
// the original qmd: plain text, `[text](url)` links and `code` spans. A bare URL stays plain
// text, as in the original footers. The Sapporo.vim decks set `logo`, which shows a small
// logo at the bottom right and moves the slide number to the top, as reveal.js did.
import hhkb3 from '../ja/assets/common/icon_hhkb3.png'
const logos: Record<string, string> = { hhkb3 }
const { currentPage, total } = useNav()
const { $slidev } = useSlideContext()
const logo = computed(() => logos[String($slidev.configs.logo ?? '')])
const parts = computed(() => {
  const source = String($slidev.configs.footer ?? '')
  const tokens: { text: string; href?: string; code?: boolean }[] = []
  const pattern = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|`([^`]+)`/g
  let last = 0
  for (const m of source.matchAll(pattern)) {
    if (m.index > last) tokens.push({ text: source.slice(last, m.index) })
    if (m[1]) tokens.push({ text: m[1], href: m[2] })
    else tokens.push({ text: m[3], code: true })
    last = m.index + m[0].length
  }
  if (last < source.length) tokens.push({ text: source.slice(last) })
  return tokens
})
const progress = computed(() => (total.value > 1 ? (currentPage.value - 1) / (total.value - 1) : 0))

// Room for the footer. The original reserved the bottom of every slide for its footer; a slide whose content
// runs down to the footer is shrunk (a uniform scale of its layout, from the top centre) by exactly the amount needed to end above it, and
// a slide that fits is left alone. `data-fit` on the layout holds the zoom that was applied. scripts/check-slide-footer-room.mjs
// measures the rendered slides and fails when anything still reaches the footer.
const GAP = 4
const MIN_ZOOM = 0.5
const REPLACED = new Set(['IMG', 'SVG', 'IFRAME', 'VIDEO', 'CANVAS', 'PICTURE'])
const contentBottom = (layout: HTMLElement) => {
  let bottom = 0
  for (const el of layout.querySelectorAll<HTMLElement>('*')) {
    const own = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim() !== '')
    if (!own && !REPLACED.has(el.tagName.toUpperCase()) && !(el as HTMLElement).shadowRoot) continue
    const style = getComputedStyle(el)
    if (style.display === 'none' || style.visibility === 'hidden') continue
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) continue
    bottom = Math.max(bottom, rect.bottom)
  }
  return bottom
}
const fitLayout = (layout: HTMLElement, footerTop: number) => {
  layout.style.transform = ''
  layout.style.transformOrigin = ''
  layout.removeAttribute('data-fit')
  const top = layout.getBoundingClientRect().top
  const room = footerTop - GAP - top
  let need = contentBottom(layout) - top
  if (need <= 0 || need <= room) return
  // Measure again after scaling and tighten if anything did not scale (a late image, a frame).
  let zoom = 1
  for (let pass = 0; pass < 6 && need > room && zoom > MIN_ZOOM; pass += 1) {
    zoom = Math.max(MIN_ZOOM, zoom * (room / need))
    layout.style.transformOrigin = 'top center'
    layout.style.transform = `scale(${zoom})`
    need = contentBottom(layout) - top
  }
  layout.setAttribute('data-fit', zoom.toFixed(3))
}
// Each layout is fitted against the footer of ITS OWN slide container: `.slidev-slide-content` holds the slide
// pages and this footer in the normal and presenter views, `.print-slide-container` does in the export. The
// presenter's thumbnails and the overview's cards are containers without a footer, so they are skipped; so is a
// layout with no size (a slide that is not shown).
const footerOf = (layout: HTMLElement) => {
  for (const selector of ['.slidev-slide-content', '.print-slide-container']) {
    const footer = layout.closest(selector)?.querySelector<HTMLElement>('.deck-footer')
    if (footer) return footer
  }
  return null
}
const fitAll = () => {
  for (const layout of document.querySelectorAll<HTMLElement>('.slidev-layout')) {
    const footer = footerOf(layout)
    const box = layout.getBoundingClientRect()
    if (!footer || box.width === 0 || box.height === 0) continue
    fitLayout(layout, footer.getBoundingClientRect().top)
  }
}
// A diagram is drawn after its slide is mounted, and the PNG/PDF export takes its picture a moment after the page
// loads, so a few timers are not enough: for the first 6 s after a mount or a slide change the layouts are checked
// every 250 ms. A layout that still fits is left alone; one that grew (a diagram that just finished drawing) is fitted.
let timers: number[] = []
let poll = 0
const scheduleFit = () => {
  for (const id of timers) window.clearTimeout(id)
  window.clearInterval(poll)
  timers = [0, 100, 400].map((ms) => window.setTimeout(fitAll, ms))
  poll = window.setInterval(fitAll, 250)
  timers.push(window.setTimeout(() => window.clearInterval(poll), 6000))
}
onMounted(() => {
  scheduleFit()
  document.addEventListener('load', fitAll, true)
})
onBeforeUnmount(() => {
  window.clearInterval(poll)
  document.removeEventListener('load', fitAll, true)
  for (const id of timers) window.clearTimeout(id)
})
watch(currentPage, () => void nextTick(scheduleFit))
</script>

<template>
  <div v-if="parts.length" class="deck-footer">
    <template v-for="(part, i) in parts" :key="i"><a v-if="part.href" :href="part.href">{{ part.text }}</a><code v-else-if="part.code">{{ part.text }}</code><template v-else>{{ part.text }}</template></template>
  </div>
  <img v-if="logo" class="deck-logo" :src="logo" alt="" />
  <div class="deck-number" :class="{ 'deck-number-top': logo }">{{ currentPage }} / {{ total }}</div>
  <div class="deck-progress"><div :style="{ width: `${progress * 100}%` }"></div></div>
</template>
