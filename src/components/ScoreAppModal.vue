<script setup lang="ts">
import { computed, ref } from 'vue'
import { EXAM_HALL_BG } from '../assets/art'
import { EXAM_QUIZ_BANK } from '../data/minigameBank'
import { SCHOOL_TIER_LABELS, SUBJECT_META } from '../data/phases'
import { isMajorBoardExam } from '../engine/examBoardEngine'
import { useGameStore } from '../store/useGameStore'
import type { ExamRecord, ExamStrategyId } from '../types/game'
import CharacterAvatar from './CharacterAvatar.vue'
import ExamBoardGame from './ExamBoardGame.vue'
import GameIcon from './GameIcon.vue'
import RankTrendChart from './RankTrendChart.vue'
import SubjectRadarChart from './SubjectRadarChart.vue'

const props = defineProps<{
  mode: 'live' | 'history'
}>()

const store = useGameStore()

const isMajorExam = computed(() => isMajorBoardExam(store.currentTurnInfo))
const canUseHonorSkip = computed(
  () =>
    store.metaProfile.unlockedShopIds.includes('shop_skip_minigame') &&
    store.metaProfile.minigameCleared.examBoard
)

const step = ref<'prep' | 'quiz' | 'board' | 'result'>(
  props.mode === 'live' ? 'prep' : 'result'
)
const strategy = ref<ExamStrategyId>('steady')
const quizIndex = ref(0)
const quizCorrect = ref(0)
const quizFeedback = ref<string | null>(null)
const liveRecord = ref<ExamRecord | null>(null)

const historyIndex = ref(Math.max(0, store.state.examHistory.length - 1))

const displayRecord = computed<ExamRecord | null>(() => {
  if (props.mode === 'live') return liveRecord.value
  return store.state.examHistory[historyIndex.value] ?? null
})

const quizQuestions = computed(() => {
  const pool = EXAM_QUIZ_BANK.filter((q) => q.stage === store.currentStage)
  const offset = store.state.turn % Math.max(1, pool.length)
  return [
    pool[offset % pool.length],
    pool[(offset + 1) % pool.length],
    pool[(offset + 2) % pool.length]
  ]
})

function startExamChallenge(): void {
  if (isMajorExam.value) {
    step.value = 'board'
    return
  }
  quizIndex.value = 0
  quizCorrect.value = 0
  quizFeedback.value = null
  step.value = 'quiz'
}

function submitDirectExam(bonusPct = 0, isMajorBoard = false): void {
  liveRecord.value = store.runExam(strategy.value, bonusPct, isMajorBoard)
  step.value = 'result'
}

function answerQuiz(optIdx: number): void {
  if (quizFeedback.value !== null) return
  const q = quizQuestions.value[quizIndex.value]
  if (optIdx === q.answerIndex) {
    quizCorrect.value += 1
    quizFeedback.value = '回答正确！临场手感 +2%'
  } else {
    quizFeedback.value = `本题应选【${q.options[q.answerIndex]}】（提示：${q.hint}）`
  }
  setTimeout(() => {
    quizFeedback.value = null
    if (quizIndex.value + 1 < quizQuestions.value.length) {
      quizIndex.value += 1
    } else {
      submitDirectExam(quizCorrect.value * 0.02, false)
    }
  }, 850)
}

function close(): void {
  if (props.mode === 'live') {
    store.finishExamModal()
  } else {
    store.activeDrawer = null
  }
}
</script>

<template>
  <div class="modal-backdrop">
    <div class="modal-panel wide">
      <div
        class="app-banner"
        :style="{
          backgroundImage: `linear-gradient(90deg, rgba(39, 83, 130, 0.88), rgba(44, 36, 30, 0.84)), url(${EXAM_HALL_BG})`
        }"
      >
        <div class="app-banner-title">
          <GameIcon name="chart" :size="20" />
          <div>
            <h2>
              {{
                mode === 'live'
                  ? store.currentTurnInfo.examTitle ?? '阶段考核'
                  : '智学查分档案 · 十二年成绩轨迹'
              }}
            </h2>
            <div class="small" style="opacity: 0.9">
              {{ store.state.playerName }} · {{ store.schoolName }}
            </div>
          </div>
        </div>
        <button
          v-if="mode === 'history'"
          type="button"
          class="btn"
          @click="close"
        >
          <GameIcon name="close" :size="15" />
          关闭
        </button>
      </div>

      <!-- STEP 1: 考前策略与挑战选择 -->
      <div v-if="step === 'prep'">
        <p class="muted">
          {{
            isMajorExam
              ? '本次为核心升学大考！先选答题策略，再进入「5×5 脑洞翻格连线」博弈（认真走盘期望远高于跳过）：'
              : '选择考场答题策略，并可通过“考前热身 3 题速答”争取最高 +6% 临场发挥加成：'
          }}
        </p>
        <div class="strat-row">
          <button
            type="button"
            :class="['strat-card', strategy === 'steady' ? 'active' : '']"
            @click="strategy = 'steady'"
          >
            <strong>稳健保底</strong>
            <div class="small muted">优先拿下会做的中低档题，发挥波动极小（略微加分）</div>
          </button>
          <button
            type="button"
            :class="['strat-card', strategy === 'ambitious' ? 'active' : '']"
            @click="strategy = 'ambitious'"
          >
            <strong>死磕压轴博高分</strong>
            <div class="small muted">智力 Lv.4+ 时收益极高；若智力不足可能卡壳丢分</div>
          </button>
          <button
            type="button"
            :class="['strat-card', strategy === 'careful' ? 'active' : '']"
            @click="strategy = 'careful'"
          >
            <strong>留足时间仔细复查</strong>
            <div class="small muted">自律 ≥ 50 时有效减少粗心扣分，大考多 1 步并标陷阱</div>
          </button>
        </div>

        <div class="prep-actions">
          <button type="button" class="btn btn-primary" @click="startExamChallenge">
            <GameIcon name="sparkle" :size="15" />
            {{
              isMajorExam
                ? '进入大考棋盘「脑洞翻格连线」（最高 +11%）'
                : '开启考前热身速答（最高 +6% 加成）'
            }}
          </button>
          <button
            v-if="canUseHonorSkip"
            type="button"
            class="btn btn-soft"
            @click="submitDirectExam(0.075, false)"
          >
            ★ 时光档案馆一键高分跳过（+7.5% 发挥）
          </button>
          <button type="button" class="btn" @click="submitDirectExam(0, false)">
            <GameIcon name="bolt" :size="15" />
            直接交卷出分（无小游戏加成）
          </button>
        </div>
      </div>

      <ExamBoardGame
        v-else-if="step === 'board'"
        :strategy="strategy"
        @finish="(pct, isMajor) => submitDirectExam(pct, isMajor)"
      />

      <div v-else-if="step === 'quiz' && quizQuestions[quizIndex]">
        <div class="quiz-head">
          <span class="badge badge-accent">
            第 {{ quizIndex + 1 }}/3 题 · {{ quizQuestions[quizIndex].subjectName }}
          </span>
          <span class="small muted">已答对 {{ quizCorrect }} 题</span>
        </div>
        <h3 style="margin: 14px 0">{{ quizQuestions[quizIndex].question }}</h3>
        <div class="quiz-opts">
          <button
            v-for="(opt, idx) in quizQuestions[quizIndex].options"
            :key="idx"
            type="button"
            class="btn quiz-opt"
            @click="answerQuiz(idx)"
          >
            {{ ['A', 'B', 'C', 'D'][idx] }}. {{ opt }}
          </button>
        </div>
        <div v-if="quizFeedback" class="feedback-banner">
          {{ quizFeedback }}
        </div>
      </div>

      <!-- STEP 3: 成绩单 -->
      <div v-else>
        <div v-if="mode === 'history' && store.state.examHistory.length > 0" class="history-tabs">
          <button
            v-for="(rec, idx) in store.state.examHistory"
            :key="rec.examId + idx"
            type="button"
            :class="['btn', historyIndex === idx ? 'btn-primary' : '']"
            @click="historyIndex = idx"
          >
            {{ rec.examTitle }}
          </button>
        </div>

        <div v-if="!displayRecord" class="muted">
          还没有参加过正式考试，推进回合即可迎来首次期中/学业抽测。
        </div>

        <div v-else class="report-layout">
          <div class="summary-strip">
            <div class="metric">
              <span class="small muted">总分 / 满分</span>
              <strong>{{ displayRecord.totalScore }} / {{ displayRecord.fullTotalScore }}</strong>
            </div>
            <div class="metric">
              <span class="small muted">年级排名</span>
              <strong>
                第 {{ displayRecord.gradeRank }} 名
                <span
                  v-if="displayRecord.rankDelta !== null"
                  :style="{
                    color: displayRecord.rankDelta <= 0 ? '#2e6f56' : '#c43e3e',
                    fontSize: '13px'
                  }"
                >
                  ({{ displayRecord.rankDelta <= 0 ? `上升${-displayRecord.rankDelta}` : `下滑${displayRecord.rankDelta}` }})
                </span>
              </strong>
            </div>
            <div class="metric">
              <span class="small muted">奖学金 / 家庭信任</span>
              <strong style="color: #2e6f56">
                +¥{{ displayRecord.rewardMoney }} · 信任 +{{ displayRecord.rewardTrust ?? 2 }}
              </strong>
            </div>
          </div>

          <div v-if="displayRecord.newSchoolTier" class="promo-banner">
            <GameIcon name="trophy" :size="15" />
            <span>
              升学分班结果已出：进入
              <strong>
                {{
                  SCHOOL_TIER_LABELS[displayRecord.newSchoolTier][
                    displayRecord.examType === 'placement' ? 'middle' : 'high'
                  ]
                }}
              </strong>
            </span>
          </div>

          <div class="report-body">
            <div>
              <table class="score-table">
                <thead>
                  <tr>
                    <th>学科</th>
                    <th>原始分</th>
                    <th>计入总分</th>
                    <th v-if="displayRecord.stage !== 'elementary'">AI水分反噬</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="s in displayRecord.subjectScores" :key="s.subjectId">
                    <td><strong>{{ s.name }}</strong></td>
                    <td>{{ s.rawScore }} / {{ s.fullScore }}</td>
                    <td>
                      <strong>{{ s.scaledScore }}</strong>
                      <span
                        v-if="s.scaledScore !== s.rawScore"
                        class="badge badge-accent"
                        style="margin-left: 4px"
                      >
                        赋分
                      </span>
                    </td>
                    <td v-if="displayRecord.stage !== 'elementary'">
                      <span v-if="s.inflatedPenalty > 0" style="color: #c43e3e">
                        -{{ s.inflatedPenalty }} 分
                      </span>
                      <span v-else class="muted">-</span>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div class="diag-box">
                <CharacterAvatar character-id="teacher" :stage="store.currentStage" :size="54" rounded="circle" />
                <div>
                  <div><strong>班主任诊断：</strong>{{ displayRecord.comment }}</div>
                  <div class="small muted" style="margin-top: 3px">
                    建议补强短板：{{ SUBJECT_META[displayRecord.weakestSubject].name }}
                  </div>
                </div>
              </div>
            </div>

            <div class="charts-col">
              <div class="chart-card">
                <div class="small" style="font-weight: 700; margin-bottom: 4px">学科能力雷达</div>
                <SubjectRadarChart :scores="displayRecord.subjectScores" />
              </div>
              <div class="chart-card">
                <div class="small" style="font-weight: 700; margin-bottom: 4px">历次年级排名走势</div>
                <RankTrendChart :history="store.state.examHistory" />
              </div>
            </div>
          </div>

          <div v-if="mode === 'live'" style="margin-top: 16px; text-align: right">
            <button type="button" class="btn btn-primary" @click="close">
              确认成绩单并返回
              <GameIcon name="arrowRight" :size="15" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.app-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 15px 18px;
  border-radius: 15px;
  background-size: cover;
  background-position: center;
  color: #fff;
  margin-bottom: 14px;
  border: 1.5px solid var(--border-ink);
}
.app-banner-title {
  display: flex;
  align-items: center;
  gap: 12px;
}
.app-banner-title h2 {
  margin: 0;
  font-size: 18px;
}
.strat-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 10px;
  margin: 12px 0;
}
.strat-card {
  text-align: left;
  padding: 12px;
  border-radius: 13px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
}
.strat-card.active {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.prep-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
}
.quiz-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.quiz-opts {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}
.quiz-opt {
  text-align: left;
  justify-content: flex-start;
  padding: 12px 14px;
}
.feedback-banner {
  margin-top: 14px;
  padding: 10px 14px;
  border-radius: 12px;
  background: var(--paper-soft);
  font-weight: 700;
}
.history-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}
.summary-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}
.metric {
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
  border-radius: 13px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
}
.metric strong {
  font-size: 17px;
}
.promo-banner {
  margin-bottom: 14px;
  padding: 10px 14px;
  border-radius: 12px;
  background: #e4f5ec;
  color: #1f6448;
  display: flex;
  align-items: center;
  gap: 8px;
}
.report-body {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: 16px;
}
@media (max-width: 780px) {
  .report-body {
    grid-template-columns: 1fr;
  }
}
.score-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.score-table th,
.score-table td {
  padding: 8px 6px;
  border-bottom: 1px solid var(--border-warm);
  text-align: left;
}
.diag-box {
  margin-top: 12px;
  padding: 11px 13px;
  border-radius: 12px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.charts-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.chart-card {
  padding: 11px 12px;
  border: 1px solid var(--border-warm);
  border-radius: 14px;
  background: var(--paper-soft);
  display: flex;
  flex-direction: column;
  align-items: center;
}
</style>
