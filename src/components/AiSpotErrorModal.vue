<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { AI_SPOT_ERROR_BANK } from '../data/minigameBank'
import { useGameStore } from '../store/useGameStore'
import GameIcon from './GameIcon.vue'

const store = useGameStore()

const item = computed(() => {
  const stageFilter = store.currentStage === 'high' ? 'high' : 'middle'
  const pool = AI_SPOT_ERROR_BANK.filter((i) => i.stage === stageFilter)
  return pool[(store.state.turn + store.state.aiMinigamesWon) % pool.length]
})

const secondsLeft = ref(35)
const pickedIndex = ref<number | null>(null)
const resultText = ref<string | null>(null)

let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  timer = setInterval(() => {
    if (pickedIndex.value !== null) return
    secondsLeft.value -= 1
    if (secondsLeft.value <= 0) {
      pickStep(-1)
    }
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

function pickStep(idx: number): void {
  if (pickedIndex.value !== null) return
  pickedIndex.value = idx
  const won = idx === item.value.flawedIndex
  resultText.value = store.finishAiMinigame(won, item.value.subject)
}
</script>

<template>
  <div class="modal-backdrop">
    <div class="modal-panel">
      <div class="modal-header">
        <h2>
          <GameIcon name="search" :size="19" />
          AI 找茬实战 · 识破大模型推理幻觉
        </h2>
        <span class="badge badge-warn">
          <GameIcon name="clock" :size="12" />
          剩余 {{ secondsLeft }}s
        </span>
      </div>

      <div class="question-card">
        <span class="badge badge-accent">{{ item.subjectName }}</span>
        <div style="font-weight: 700; margin-top: 6px">{{ item.question }}</div>
      </div>

      <p class="small muted">
        某 AI 模型给出了下面 4 步解答，请点击<strong>存在逻辑或知识错误的那一步</strong>：
      </p>

      <div class="steps-list">
        <button
          v-for="(stepText, idx) in item.steps"
          :key="idx"
          type="button"
          :class="[
            'step-btn',
            pickedIndex !== null && idx === item.flawedIndex ? 'correct' : '',
            pickedIndex === idx && idx !== item.flawedIndex ? 'wrong' : ''
          ]"
          :disabled="pickedIndex !== null"
          @click="pickStep(idx)"
        >
          {{ stepText }}
        </button>
      </div>

      <div v-if="pickedIndex !== null" class="explain-box">
        <div style="font-weight: 700; margin-bottom: 6px">{{ resultText }}</div>
        <div class="small muted">原理解析：{{ item.explanation }}</div>
        <div style="margin-top: 12px; text-align: right">
          <button
            type="button"
            class="btn btn-primary"
            @click="store.activeDrawer = null"
          >
            收下收获并返回
            <GameIcon name="arrowRight" :size="14" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.question-card {
  padding: 13px 15px;
  border-radius: 14px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
  margin-bottom: 12px;
}
.steps-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.step-btn {
  text-align: left;
  padding: 12px 14px;
  border-radius: 13px;
  border: 1.5px solid var(--border-warm);
  background: #ffffff;
  font-size: 13.5px;
  transition: all 0.15s ease;
}
.step-btn:hover:not(:disabled) {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.step-btn.correct {
  border-color: #2a945b;
  background: #e6f7ed;
}
.step-btn.wrong {
  border-color: #cf4646;
  background: #fdecec;
}
.explain-box {
  margin-top: 14px;
  padding: 14px;
  border-radius: 14px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
}
</style>
