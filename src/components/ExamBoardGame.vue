<script setup lang="ts">
import { computed, ref } from 'vue'
import { EXAM_QUIZ_BANK } from '../data/minigameBank'
import {
  canFlipTile,
  computeBoardBonusPct,
  createExamBoard,
  flipExamTile,
  resolveCrownQuiz
} from '../engine/examBoardEngine'
import { useGameStore } from '../store/useGameStore'
import type { ExamBoardTile, ExamStrategyId } from '../types/game'
import GameIcon from './GameIcon.vue'

const props = defineProps<{
  strategy: ExamStrategyId
}>()

const emit = defineEmits<{
  finish: [bonusPct: number, isMajorBoard: boolean]
}>()

const store = useGameStore()
const board = ref(createExamBoard(store.state, props.strategy))
const peekArmed = ref(false)
const crownFeedback = ref<string | null>(null)
const crownCursor = ref(0)

const stageQuestions = computed(() => {
  const pool = EXAM_QUIZ_BANK.filter((q) => q.stage === store.currentStage)
  return pool.length > 0 ? pool : EXAM_QUIZ_BANK
})

const currentCrownQuiz = computed(() => {
  if (board.value.activeCrownTileIndex === null) return null
  const pool = stageQuestions.value
  const idx = (store.state.turn + crownCursor.value) % pool.length
  return pool[idx]
})

const expectedBonusPct = computed(() =>
  Math.round(computeBoardBonusPct(board.value) * 1000) / 10
)

function tileClasses(tile: ExamBoardTile): string[] {
  const list = ['board-tile', `kind-${tile.kind}`]
  if (tile.revealed) {
    list.push('revealed')
  } else if (canFlipTile(board.value, tile.index)) {
    list.push('reachable')
  } else {
    list.push('locked')
  }
  if (tile.markedTrap && !tile.revealed) {
    list.push('warn-trap')
  }
  return list
}

function handleTileClick(index: number): void {
  if (!canFlipTile(board.value, index)) return
  const usePeek = peekArmed.value && board.value.peekCharges > 0
  flipExamTile(board.value, store.state, index, usePeek)
  if (usePeek) peekArmed.value = false
}

function handleCrownAnswer(optIdx: number): void {
  if (!currentCrownQuiz.value || crownFeedback.value !== null) return
  const ok = optIdx === currentCrownQuiz.value.answerIndex
  crownFeedback.value = ok
    ? '思路正确！压轴分到手，思路步数 +1'
    : `正解：${currentCrownQuiz.value.options[currentCrownQuiz.value.answerIndex]}（${currentCrownQuiz.value.hint}）`
  setTimeout(() => {
    crownFeedback.value = null
    crownCursor.value += 1
    resolveCrownQuiz(board.value, ok)
  }, 850)
}

function submitPaper(): void {
  emit('finish', computeBoardBonusPct(board.value), true)
}
</script>

<template>
  <div class="board-layout">
    <div class="board-col">
      <div class="board-card">
        <div class="board-card-head">
          <span class="label-cap">脑洞翻格 · 5 × 5 考卷</span>
          <span class="board-card-tip">
            <GameIcon name="clock" :size="12" />
            按格推进
          </span>
        </div>

        <div class="board-grid">
          <button
            v-for="tile in board.tiles"
            :key="tile.index"
            type="button"
            :class="tileClasses(tile)"
            :disabled="!canFlipTile(board, tile.index)"
            @click="handleTileClick(tile.index)"
          >
            <template v-if="tile.revealed">
              <span class="tile-main">{{ tile.label }}</span>
              <span v-if="tile.kind === 'subject'" class="tile-sub">+{{ tile.points }}</span>
              <span v-else-if="tile.kind === 'insight'" class="tile-sub">+1步 ×2</span>
              <span v-else-if="tile.kind === 'eq_intuition' || tile.kind === 'body_focus'" class="tile-sub">+{{ tile.points }}</span>
              <span v-else-if="tile.kind === 'trap'" class="tile-sub">卡壳</span>
              <span v-else-if="tile.kind === 'bell'" class="tile-sub">终点</span>
            </template>
            <template v-else>
              <span v-if="tile.kind === 'bell'" class="tile-main tile-bell">交卷铃</span>
              <span v-else-if="tile.markedTrap" class="tile-warn-text">慎入</span>
              <span
                v-else-if="tile.adjacentHint"
                class="tile-clue"
                :style="{ color: tile.adjacentHintColor }"
              >
                {{ tile.adjacentHint }}
              </span>
              <span v-else class="tile-fog">?</span>
            </template>
          </button>
        </div>

        <div class="board-hint small muted">
          邻格自带学科与线索提示：规划同科连击路线，善用「触类旁通」「揣摩题意」「集中精神」直达右下角交卷铃。
        </div>
      </div>
    </div>

    <aside class="board-hud">
      <div class="hud-stats">
        <div class="stat-card">
          <span class="label-cap">剩余思路</span>
          <b class="stat-num">{{ board.stepsLeft }}<small>步</small></b>
          <span class="progress-track stat-bar">
            <span
              class="progress-fill steps-fill"
              :style="{ width: `${(board.stepsLeft / Math.max(1, board.maxSteps)) * 100}%` }"
            />
          </span>
        </div>
        <div class="stat-card">
          <span class="label-cap">考场得分</span>
          <b class="stat-num">{{ board.score }}<small>/ {{ board.targetScore }}</small></b>
          <span class="progress-track stat-bar">
            <span
              class="progress-fill score-fill"
              :style="{ width: `${(board.score / Math.max(1, board.targetScore)) * 100}%` }"
            />
          </span>
        </div>
        <div class="stat-card">
          <span class="label-cap">同科连击</span>
          <b class="stat-num combo-num">{{ board.combo }}<small>x</small></b>
        </div>
        <div class="stat-card emphasis">
          <span class="label-cap">预期加成</span>
          <b class="stat-num">
            {{ expectedBonusPct >= 0 ? `+${expectedBonusPct}` : `${expectedBonusPct}` }}<small>%</small>
          </b>
        </div>
      </div>

      <div v-if="board.nextDouble" class="double-banner">
        <GameIcon name="sparkle" :size="14" />
        灵光蓄力中：下一学科格或压轴题得分 ×2！
      </div>

      <div v-if="currentCrownQuiz" class="crown-card">
        <div class="crown-head">
          <span class="badge badge-warn">
            压轴真题 · {{ currentCrownQuiz.subjectName }}
          </span>
          <span class="crown-stamp" aria-hidden="true">压轴</span>
        </div>
        <p class="crown-question">{{ currentCrownQuiz.question }}</p>
        <div class="crown-opts">
          <button
            v-for="(opt, idx) in currentCrownQuiz.options"
            :key="idx"
            type="button"
            class="choice-chip crown-opt"
            @click="handleCrownAnswer(idx)"
          >
            <span class="opt-key">{{ ['A', 'B', 'C', 'D'][idx] }}</span>
            <span>{{ opt }}</span>
          </button>
        </div>
        <div
          v-if="crownFeedback"
          :class="[
            'crown-fb',
            crownFeedback.startsWith('思路正确') ? 'badge-buff' : 'badge-debuff'
          ]"
        >
          <GameIcon
            :name="crownFeedback.startsWith('思路正确') ? 'check' : 'warning'"
            :size="13"
          />
          {{ crownFeedback }}
        </div>
      </div>

      <div v-else class="board-controls">
        <button
          v-if="board.peekCharges > 0 && !board.finished"
          type="button"
          class="btn peek-btn"
          :class="peekArmed ? 'btn-primary' : ''"
          @click="peekArmed = !peekArmed"
        >
          <GameIcon name="search" :size="14" />
          {{
            peekArmed
              ? '请点选要透视的格子（取消再点）'
              : `同伴透视：免步翻 1 格（剩 ${board.peekCharges} 次）`
          }}
        </button>

        <div class="board-log">
          <span class="label-cap">考场速记</span>
          <div v-for="(line, i) in board.log.slice(0, 4)" :key="i" class="log-line small">
            <span class="log-dot">•</span>
            {{ line }}
          </div>
        </div>
      </div>

      <div class="board-footer">
        <button
          type="button"
          class="btn btn-primary submit-btn"
          @click="submitPaper"
        >
          <GameIcon name="trophy" :size="15" />
          {{ board.finished ? '交卷查看最终成绩单' : '提前交卷结算得分' }}
        </button>
      </div>
    </aside>
  </div>
</template>

<style scoped>
/* ============ 整体布局 ============ */
.board-layout {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 18px;
  align-items: stretch;
}

.board-col {
  min-width: 0;
}

@media (max-width: 860px) {
  .board-layout {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* ============ 考卷网格卡 ============ */
.board-card {
  width: fit-content;
  max-width: 100%;
  padding: 13px 14px 12px;
  border: 1.5px solid var(--border-warm);
  border-radius: 15px;
  background: linear-gradient(180deg, rgba(255, 253, 246, 0.96), rgba(247, 236, 216, 0.9));
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.12);
}

.board-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 8px;
  margin-bottom: 10px;
  border-bottom: 1.5px dashed var(--border-warm);
}

.board-card-tip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--ink-faint);
  letter-spacing: 0.04em;
}

.board-grid {
  display: grid;
  grid-template-columns: repeat(5, 86px);
  gap: 8px;
}

@media (max-width: 860px) {
  .board-grid {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}

/* ============ 格子 ============ */
.board-tile {
  position: relative;
  width: 86px;
  height: 86px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 4px;
  border: 1.5px solid rgba(185, 139, 87, 0.62);
  border-radius: 11px;
  background: linear-gradient(180deg, #fffdf6, #f6ead5);
  box-shadow:
    0 2px 0 rgba(122, 88, 52, 0.14),
    inset 0 0 0 2px rgba(255, 253, 246, 0.6);
  color: var(--ink);
  transition: transform 0.12s ease, box-shadow 0.12s ease, border-color 0.12s ease;
}

@media (max-width: 860px) {
  .board-tile {
    width: auto;
    aspect-ratio: 1;
    height: auto;
  }
}

.board-tile.reachable:not(:disabled) {
  border-color: var(--accent);
  background: linear-gradient(180deg, #fffdf7, var(--accent-soft));
  box-shadow:
    0 3px 0 rgba(122, 88, 52, 0.16),
    0 0 0 1px rgba(74, 127, 180, 0.28),
    0 10px 18px rgba(58, 40, 24, 0.16);
  cursor: pointer;
}

.board-tile.reachable:hover:not(:disabled) {
  transform: translateY(-2px);
}

.board-tile:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.board-tile.locked {
  opacity: 0.46;
  cursor: not-allowed;
}

.board-tile.warn-trap {
  border-color: var(--tan-deep);
  background: linear-gradient(180deg, #fdf4dd, #f5e0b8);
}

.board-tile.revealed.kind-start {
  border-color: var(--wood-dark);
  background: linear-gradient(180deg, #f4e7cf, #e8d2ad);
  color: #5c3c1c;
}

.board-tile.revealed.kind-subject {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent-text);
}

.board-tile.revealed.kind-insight {
  border-color: var(--tan-deep);
  background: linear-gradient(180deg, #fdf1d8, #f7e0b6);
  color: #8a5a1a;
}

.board-tile.revealed.kind-eq_intuition,
.board-tile.revealed.kind-body_focus,
.board-tile.revealed.kind-review {
  border-color: rgba(78, 140, 99, 0.55);
  background: #e6f2e6;
  color: #2f6b40;
}

.board-tile.revealed.kind-trap {
  border-color: rgba(184, 69, 63, 0.55);
  background: #fbe9e7;
  color: #96322c;
}

.board-tile.revealed.kind-crown {
  border-color: var(--tan-deep);
  background: linear-gradient(180deg, #fff8e6, #f4e0b6);
  color: #7a4a12;
  box-shadow:
    0 2px 0 rgba(122, 88, 52, 0.16),
    inset 0 0 0 2px rgba(224, 165, 63, 0.35);
}

.board-tile.revealed.kind-bell,
.board-tile.kind-bell {
  border: 2px solid #b07434;
  border-radius: 50%;
  background: linear-gradient(180deg, #fbe6c2, #eec996);
  color: #7a4313;
  box-shadow:
    0 3px 0 rgba(122, 88, 52, 0.2),
    inset 0 0 0 3px rgba(255, 249, 233, 0.7);
}

.tile-main {
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 0.01em;
  line-height: 1.2;
  text-align: center;
  max-width: 100%;
}

.tile-sub {
  font-size: 10px;
  font-weight: 700;
  opacity: 0.85;
  font-variant-numeric: tabular-nums;
}

.tile-clue {
  font-family: var(--font-display);
  font-size: 19px;
  font-weight: 700;
  line-height: 1;
}

.tile-fog {
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 700;
  color: var(--ink-faint);
  opacity: 0.7;
}

.tile-warn-text {
  font-size: 11px;
  font-weight: 800;
  color: #92581a;
}

.tile-bell {
  font-size: 12px;
}

.board-hint {
  max-width: 462px;
  margin-top: 11px;
  padding-top: 9px;
  border-top: 1.5px dashed var(--border-warm);
  line-height: 1.55;
}

/* ============ 右侧 HUD ============ */
.board-hud {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
}

.hud-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 9px 11px 8px;
  border: 1.5px solid var(--border-warm);
  border-radius: 12px;
  background: linear-gradient(180deg, rgba(255, 253, 246, 0.96), rgba(247, 236, 216, 0.88));
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.1);
}

.stat-card.emphasis {
  border-color: rgba(201, 138, 44, 0.5);
  background: linear-gradient(180deg, #fffdf6, #faeed4);
}

.stat-num {
  font-family: var(--font-display);
  font-size: 23px;
  font-weight: 700;
  line-height: 1.05;
  color: #52381c;
  font-variant-numeric: tabular-nums;
}

.stat-num small {
  margin-left: 2px;
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 700;
  color: var(--ink-soft);
}

.combo-num {
  color: #6a4a25;
}

.stat-card.emphasis .stat-num {
  color: var(--accent-text);
}

.stat-bar {
  height: 6px;
  margin-top: 2px;
}

.stat-bar .progress-fill {
  display: block;
}

.steps-fill {
  background: linear-gradient(90deg, #4a7fb4, #7cb6e6);
}

.score-fill {
  background: linear-gradient(90deg, #2f6b40, #74b28a);
}

/* ============ 灵光 / 压轴 ============ */
.double-banner {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 11px;
  border: 1.5px dashed var(--tan-deep);
  border-radius: 10px;
  background: linear-gradient(180deg, #fdf4dd, #f8e6bf);
  color: #92581a;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.5;
}

.crown-card {
  position: relative;
  padding: 12px 13px 11px;
  border: 1.5px solid var(--tan-deep);
  border-radius: 14px;
  background: linear-gradient(180deg, #fffdf6, #f8ebcf);
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.14);
}

.crown-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 7px;
}

.crown-stamp {
  margin-left: auto;
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border: 1.5px solid rgba(150, 50, 44, 0.62);
  border-radius: 50%;
  color: #96322c;
  font-family: var(--font-display);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.05em;
  transform: rotate(-10deg);
  opacity: 0.85;
  box-shadow: inset 0 0 0 2px rgba(150, 50, 44, 0.12);
}

.crown-question {
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.6;
  color: var(--ink);
}

.crown-opts {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.crown-opt {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  width: 100%;
  padding: 7px 11px;
  font-size: 12.5px;
  font-weight: 700;
  line-height: 1.45;
}

.opt-key {
  flex-shrink: 0;
  font-family: var(--font-display);
  font-size: 13px;
  color: #8a5a1a;
}

.crown-fb {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 8px;
  padding: 7px 10px;
  border: 1px solid;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.5;
}

/* ============ 控制 / 速记 / 交卷 ============ */
.board-controls {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.peek-btn {
  justify-content: flex-start;
  width: 100%;
  white-space: normal;
  text-align: left;
  line-height: 1.45;
  padding: 8px 12px;
}

.board-log {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 96px;
  padding: 10px 12px;
  border: 1.5px dashed var(--border-warm);
  border-radius: 12px;
  background: rgba(255, 253, 246, 0.72);
}

.log-line {
  display: flex;
  gap: 5px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.log-dot {
  color: var(--ink-faint);
}

.board-footer {
  margin-top: auto;
  padding-top: 2px;
}

.submit-btn {
  width: 100%;
  padding: 9px 14px;
  font-size: 13.5px;
}
</style>
