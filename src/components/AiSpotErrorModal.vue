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
    <div class="modal-panel ai-panel">
      <div class="tape-label modal-tape ai-tape">
        <GameIcon name="search" :size="13" />
        AI 找茬 · 识破幻觉
      </div>

      <div class="ai-body">
        <header class="ai-head">
          <div class="ai-head-text">
            <span class="ai-kicker">AI ERROR HUNT · 放大镜模式</span>
            <h2 class="ai-title">识破大模型推理幻觉</h2>
          </div>
          <div class="ai-timer" :class="{ urgent: secondsLeft <= 10 }">
            <GameIcon name="clock" :size="15" />
            <strong>{{ secondsLeft }}</strong>
            <span>s</span>
          </div>
        </header>

        <section class="ai-question">
          <div class="ai-question-head">
            <span class="label-cap">推理样本</span>
            <span class="badge badge-accent">{{ item.subjectName }}</span>
            <span class="ai-question-no">NO.{{ String(item.id).toUpperCase() }}</span>
          </div>
          <p class="ai-question-text">{{ item.question }}</p>
        </section>

        <p class="ai-instruction">
          <span class="ai-lens"><GameIcon name="search" :size="13" /></span>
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
            <span class="step-no">{{ String(idx + 1).padStart(2, '0') }}</span>
            <span class="step-text">{{ stepText }}</span>
            <span class="step-mark">
              <GameIcon
                v-if="pickedIndex !== null && idx === item.flawedIndex"
                name="check"
                :size="15"
              />
              <GameIcon v-else-if="pickedIndex === idx" name="close" :size="14" />
              <GameIcon v-else name="search" :size="14" />
            </span>
          </button>
        </div>

        <div v-if="pickedIndex !== null" class="explain-box">
          <div class="explain-head">
            <span class="explain-stamp">结论</span>
            <strong class="explain-result">{{ resultText }}</strong>
          </div>
          <p class="explain-body">
            <span class="label-cap">错因解析</span>
            {{ item.explanation }}
          </p>
          <div class="explain-foot">
            <span class="explain-meta">样本 {{ item.id }} · {{ item.subjectName }}</span>
            <button
              type="button"
              class="btn btn-primary explain-btn"
              @click="store.activeDrawer = null"
            >
              收下收获并返回
              <GameIcon name="arrowRight" :size="14" />
            </button>
          </div>
        </div>

        <div v-else class="ai-foot-hint">
          <span class="ai-foot-item">
            <GameIcon name="search" :size="12" />
            放大镜已就位 · 点击步骤指出错误
          </span>
          <span class="ai-foot-item ai-foot-warn">
            <GameIcon name="clock" :size="12" />
            时间耗尽将自动判负
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ai-panel {
  position: relative;
  width: min(820px, 100%);
  max-width: 820px;
  max-height: none;
  overflow: visible;
  padding: 30px 26px 22px;
  /* 找茬小游戏保留方格纸质感，不用全局木框位图 */
  border: 1.5px solid rgba(185, 139, 87, 0.7);
  border-image: none;
  background-color: #fcf7ea;
  background-image:
    linear-gradient(rgba(78, 127, 176, 0.055) 1px, transparent 1px),
    linear-gradient(90deg, rgba(78, 127, 176, 0.055) 1px, transparent 1px),
    radial-gradient(120% 100% at 20% 0%, #fffdf6 0%, #fbf3e3 55%, #f3e7cd 100%);
  background-size:
    24px 24px,
    24px 24px,
    100% 100%;
}
.ai-tape {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: linear-gradient(180deg, #dbeaf6, #c5dcee 55%, #a9c8e0);
  border-top-color: #edf6fd;
  border-bottom-color: #8fb2ce;
  color: #2f5b85;
  letter-spacing: 0.06em;
}
.ai-body {
  position: relative;
  max-height: 76vh;
  overflow-y: auto;
  padding: 2px 2px 0;
}
.ai-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}
.ai-head-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.ai-kicker {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.32em;
  color: rgba(47, 91, 133, 0.55);
}
.ai-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(21px, 2vw, 26px);
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #52381c;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.85);
}
.ai-timer {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  padding: 7px 15px;
  border-radius: 12px;
  border: 1.5px solid rgba(47, 91, 133, 0.45);
  background: linear-gradient(180deg, rgba(255, 253, 246, 0.95), rgba(228, 239, 248, 0.95));
  color: var(--accent-text);
  box-shadow:
    inset 0 0 0 3px rgba(255, 253, 246, 0.55),
    0 2px 0 rgba(78, 96, 112, 0.12);
}
.ai-timer strong {
  font-size: 24px;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}
.ai-timer span {
  font-size: 12px;
  font-weight: 800;
  opacity: 0.75;
}
.ai-timer.urgent {
  border-color: rgba(184, 69, 63, 0.6);
  background: linear-gradient(180deg, #fff4f1, #fbe1da);
  color: #96322c;
}
.ai-question {
  position: relative;
  margin-bottom: 12px;
  padding: 13px 16px 13px 18px;
  border-radius: 13px;
  border: 1px solid rgba(185, 139, 87, 0.45);
  border-left: 4px solid rgba(78, 127, 176, 0.65);
  background: linear-gradient(180deg, #fffdf6, #f8efdc);
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.08);
}
.ai-question-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 7px;
}
.ai-question-no {
  margin-left: auto;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.16em;
  color: var(--ink-faint);
}
.ai-question-text {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.65;
  color: var(--ink);
}
.ai-instruction {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0 0 11px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--ink-soft);
}
.ai-instruction strong {
  color: #96322c;
}
.ai-lens {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-top: -1px;
  border-radius: 50%;
  border: 1.5px solid rgba(185, 139, 87, 0.6);
  background: #fffdf7;
  color: #8b5e34;
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.7);
}
.steps-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.step-btn {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  width: 100%;
  padding: 11px 14px;
  text-align: left;
  border-radius: 12px;
  border: 1.5px solid rgba(185, 139, 87, 0.42);
  background: linear-gradient(180deg, #fffef9, #fdf8ec);
  font-size: 13px;
  line-height: 1.6;
  color: var(--ink);
  box-shadow: 0 1px 0 rgba(122, 88, 52, 0.08);
  transition:
    transform 0.16s ease,
    border-color 0.16s ease,
    background 0.16s ease,
    box-shadow 0.16s ease;
}
.step-btn:hover:not(:disabled) {
  transform: translateX(3px);
  border-color: rgba(78, 127, 176, 0.7);
  background: var(--accent-soft);
  box-shadow: 0 3px 0 rgba(78, 96, 112, 0.1);
}
.step-no {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  border: 1px solid rgba(185, 139, 87, 0.6);
  background: linear-gradient(180deg, #faeccc, #eed4a2);
  color: #6a4a25;
  font-size: 11px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65);
}
.step-text {
  flex: 1;
  min-width: 0;
}
.step-mark {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  margin-top: 2px;
  color: var(--ink-faint);
  opacity: 0.55;
  transition: opacity 0.16s ease;
}
.step-btn:hover:not(:disabled) .step-mark {
  opacity: 1;
  color: var(--accent-text);
}
.step-btn.correct {
  border-color: rgba(42, 148, 91, 0.75);
  background: linear-gradient(180deg, #f0fbf5, #e2f5ea);
  box-shadow:
    inset 0 0 0 2px rgba(255, 255, 255, 0.6),
    0 2px 0 rgba(42, 148, 91, 0.12);
}
.step-btn.correct .step-no {
  border-color: rgba(42, 148, 91, 0.6);
  background: linear-gradient(180deg, #c9eed9, #a9e0c1);
  color: #1f6b42;
}
.step-btn.correct .step-mark {
  opacity: 1;
  color: #2a945b;
}
.step-btn.wrong {
  border-color: rgba(207, 70, 70, 0.7);
  background: linear-gradient(180deg, #fff5f4, #fde7e5);
}
.step-btn.wrong .step-no {
  border-color: rgba(207, 70, 70, 0.55);
  background: linear-gradient(180deg, #fbd3d0, #f3b7b2);
  color: #8f2a26;
}
.step-btn.wrong .step-mark {
  opacity: 1;
  color: #b8453f;
}
.step-btn:disabled {
  cursor: default;
}
.explain-box {
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 13px;
  border: 1.5px solid rgba(42, 148, 91, 0.35);
  background: linear-gradient(180deg, #fbfdf8, #f1f7ea);
  box-shadow:
    inset 0 0 0 3px rgba(255, 255, 255, 0.55),
    0 2px 0 rgba(42, 148, 91, 0.08);
  animation: fadeUp 0.22s ease-out both;
}
.explain-head {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-bottom: 7px;
}
.explain-stamp {
  flex: 0 0 auto;
  padding: 2px 7px;
  border: 1.5px dashed rgba(184, 69, 63, 0.55);
  border-radius: 5px;
  color: rgba(184, 69, 63, 0.8);
  font-family: var(--font-display);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  transform: rotate(-3deg);
}
.explain-result {
  font-size: 13.5px;
  font-weight: 800;
  line-height: 1.6;
  color: #2f5b31;
}
.explain-body {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--ink-soft);
}
.explain-body .label-cap {
  margin-right: 6px;
}
.explain-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed rgba(42, 148, 91, 0.3);
}
.explain-meta {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--ink-faint);
}
.explain-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 800;
}
.ai-foot-hint {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 13px;
  padding-top: 10px;
  border-top: 1px dashed rgba(185, 139, 87, 0.4);
  font-size: 10.5px;
  color: var(--ink-faint);
}
.ai-foot-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.ai-foot-warn {
  color: rgba(150, 50, 44, 0.75);
}
@media (max-width: 720px) {
  .ai-panel {
    padding: 28px 16px 16px;
  }
  .ai-head {
    flex-wrap: wrap;
  }
  .ai-body {
    max-height: 72vh;
  }
}
</style>
