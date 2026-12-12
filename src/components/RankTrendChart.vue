<script setup lang="ts">
import { computed } from 'vue'
import type { ExamRecord } from '../types/game'

const props = defineProps<{
  history: ExamRecord[]
}>()

const w = 420
const h = 140
const pad = { left: 36, right: 16, top: 16, bottom: 26 }

/* 暖色纸面调色板（与全局 UI 体系一致） */
const C = {
  grid: 'rgba(185, 139, 87, 0.28)',
  axis: 'rgba(185, 139, 87, 0.45)',
  ink: '#7c6547',
  line: '#4e7fb0',
  dot: '#c9762f',
  dotRing: '#fffdf6',
  label: '#52381c'
}

const plotted = computed(() => {
  const list = props.history
  if (list.length === 0) return []
  const innerW = w - pad.left - pad.right
  const innerH = h - pad.top - pad.bottom
  return list.map((rec, idx) => {
    const x =
      list.length === 1
        ? pad.left + innerW / 2
        : pad.left + (idx / (list.length - 1)) * innerW
    // 年级排名越靠前 (1名) 越高
    const y = pad.top + ((rec.gradeRank - 1) / 599) * innerH
    return {
      x,
      y,
      rank: rec.gradeRank,
      title: rec.examTitle
    }
  })
})

const polyline = computed(() =>
  plotted.value.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
)

const areaPoints = computed(() => {
  const pts = plotted.value
  if (pts.length < 2) return ''
  const base = h - pad.bottom
  const first = pts[0]
  const last = pts[pts.length - 1]
  return `${first.x.toFixed(1)},${base} ${polyline.value} ${last.x.toFixed(1)},${base}`
})
</script>

<template>
  <div v-if="history.length === 0" class="muted small">暂无历史排名曲线</div>
  <svg
    v-else
    class="rank-trend"
    :viewBox="`0 0 ${w} ${h}`"
    style="width: 100%; max-height: 150px; font-family: var(--font-sans)"
  >
    <defs>
      <linearGradient id="rankTrendArea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4e7fb0" stop-opacity="0.24" />
        <stop offset="100%" stop-color="#4e7fb0" stop-opacity="0.02" />
      </linearGradient>
    </defs>

    <!-- 横向参考线 -->
    <line
      :x1="pad.left"
      :y1="pad.top"
      :x2="w - pad.right"
      :y2="pad.top"
      :stroke="C.grid"
      stroke-width="1"
      stroke-dasharray="3 4"
    />
    <line
      :x1="pad.left"
      :y1="h / 2"
      :x2="w - pad.right"
      :y2="h / 2"
      :stroke="C.grid"
      stroke-width="1"
      stroke-dasharray="3 4"
    />
    <line
      :x1="pad.left"
      :y1="h - pad.bottom"
      :x2="w - pad.right"
      :y2="h - pad.bottom"
      :stroke="C.axis"
      stroke-width="1.2"
    />

    <!-- 排名刻度 -->
    <text x="6" :y="pad.top + 4" font-size="10" :fill="C.ink" font-weight="600">第1</text>
    <text x="6" :y="h / 2 + 3" font-size="10" :fill="C.ink" font-weight="600">300</text>
    <text x="6" :y="h - pad.bottom + 3" font-size="10" :fill="C.ink" font-weight="600">600</text>

    <polygon v-if="areaPoints" :points="areaPoints" fill="url(#rankTrendArea)" />

    <polyline
      v-if="plotted.length >= 2"
      :points="polyline"
      fill="none"
      :stroke="C.line"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <g v-for="(p, i) in plotted" :key="i">
      <circle :cx="p.x" :cy="p.y" r="4.4" :fill="C.dotRing" :stroke="C.line" stroke-width="1.6">
        <title>{{ p.title }} · 第 {{ p.rank }} 名</title>
      </circle>
      <circle :cx="p.x" :cy="p.y" r="2.2" :fill="C.dot" pointer-events="none" />
      <text
        :x="p.x"
        :y="p.y - 9"
        text-anchor="middle"
        font-size="9.5"
        font-weight="700"
        :fill="C.label"
      >
        #{{ p.rank }}
      </text>
    </g>
  </svg>
</template>
