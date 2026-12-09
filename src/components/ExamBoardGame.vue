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
    <div>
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
            <span v-if="tile.kind === 'bell'" class="tile-main">交卷铃</span>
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
      <div class="small muted" style="margin-top: 8px">
        邻格自带学科与线索提示：规划同科连击路线，善用「触类旁通」「揣摩题意」「集中精神」直达右下角交卷铃。
      </div>
    </div>

    <div class="board-hud">
      <div class="hud-stats">
        <div class="hud-box">
          <span class="small muted">剩余思路</span>
          <strong>{{ board.stepsLeft }} 步</strong>
        </div>
        <div class="hud-box">
          <span class="small muted">考场得分</span>
          <strong>{{ board.score }}</strong>
        </div>
        <div class="hud-box">
          <span class="small muted">同科连击</span>
          <strong>{{ board.combo }}x</strong>
        </div>
        <div class="hud-box">
          <span class="small muted">预期加成</span>
          <strong style="color: var(--accent-text)">
            {{ expectedBonusPct >= 0 ? `+${expectedBonusPct}%` : `${expectedBonusPct}%` }}
          </strong>
        </div>
      </div>

      <div v-if="board.nextDouble" class="double-banner">
        <GameIcon name="sparkle" :size="14" />
        灵光蓄力中：下一学科格或压轴题得分 ×2！
      </div>

      <div v-if="currentCrownQuiz" class="crown-card">
        <div class="badge badge-warn" style="margin-bottom: 6px">
          压轴真题 · {{ currentCrownQuiz.subjectName }}
        </div>
        <div style="font-weight: 700; font-size: 13.5px; margin-bottom: 8px">
          {{ currentCrownQuiz.question }}
        </div>
        <div class="crown-opts">
          <button
            v-for="(opt, idx) in currentCrownQuiz.options"
            :key="idx"
            type="button"
            class="btn crown-opt"
            @click="handleCrownAnswer(idx)"
          >
            {{ ['A', 'B', 'C', 'D'][idx] }}. {{ opt }}
          </button>
        </div>
        <div v-if="crownFeedback" class="crown-fb">
          {{ crownFeedback }}
        </div>
      </div>

      <div v-else class="board-controls">
        <button
          v-if="board.peekCharges > 0 && !board.finished"
          type="button"
          class="btn"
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
          <div v-for="(line, i) in board.log.slice(0, 4)" :key="i" class="small">
            • {{ line }}
          </div>
        </div>
      </div>

      <div class="board-footer">
        <button
          type="button"
          class="btn btn-primary"
          style="width: 100%"
          @click="submitPaper"
        >
          <GameIcon name="trophy" :size="15" />
          {{ board.finished ? '交卷查看最终成绩单' : '提前交卷结算得分' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.board-layout {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 18px;
  align-items: start;
}
@media (max-width: 780px) {
  .board-layout {
    grid-template-columns: 1fr;
  }
}
.board-grid {
  display: grid;
  grid-template-columns: repeat(5, 62px);
  gap: 7px;
}
.board-tile {
  width: 62px;
  height: 62px;
  border-radius: 12px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 4px;
  color: var(--ink);
}
.board-tile.reachable:not(:disabled) {
  border-color: var(--accent);
  background: #fff;
  box-shadow: 0 3px 10px rgba(58, 111, 168, 0.16);
}
.board-tile.locked {
  opacity: 0.52;
  cursor: not-allowed;
}
.board-tile.warn-trap {
  border-color: #d97706;
  background: #fef3c7;
}
.board-tile.revealed.kind-start {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}
.board-tile.revealed.kind-subject {
  background: var(--accent-soft);
  border-color: var(--accent);
}
.board-tile.revealed.kind-insight {
  background: #fef3c7;
  border-color: #f59e0b;
}
.board-tile.revealed.kind-eq_intuition,
.board-tile.revealed.kind-body_focus,
.board-tile.revealed.kind-review {
  background: #e4f5ec;
  border-color: #2e6f56;
}
.board-tile.revealed.kind-trap {
  background: #fdecec;
  border-color: #c43e3e;
  color: #991b1b;
}
.board-tile.revealed.kind-crown {
  background: #f3e8ff;
  border-color: #9333ea;
}
.board-tile.revealed.kind-bell,
.board-tile.kind-bell {
  background: #fff7ed;
  border-color: #d97236;
  color: #a54a17;
}
.tile-main {
  font-size: 12px;
  font-weight: 800;
}
.tile-sub {
  font-size: 10px;
  font-weight: 700;
  opacity: 0.85;
}
.tile-clue {
  font-size: 15px;
  font-weight: 800;
}
.tile-fog {
  font-size: 16px;
  font-weight: 800;
  color: var(--ink-soft);
}
.tile-warn-text {
  font-size: 11px;
  font-weight: 800;
  color: #b45309;
}
.board-hud {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.hud-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.hud-box {
  padding: 8px 10px;
  border-radius: 11px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.double-banner {
  padding: 7px 11px;
  border-radius: 10px;
  background: #fef3c7;
  color: #92400e;
  font-size: 12.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.crown-card {
  padding: 12px;
  border-radius: 13px;
  background: #faf5ff;
  border: 1.5px solid #c084fc;
}
.crown-opts {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.crown-opt {
  justify-content: flex-start;
  text-align: left;
  padding: 7px 10px;
  font-size: 12.5px;
}
.crown-fb {
  margin-top: 8px;
  padding: 6px 10px;
  border-radius: 8px;
  background: #fff;
  font-size: 12px;
  font-weight: 700;
}
.board-controls {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.board-log {
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 92px;
}
</style>
