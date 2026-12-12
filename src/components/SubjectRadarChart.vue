<script setup lang="ts">
import { computed } from 'vue'
import type { ExamSubjectScore } from '../types/game'

const props = defineProps<{
  scores: ExamSubjectScore[]
}>()

const size = 230
const cx = size / 2
const cy = size / 2
const radius = 78

/* 暖色纸面调色板（与全局 UI 体系一致） */
const C = {
  ring: 'rgba(185, 139, 87, 0.3)',
  ringOuter: 'rgba(185, 139, 87, 0.46)',
  axis: 'rgba(185, 139, 87, 0.24)',
  fill: 'rgba(78, 127, 176, 0.18)',
  stroke: '#4e7fb0',
  dot: '#c9762f',
  dotRing: '#fffdf6',
  label: '#7c6547',
  labelStrong: '#52381c'
}

const points = computed(() => {
  const n = Math.max(3, props.scores.length)
  return props.scores.map((s, idx) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2
    const ratio = Math.max(0.15, Math.min(1, s.scaledScore / s.fullScore))
    return {
      label: s.name.slice(0, 2),
      pct: Math.round(ratio * 100),
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
      lx: cx + Math.cos(angle) * (radius + 22),
      ly: cy + Math.sin(angle) * (radius + 22),
      ax: cx + Math.cos(angle) * radius,
      ay: cy + Math.sin(angle) * radius
    }
  })
})

const polygonPoints = computed(() =>
  points.value.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
)

function ringPoints(scale: number): string {
  const n = Math.max(3, props.scores.length)
  return Array.from({ length: n }, (_, idx) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2
    const x = cx + Math.cos(angle) * radius * scale
    const y = cy + Math.sin(angle) * radius * scale
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')
}
</script>

<template>
  <svg
    :width="size"
    :height="size"
    :viewBox="`0 0 ${size} ${size}`"
    class="subject-radar"
    style="font-family: var(--font-sans)"
  >
    <!-- 同心刻度环：最外圈略深 -->
    <polygon
      v-for="s in [0.33, 0.66, 1]"
      :key="s"
      :points="ringPoints(s)"
      fill="none"
      :stroke="s === 1 ? C.ringOuter : C.ring"
      stroke-width="1"
      stroke-dasharray="3 4"
    />
    <!-- 轴线 -->
    <line
      v-for="(p, i) in points"
      :key="'axis-' + i"
      :x1="cx"
      :y1="cy"
      :x2="p.ax"
      :y2="p.ay"
      :stroke="C.axis"
      stroke-width="1"
    />
    <!-- 能力多边形 -->
    <polygon
      v-if="points.length >= 3"
      :points="polygonPoints"
      :fill="C.fill"
      :stroke="C.stroke"
      stroke-width="2"
      stroke-linejoin="round"
    />
    <!-- 顶点 -->
    <circle
      v-for="(p, i) in points"
      :key="'dot-' + i"
      :cx="p.x"
      :cy="p.y"
      r="3.6"
      :fill="C.dot"
      :stroke="C.dotRing"
      stroke-width="1.4"
    >
      <title>{{ p.label }} · 达成率 {{ p.pct }}%</title>
    </circle>
    <!-- 学科名 -->
    <text
      v-for="(p, i) in points"
      :key="'lbl-' + i"
      :x="p.lx"
      :y="p.ly"
      text-anchor="middle"
      dominant-baseline="middle"
      font-size="11"
      font-weight="700"
      :fill="C.label"
      style="paint-order: stroke"
      stroke="#fffdf6"
      stroke-width="2.4"
    >
      {{ p.label }}
    </text>
  </svg>
</template>
