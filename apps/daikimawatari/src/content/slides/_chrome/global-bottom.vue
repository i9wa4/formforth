<script setup lang="ts">
import { computed } from 'vue'
import { useNav, useSlideContext } from '@slidev/client'

// Footer, slide number and progress bar of the original reveal.js decks, on every slide
// including the title slide. The footer is the deck's `footer` front matter, written as in
// the original qmd: plain text, `[text](url)` links and `code` spans. A bare URL stays plain
// text, as in the original footers. The Sapporo.vim decks set `logo`, which shows a small
// logo at the bottom right and moves the slide number to the top, as reveal.js did.
import hhkb3 from '../assets/common/icon_hhkb3.png'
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
</script>

<template>
  <div v-if="parts.length" class="deck-footer">
    <template v-for="(part, i) in parts" :key="i"><a v-if="part.href" :href="part.href">{{ part.text }}</a><code v-else-if="part.code">{{ part.text }}</code><template v-else>{{ part.text }}</template></template>
  </div>
  <img v-if="logo" class="deck-logo" :src="logo" alt="" />
  <div class="deck-number" :class="{ 'deck-number-top': logo }">{{ currentPage }} / {{ total }}</div>
  <div class="deck-progress"><div :style="{ width: `${progress * 100}%` }"></div></div>
</template>
