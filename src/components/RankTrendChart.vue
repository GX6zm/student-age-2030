<script setup lang="ts">
import { computed } from 'vue'
import type { ExamRecord } from '../types/game'

const props = defineProps<{
  history: ExamRecord[]
}>()

const w = 420
const h = 140
const pad = { left: 36, right: 16, top: 16, bottom: 26 }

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
</script>

<template>
  <div v-if="history.length === 0" class="muted small">暂无历史排名曲线</div>
  <svg v-else :viewBox="`0 0 ${w} ${h}`" style="width: 100%; max-height: 150px">
    <line :x1="pad.left" :y1="pad.top" :x2="w - pad.right" :y2="pad.top" stroke="#e2e8f0" stroke-dasharray="3 3" />
    <line :x1="pad.left" :y1="h / 2" :x2="w - pad.right" :y2="h / 2" stroke="#e2e8f0" stroke-dasharray="3 3" />
    <line :x1="pad.left" :y1="h - pad.bottom" :x2="w - pad.right" :y2="h - pad.bottom" stroke="#cbd5e1" />

    <text x="6" :y="pad.top + 4" font-size="10" fill="#64748b">第1</text>
    <text x="6" :y="h / 2 + 3" font-size="10" fill="#64748b">300</text>
    <text x="6" :y="h - pad.bottom + 3" font-size="10" fill="#64748b">600</text>

    <polyline
      v-if="plotted.length >= 2"
      :points="polyline"
      fill="none"
      stroke="#2563eb"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <g v-for="(p, i) in plotted" :key="i">
      <circle :cx="p.x" :cy="p.y" r="4" fill="#1d4ed8">
        <title>{{ p.title }} · 第 {{ p.rank }} 名</title>
      </circle>
      <text
        :x="p.x"
        :y="p.y - 8"
        text-anchor="middle"
        font-size="9.5"
        font-weight="700"
        fill="#1e293b"
      >
        #{{ p.rank }}
      </text>
    </g>
  </svg>
</template>
