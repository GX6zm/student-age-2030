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
  <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`">
    <polygon
      v-for="s in [0.33, 0.66, 1]"
      :key="s"
      :points="ringPoints(s)"
      fill="none"
      stroke="#cbd5e1"
      stroke-width="1"
      stroke-dasharray="3 3"
    />
    <line
      v-for="(p, i) in points"
      :key="'axis-' + i"
      :x1="cx"
      :y1="cy"
      :x2="p.ax"
      :y2="p.ay"
      stroke="#e2e8f0"
      stroke-width="1"
    />
    <polygon
      v-if="points.length >= 3"
      :points="polygonPoints"
      fill="rgba(37, 99, 235, 0.22)"
      stroke="#2563eb"
      stroke-width="2"
    />
    <circle
      v-for="(p, i) in points"
      :key="'dot-' + i"
      :cx="p.x"
      :cy="p.y"
      r="3.5"
      fill="#1d4ed8"
    />
    <text
      v-for="(p, i) in points"
      :key="'lbl-' + i"
      :x="p.lx"
      :y="p.ly"
      text-anchor="middle"
      dominant-baseline="middle"
      font-size="11"
      font-weight="600"
      fill="#334155"
    >
      {{ p.label }}
    </text>
  </svg>
</template>
