<script setup lang="ts">
import { computed, ref } from 'vue'
import { EXAM_QUIZ_BANK } from '../data/minigameBank'
import { SCHOOL_TIER_LABELS, SUBJECT_META } from '../data/phases'
import { isMajorBoardExam } from '../engine/examBoardEngine'
import { useGameStore } from '../store/useGameStore'
import type { ExamRecord, ExamStrategyId } from '../types/game'
import CharacterAvatar from './CharacterAvatar.vue'
import ExamBoardGame from './ExamBoardGame.vue'
import GameIcon from './GameIcon.vue'
import UiIcon from './UiIcon.vue'
import { subjectIcon } from '../ui/iconAssets'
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

// 展示层辅助：与上一场同名科目对比（仅用于档案趋势箭头，不参与任何结算）
const trendBase = computed<ExamRecord | null>(() => {
  const rec = displayRecord.value
  if (!rec) return null
  const idx = store.state.examHistory.indexOf(rec)
  if (idx <= 0) return null
  return store.state.examHistory[idx - 1] ?? null
})

function subjectTrend(subjectId: string, rawScore: number): number | null {
  const base = trendBase.value
  if (!base) return null
  const prev = base.subjectScores.find((s) => s.subjectId === subjectId)
  if (!prev) return null
  return rawScore - prev.rawScore
}

function trendInfo(subjectId: string, rawScore: number): { text: string; tone: string } {
  const diff = subjectTrend(subjectId, rawScore)
  if (diff === null) return { text: '—', tone: '' }
  if (diff === 0) return { text: '持平', tone: '' }
  return {
    text: `${diff > 0 ? '+' : ''}${diff}`,
    tone: diff > 0 ? 'badge-buff' : 'badge-debuff'
  }
}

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
    <div class="modal-panel wide score-panel">
      <div class="tape-label modal-tape">
        {{ mode === 'live' ? '现场考核' : '查分档案' }}
      </div>
      <button
        v-if="mode === 'history'"
        type="button"
        class="icon-square score-close"
        title="关闭查分档案"
        @click="close"
      >
        <GameIcon name="close" :size="15" />
      </button>

      <div class="score-sheet">
        <!-- 档案抬头 -->
        <header class="archive-head">
          <div class="archive-title">
            <span class="label-cap">STUDENT AGE · 成长档案 · 学业成绩</span>
            <h2 class="archive-name">
              <GameIcon name="chart" :size="20" />
              {{
                mode === 'live'
                  ? store.currentTurnInfo.examTitle ?? '阶段考核'
                  : '智学查分档案'
              }}
            </h2>
            <p class="archive-sub">
              {{ store.state.playerName }} · {{ store.schoolName }} · {{ store.stageLabel }}
              <span v-if="mode === 'history'" class="archive-sub-extra">
                · 共计 {{ store.state.examHistory.length }} 份成绩单
              </span>
            </p>
          </div>
          <div class="archive-meta">
            <span class="archive-no">档案编号 SA-{{ String(store.state.turn).padStart(3, '0') }}</span>
            <div class="archive-badges">
              <span class="badge">
                {{ displayRecord?.year ?? store.currentTurnInfo.year }} 学年
              </span>
              <span class="badge badge-accent">
                {{ displayRecord?.examTitle ?? store.currentTurnInfo.periodLabel }}
              </span>
            </div>
          </div>
        </header>

        <!-- STEP 1：考前策略 -->
        <div v-if="step === 'prep'" class="step-body">
          <div class="advisor-note">
            <GameIcon name="chat" :size="15" />
            <p>
              {{
                isMajorExam
                  ? '本次为核心升学大考！先选答题策略，再进入「5×5 脑洞翻格连线」博弈（认真走盘期望远高于跳过）：'
                  : '选择考场答题策略，并可通过“考前热身 3 题速答”争取最高 +6% 临场发挥加成：'
              }}
            </p>
          </div>

          <div class="strat-row">
            <button
              type="button"
              :class="['strat-card', strategy === 'steady' ? 'active' : '']"
              @click="strategy = 'steady'"
            >
              <span class="strat-tag">A</span>
              <span class="strat-check">
                <GameIcon name="check" :size="12" />
              </span>
              <strong>稳健保底</strong>
              <span class="small muted">优先拿下会做的中低档题，发挥波动极小（略微加分）</span>
            </button>
            <button
              type="button"
              :class="['strat-card', strategy === 'ambitious' ? 'active' : '']"
              @click="strategy = 'ambitious'"
            >
              <span class="strat-tag">B</span>
              <span class="strat-check">
                <GameIcon name="check" :size="12" />
              </span>
              <strong>死磕压轴博高分</strong>
              <span class="small muted">智力 Lv.4+ 时收益极高；若智力不足可能卡壳丢分</span>
            </button>
            <button
              type="button"
              :class="['strat-card', strategy === 'careful' ? 'active' : '']"
              @click="strategy = 'careful'"
            >
              <span class="strat-tag">C</span>
              <span class="strat-check">
                <GameIcon name="check" :size="12" />
              </span>
              <strong>留足时间仔细复查</strong>
              <span class="small muted">自律 ≥ 50 时有效减少粗心扣分，大考多 1 步并标陷阱</span>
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
              <GameIcon name="trophy" :size="14" />
              时光档案馆一键高分跳过（+7.5% 发挥）
            </button>
            <button type="button" class="btn" @click="submitDirectExam(0, false)">
              <GameIcon name="bolt" :size="15" />
              直接交卷出分（无小游戏加成）
            </button>
          </div>
        </div>

        <!-- STEP 2：大考棋盘 -->
        <ExamBoardGame
          v-else-if="step === 'board'"
          :strategy="strategy"
          @finish="(pct, isMajor) => submitDirectExam(pct, isMajor)"
        />

        <!-- STEP 2：热身速答 -->
        <div v-else-if="step === 'quiz' && quizQuestions[quizIndex]" class="step-body">
          <div class="quiz-sheet">
            <div class="quiz-head">
              <div class="quiz-head-left">
                <span class="label-cap">考前热身 · 速答</span>
                <span class="badge badge-accent">
                  第 {{ quizIndex + 1 }}/3 题 · {{ quizQuestions[quizIndex].subjectName }}
                </span>
              </div>
              <span class="quiz-score">
                已答对 <b>{{ quizCorrect }}</b> 题
              </span>
            </div>

            <span class="progress-track quiz-progress">
              <span
                class="progress-fill quiz-fill"
                :style="{ width: `${((quizIndex + 1) / 3) * 100}%` }"
              />
            </span>

            <h3 class="quiz-question">{{ quizQuestions[quizIndex].question }}</h3>

            <div class="quiz-opts">
              <button
                v-for="(opt, idx) in quizQuestions[quizIndex].options"
                :key="idx"
                type="button"
                class="choice-chip quiz-opt"
                @click="answerQuiz(idx)"
              >
                <span class="opt-key">{{ ['A', 'B', 'C', 'D'][idx] }}</span>
                <span class="opt-text">{{ opt }}</span>
              </button>
            </div>
          </div>

          <div
            v-if="quizFeedback"
            :class="[
              'feedback-banner',
              quizFeedback.startsWith('回答正确') ? 'badge-buff' : 'badge-debuff'
            ]"
          >
            <GameIcon
              :name="quizFeedback.startsWith('回答正确') ? 'check' : 'warning'"
              :size="14"
            />
            {{ quizFeedback }}
          </div>
        </div>

        <!-- STEP 3：成绩单 -->
        <div v-else class="result-body">
          <div
            v-if="mode === 'history' && store.state.examHistory.length > 0"
            class="file-tabs"
          >
            <button
              v-for="(rec, idx) in store.state.examHistory"
              :key="rec.examId + idx"
              type="button"
              :class="['file-tab', historyIndex === idx ? 'active' : '']"
              @click="historyIndex = idx"
            >
              {{ rec.examTitle }}
            </button>
          </div>

          <div v-if="!displayRecord" class="empty-sheet">
            <span class="empty-stamp" aria-hidden="true">待考</span>
            <div class="empty-copy">
              <strong>档案暂时空白</strong>
              <p class="small muted">
                还没有参加过正式考试，推进回合即可迎来首次期中/学业抽测。
              </p>
            </div>
          </div>

          <div v-else class="report-layout">
            <!-- 成绩单抬头 -->
            <section class="report-hero">
              <div class="hero-score-block">
                <span class="label-cap">总分 / 满分</span>
                <div class="hero-score">
                  <b>{{ displayRecord.totalScore }}</b>
                  <span class="hero-full">/ {{ displayRecord.fullTotalScore }}</span>
                </div>
                <div class="hero-sub">
                  <span>{{ displayRecord.examTitle }}</span>
                  <span class="hero-dot">·</span>
                  <span>{{ displayRecord.year }} 年</span>
                </div>
              </div>

              <div class="hero-metrics">
                <div class="hero-metric">
                  <span class="label-cap">年级排名</span>
                  <div class="hero-metric-value">
                    <b>第 {{ displayRecord.gradeRank }} 名</b>
                    <span
                      v-if="displayRecord.rankDelta !== null"
                      :class="[
                        'badge',
                        displayRecord.rankDelta <= 0 ? 'badge-buff' : 'badge-debuff'
                      ]"
                    >
                      {{
                        displayRecord.rankDelta <= 0
                          ? `↑ 上升 ${-displayRecord.rankDelta}`
                          : `↓ 下滑 ${displayRecord.rankDelta}`
                      }}
                    </span>
                  </div>
                </div>
                <div class="hero-metric">
                  <span class="label-cap">奖学金</span>
                  <b class="hero-metric-num buff">+¥{{ displayRecord.rewardMoney }}</b>
                </div>
                <div class="hero-metric">
                  <span class="label-cap">家庭信任</span>
                  <b class="hero-metric-num buff">+{{ displayRecord.rewardTrust ?? 2 }}</b>
                </div>
                <div class="hero-metric">
                  <span class="label-cap">超过同龄人</span>
                  <b class="hero-metric-num">{{ displayRecord.percentile }}%</b>
                </div>
              </div>

              <div class="hero-seal" aria-hidden="true">
                <span class="seal-label">
                  {{
                    displayRecord.percentile >= 90
                      ? '优秀'
                      : displayRecord.percentile >= 75
                        ? '良好'
                        : displayRecord.percentile >= 60
                          ? '合格'
                          : '待进'
                  }}
                </span>
                <span class="seal-sub">智学档案</span>
                <span class="seal-year">{{ displayRecord.year }}</span>
              </div>
            </section>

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
              <section class="ledger-card">
                <div class="ledger-head">
                  <span class="label-cap">各科成绩明细</span>
                  <span class="small muted">原始分 / 计入总分</span>
                </div>

                <div
                  :class="[
                    'score-grid',
                    displayRecord.stage !== 'elementary' ? 'with-water' : ''
                  ]"
                >
                  <div class="score-row score-row-head">
                    <span class="cell-subject">科目</span>
                    <span class="cell-num">分数</span>
                    <span class="cell-num">满分</span>
                    <span class="cell-num">较上次</span>
                    <span v-if="displayRecord.stage !== 'elementary'" class="cell-num">水分</span>
                  </div>

                  <div
                    v-for="s in displayRecord.subjectScores"
                    :key="s.subjectId"
                    class="score-row"
                  >
                    <span class="cell-subject">
                      <UiIcon :name="subjectIcon(s.subjectId)" :size="17" />
                      <b>{{ s.name }}</b>
                      <span v-if="s.scaledScore !== s.rawScore" class="badge badge-accent">
                        赋分 {{ s.scaledScore }}
                      </span>
                    </span>
                    <span class="cell-num score-raw">{{ s.rawScore }}</span>
                    <span class="cell-num score-full">{{ s.fullScore }}</span>
                    <span class="cell-num">
                      <span
                        :class="['badge', trendInfo(s.subjectId, s.rawScore).tone]"
                        title="与上一场同名科目原始分对比"
                      >
                        {{ trendInfo(s.subjectId, s.rawScore).text }}
                      </span>
                    </span>
                    <span v-if="displayRecord.stage !== 'elementary'" class="cell-num">
                      <span v-if="s.inflatedPenalty > 0" class="badge badge-debuff">
                        -{{ s.inflatedPenalty }} 分
                      </span>
                      <span v-else class="muted">—</span>
                    </span>
                  </div>

                  <div class="score-row score-row-total">
                    <span class="cell-subject">合计</span>
                    <span class="cell-num score-raw">{{ displayRecord.totalScore }}</span>
                    <span class="cell-num score-full">{{ displayRecord.fullTotalScore }}</span>
                    <span class="cell-total-rate">
                      得分率
                      <b>
                        {{
                          Math.round(
                            (displayRecord.totalScore / displayRecord.fullTotalScore) * 100
                          )
                        }}%
                      </b>
                    </span>
                  </div>
                </div>

                <div class="ledger-foot small muted">
                  注：赋分科目按 30–100 等级换算；「水分」为虚假掌握度在考场上的扣分。
                </div>

                <div class="diag-box">
                  <CharacterAvatar
                    character-id="teacher"
                    :stage="store.currentStage"
                    :size="54"
                    rounded="circle"
                  />
                  <div class="diag-copy">
                    <div class="diag-line">
                      <span class="diag-stamp">班主任诊断</span>
                      {{ displayRecord.comment }}
                    </div>
                    <div class="small muted diag-sub">
                      建议补强短板：{{ SUBJECT_META[displayRecord.weakestSubject].name }}
                    </div>
                  </div>
                </div>
              </section>

              <aside class="charts-col">
                <div class="chart-card">
                  <span class="label-cap">学科能力雷达</span>
                  <SubjectRadarChart :scores="displayRecord.subjectScores" />
                </div>
                <div class="chart-card">
                  <span class="label-cap">历次年级排名走势</span>
                  <RankTrendChart :history="store.state.examHistory" />
                </div>
              </aside>
            </div>

            <div v-if="mode === 'live'" class="live-footer">
              <span class="small muted">成绩单已归档，返回场景继续本回合行动。</span>
              <button type="button" class="btn btn-primary" @click="close">
                确认成绩单并返回
                <GameIcon name="arrowRight" :size="15" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ============ 弹窗外壳（胶带 + 内部滚动） ============ */
.score-panel {
  display: flex;
  flex-direction: column;
  overflow: visible;
  padding: 20px 20px 18px;
}

.score-sheet {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 6px 4px 2px;
}

.score-close {
  position: absolute;
  top: 14px;
  right: 16px;
  z-index: 4;
}

/* ============ 档案抬头 ============ */
.archive-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 2px 44px 9px 2px;
  margin-bottom: 10px;
  border-bottom: 1.5px dashed var(--border-warm);
}

.archive-title {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.archive-name {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-display);
  font-size: 24px;
  letter-spacing: 0.04em;
  color: #52381c;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.8);
}

.archive-sub {
  margin: 0;
  font-size: 12px;
  color: var(--ink-soft);
}

.archive-sub-extra {
  color: var(--ink-faint);
}

.archive-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  flex-shrink: 0;
}

.archive-no {
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: var(--ink-faint);
  font-variant-numeric: tabular-nums;
}

.archive-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  justify-content: flex-end;
}

/* ============ 通用小节 ============ */
.step-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.advisor-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 12px;
  border: 1.5px dashed var(--border-warm);
  border-radius: 11px;
  background: linear-gradient(180deg, rgba(255, 253, 246, 0.92), rgba(248, 237, 214, 0.86));
  color: var(--ink);
}

.advisor-note p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
}

/* ============ 考前策略 ============ */
.strat-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(212px, 1fr));
  gap: 10px;
}

.strat-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  padding: 12px 13px 11px 13px;
  text-align: left;
  border: 1.5px solid var(--border-warm);
  border-radius: 13px;
  background: linear-gradient(180deg, #fffdf6, #f7ecd9);
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.12);
  color: var(--ink);
  transition: transform 0.13s ease, box-shadow 0.13s ease, border-color 0.13s ease;
}

.strat-card:hover {
  transform: translateY(-2px);
  border-color: var(--tan-deep);
  box-shadow: 0 4px 0 rgba(122, 88, 52, 0.16), 0 12px 22px rgba(58, 40, 24, 0.16);
}

.strat-card.active {
  border-color: var(--accent);
  background: linear-gradient(180deg, var(--accent-soft), #fbf4e0);
  box-shadow:
    0 0 0 1px var(--accent),
    0 3px 0 rgba(122, 88, 52, 0.18),
    0 12px 22px rgba(58, 40, 24, 0.16);
}

.strat-tag {
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  border: 1.5px solid var(--wood);
  background: linear-gradient(180deg, #fffdf5, #f0d9ae);
  font-family: var(--font-display);
  font-size: 12px;
  font-weight: 700;
  color: #6a4a25;
}

.strat-card strong {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: #4a331d;
}

.strat-card.active strong {
  color: var(--accent-text);
}

.strat-check {
  position: absolute;
  top: 0;
  right: 0;
  width: 26px;
  height: 26px;
  display: none;
  place-items: center;
  border-radius: 0 12px 0 12px;
  background: var(--accent);
  color: #fffdf6;
}

.strat-card.active .strat-check {
  display: grid;
}

.prep-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
  padding-top: 2px;
}

.prep-actions .btn {
  padding: 8px 15px;
}

/* ============ 热身速答 ============ */
.quiz-sheet {
  padding: 13px 15px 14px;
  border: 1.5px solid var(--border-warm);
  border-radius: 15px;
  background: linear-gradient(180deg, rgba(255, 253, 246, 0.96), rgba(247, 236, 216, 0.9));
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.12);
}

.quiz-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.quiz-head-left {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
}

.quiz-score {
  font-size: 12px;
  color: var(--ink-soft);
  flex-shrink: 0;
}

.quiz-score b {
  font-family: var(--font-display);
  font-size: 19px;
  color: #52381c;
}

.quiz-progress {
  height: 6px;
  margin: 10px 0 4px;
}

.quiz-progress .progress-fill {
  display: block;
  background: linear-gradient(90deg, var(--tan-deep), var(--gold));
}

.quiz-question {
  margin: 10px 0 12px;
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.65;
  color: #4a331d;
}

.quiz-opts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}

.quiz-opt {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  width: 100%;
  padding: 10px 13px;
  font-size: 13px;
  line-height: 1.5;
}

.opt-key {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  display: grid;
  place-items: center;
  border-radius: 6px;
  border: 1px solid var(--border-warm);
  background: var(--paper-card);
  font-family: var(--font-display);
  font-size: 11.5px;
  font-weight: 700;
  color: #8a5a1a;
}

.feedback-banner {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 9px 13px;
  border: 1px solid;
  border-radius: 11px;
  font-size: 12.5px;
  font-weight: 700;
  line-height: 1.5;
}

/* ============ 档案索引标签 ============ */
.file-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.file-tab {
  position: relative;
  padding: 6px 12px;
  border: 1.5px solid var(--border-warm);
  border-radius: 10px 10px 3px 3px;
  background: linear-gradient(180deg, #f7ead2, #efe0c2);
  color: var(--ink-soft);
  font-size: 11.5px;
  font-weight: 700;
  transition: transform 0.12s ease, background 0.12s ease, color 0.12s ease;
}

.file-tab:hover {
  transform: translateY(-1px);
  color: #6a4a25;
}

.file-tab.active {
  background: var(--paper-card);
  border-color: var(--wood);
  color: #52381c;
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.16);
}

/* ============ 成绩单抬头 ============ */
.report-layout {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.report-hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1.45fr) 116px;
  align-items: center;
  gap: 14px;
  padding: 11px 15px 11px 16px;
  border: 1.5px solid var(--wood);
  border-radius: 16px;
  background:
    linear-gradient(180deg, rgba(255, 253, 246, 0.98), rgba(248, 238, 218, 0.94));
  box-shadow:
    0 2px 0 rgba(122, 88, 52, 0.16),
    inset 0 0 0 4px rgba(255, 253, 246, 0.65);
}

.hero-score-block {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.hero-score {
  display: flex;
  align-items: baseline;
  gap: 6px;
  line-height: 1;
}

.hero-score b {
  font-family: var(--font-display);
  font-size: 52px;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: #4a331d;
  text-shadow: 0 2px 0 rgba(255, 255, 255, 0.7);
  font-variant-numeric: tabular-nums;
}

.hero-full {
  font-size: 15px;
  font-weight: 700;
  color: var(--ink-faint);
}

.hero-sub {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  color: var(--ink-soft);
}

.hero-dot {
  opacity: 0.5;
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 12px;
}

.hero-metric {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.hero-metric-value {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
}

.hero-metric-value b {
  font-size: 15px;
  font-weight: 800;
  color: #4a331d;
  font-variant-numeric: tabular-nums;
}

.hero-metric-num {
  font-size: 16px;
  font-weight: 800;
  color: #4a331d;
  font-variant-numeric: tabular-nums;
}

.hero-metric-num.buff {
  color: #2f6b40;
}

/* 纸面印章式圆章 */
.hero-seal {
  position: relative;
  width: 108px;
  height: 108px;
  justify-self: end;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  border: 2.5px solid rgba(150, 50, 44, 0.78);
  border-radius: 50%;
  color: #96322c;
  transform: rotate(-8deg);
  opacity: 0.9;
  box-shadow: inset 0 0 0 4px rgba(150, 50, 44, 0.12);
}

.seal-label {
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 0.1em;
  line-height: 1.1;
}

.seal-sub {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.2em;
  opacity: 0.9;
}

.seal-year {
  font-size: 9px;
  letter-spacing: 0.12em;
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
}

.promo-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 13px;
  border: 1.5px solid rgba(78, 140, 99, 0.42);
  border-radius: 11px;
  background: linear-gradient(180deg, #eef7ef, #e0efe2);
  color: #2f6b40;
  font-size: 12.5px;
  font-weight: 700;
}

/* ============ 成绩明细 + 图表 ============ */
.report-body {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(264px, 1fr);
  gap: 12px;
  align-items: start;
}

@media (max-width: 820px) {
  .report-body {
    grid-template-columns: minmax(0, 1fr);
  }

  .report-hero {
    grid-template-columns: minmax(0, 1fr) 96px;
  }

  .hero-metrics {
    grid-column: 1 / -1;
    grid-row: 2;
  }
}

.ledger-card {
  padding: 10px 14px 10px;
  border: 1.5px solid var(--border-warm);
  border-radius: 15px;
  background: linear-gradient(180deg, rgba(255, 253, 246, 0.96), rgba(247, 236, 216, 0.9));
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.12);
}

.ledger-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 8px;
  border-bottom: 1.5px dashed var(--border-warm);
}

.score-grid {
  display: flex;
  flex-direction: column;
  margin-top: 2px;
}

.score-row {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) 48px 48px 88px;
  align-items: center;
  gap: 6px;
  padding: 6px 4px;
  border-bottom: 1px dashed rgba(185, 139, 87, 0.42);
  font-variant-numeric: tabular-nums;
}

.score-grid.with-water .score-row {
  grid-template-columns: minmax(0, 1.6fr) 44px 44px 84px 74px;
}

.score-row-head {
  padding: 4px;
  border-bottom: 1.5px solid rgba(185, 139, 87, 0.5);
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: var(--ink-faint);
}

.cell-subject {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 12.5px;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
}

.score-row-head .cell-subject {
  font-size: 10.5px;
}

.cell-subject b {
  font-weight: 800;
  color: #4a331d;
}

.subject-dot {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 3px;
  box-shadow: inset 0 0 0 1px rgba(80, 58, 35, 0.22);
}

.cell-num {
  text-align: right;
  font-size: 12px;
  color: var(--ink-soft);
  white-space: nowrap;
}

.score-row-head .cell-num {
  font-size: 10.5px;
  letter-spacing: 0.12em;
  color: var(--ink-faint);
}

.score-raw {
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  color: #4a331d;
}

.score-full {
  color: var(--ink-faint);
}

.score-row-total {
  border-bottom: none;
  border-top: 1.5px solid rgba(185, 139, 87, 0.5);
  margin-top: 2px;
  padding-top: 9px;
}

.score-row-total .cell-subject {
  font-weight: 800;
  color: #52381c;
}

.cell-total-rate {
  grid-column: 4 / -1;
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 4px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: var(--ink-faint);
  font-variant-numeric: tabular-nums;
}

.cell-total-rate b {
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: #4a331d;
}

.ledger-foot {
  margin-top: 6px;
  padding-top: 7px;
  border-top: 1.5px dashed var(--border-warm);
  line-height: 1.5;
}

.diag-box {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
  padding: 8px 12px;
  border: 1.5px dashed var(--border-warm);
  border-radius: 12px;
  background: rgba(255, 253, 246, 0.72);
}

.diag-copy {
  min-width: 0;
}

.diag-line {
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--ink);
}

.diag-stamp {
  display: inline-block;
  margin-right: 5px;
  padding: 1px 7px;
  border: 1px solid rgba(150, 50, 44, 0.5);
  border-radius: 6px;
  color: #96322c;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
}

.diag-sub {
  margin-top: 3px;
}

.charts-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.chart-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 12px 7px;
  border: 1.5px solid var(--border-warm);
  border-radius: 14px;
  background: linear-gradient(180deg, rgba(255, 253, 246, 0.96), rgba(247, 236, 216, 0.9));
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.1);
}

.chart-card .label-cap {
  align-self: flex-start;
}

/* ============ 空档案 ============ */
.empty-sheet {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 18px;
  border: 1.5px dashed var(--border-warm);
  border-radius: 14px;
  background: rgba(255, 253, 246, 0.7);
}

.empty-stamp {
  flex-shrink: 0;
  width: 62px;
  height: 62px;
  display: grid;
  place-items: center;
  border: 2px solid rgba(150, 50, 44, 0.55);
  border-radius: 50%;
  color: #96322c;
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.06em;
  transform: rotate(-8deg);
  opacity: 0.8;
}

.empty-copy strong {
  display: block;
  margin-bottom: 3px;
  font-family: var(--font-display);
  font-size: 16px;
  color: #52381c;
}

.empty-copy p {
  margin: 0;
  line-height: 1.6;
}

/* ============ 现场确认 ============ */
.live-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 4px;
}

@media (max-width: 720px) {
  .score-panel {
    padding: 18px 14px 14px;
  }

  .archive-head {
    padding-right: 30px;
  }

  .quiz-opts {
    grid-template-columns: minmax(0, 1fr);
  }

  .hero-score b {
    font-size: 40px;
  }
}
</style>
