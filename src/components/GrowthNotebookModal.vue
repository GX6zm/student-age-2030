<script setup lang="ts">
import { computed, ref } from 'vue'
import { BOOK_THEME_BONUSES, BOOKS, KEEPSAKES } from '../data/booksAndKeepsakes'
import { CHARACTER_ROUTE_EVENTS, CLASSMATE_ROUTE_SUMMARIES } from '../data/characterRoutes'
import { CLASSMATES } from '../data/characters'
import { EXAM_QUIZ_BANK } from '../data/minigameBank'
import { SUBJECT_META } from '../data/phases'
import { LOVE_MILESTONES, getRomancePartnerId, getRomanceTier } from '../data/romance'
import { STRATEGY_CARDS } from '../data/strategies'
import {
  ACH_INCENTIVES,
  ATTR_RANK_LABELS,
  ATTR_THRESHOLDS,
  EXP_THRESHOLDS,
  EXPLORE_PERKS,
  HIGH_SCHOOL_STRATEGIES,
  HIGH_SCHOOL_STRATEGY_COSTS,
  METHODOLOGIES,
  PERSONALITY_MECHANISMS,
  TENDENCY_META,
  VALUES_LIST,
  WORLDVIEWS
} from '../data/studentAgeRules'
import { estimateSubjectScore, getFullScoreForStage } from '../engine/academicEngine'
import {
  getAttrLevel,
  getAttrGainMultiplier,
  getMaxFollowedCount,
  getNextAttrThreshold,
  getRelationTier,
  getTraitEffectiveness
} from '../engine/studentAgeEngine'
import { isStrategyUnlocked } from '../engine/turnEngine'
import { useGameStore, type NotebookTab } from '../store/useGameStore'
import type { EventDef, StageId } from '../types/game'
import CharacterAvatar from './CharacterAvatar.vue'
import GameIcon from './GameIcon.vue'
import UiIcon from './UiIcon.vue'
import { subjectIcon } from '../ui/iconAssets'
import RankTrendChart from './RankTrendChart.vue'

const store = useGameStore()
const previewStage = ref<StageId>(store.currentStage)

const tabs: Array<{ id: NotebookTab; label: string; color: string; icon: string }> = [
  { id: 'profile', label: '档案', color: '#4e7fb0', icon: 'cards' },
  { id: 'academics', label: '学业', color: '#4e8c63', icon: 'chart' },
  { id: 'build', label: '构筑', color: '#c9762f', icon: 'bolt' },
  { id: 'social', label: '羁绊', color: '#b76b7e', icon: 'heart' },
  { id: 'collection', label: '书架', color: '#8b6a42', icon: 'book' },
  { id: 'cg', label: '画廊', color: '#a0778f', icon: 'sparkle' },
  { id: 'log', label: '手账', color: '#c98a2c', icon: 'calendar' }
]

/* 学科色统一调成暖色纸面体系（仅用于进度条表现） */
const SUBJECT_TONES: Record<string, string> = {
  chinese: '#c9762f',
  math: '#4e7fb0',
  english: '#a8724f',
  general: '#4e8c63',
  physics: '#5b86a8',
  chemistry: '#5d8f76',
  biology: '#7a9a5a',
  politics: '#b5604a',
  history: '#b0824e',
  geography: '#d5a45c',
  pe: '#d1813c'
}

function subjectTone(sid: string): string {
  return SUBJECT_TONES[sid] ?? '#b98b57'
}

function socialCapacityPct(): number {
  const cap = store.socialCapacity
  if (!cap.total) return 0
  return Math.max(0, Math.min(100, Math.round((cap.used / cap.total) * 100)))
}

const pendingQuizItem = computed(() => {
  const pq = store.state.pendingStudyQuiz
  return pq ? EXAM_QUIZ_BANK.find((q) => q.id === pq.quizId) ?? null : null
})

const ownedBooks = computed(() => {
  const progress = store.state.bookProgress ?? {}
  const pages = store.state.bookPagesProgress ?? {}
  return BOOKS.filter((b) => progress[b.id] !== undefined).map((b) => ({
    ...b,
    read: progress[b.id] ?? 0,
    pagesRead: Math.min(b.totalPages, pages[b.id] ?? 0),
    done: (progress[b.id] ?? 0) >= b.totalChapters
  }))
})

const ownedKeepsakeIds = computed(() => new Set(store.state.keepsakes ?? []))

const mechanismDef = computed(
  () =>
    PERSONALITY_MECHANISMS.find((m) => m.id === store.state.personalityMechanism) ??
    PERSONALITY_MECHANISMS[0]
)

const worldviewDef = computed(() =>
  WORLDVIEWS.find((w) => w.id === store.state.worldview)
)

const nextHsStratCost = computed(() => {
  const idx = store.state.highSchoolStrategies.length
  return HIGH_SCHOOL_STRATEGY_COSTS[Math.min(idx, HIGH_SCHOOL_STRATEGY_COSTS.length - 1)]
})

const heroinesWithCg = computed(() =>
  CLASSMATES.filter((c) => c.canRomance && (c.cgSlots?.length ?? 0) > 0)
)

const followedCount = computed(
  () => Object.values(store.state.classmates).filter((c) => c.met && c.followed).length
)
const maxFollow = computed(() => getMaxFollowedCount(store.state))

function getNextLockedHint(classmateId: string, currentRouteStage: number): string {
  const nextChapter = currentRouteStage + 1
  const nextEv: EventDef | undefined = CHARACTER_ROUTE_EVENTS.find(
    (e) => e.routeCharacterId === classmateId && e.routeChapter === nextChapter
  )
  return nextEv?.unlockHint ?? '待后续补充'
}

function attrProgressPct(val: number): number {
  const lv = getAttrLevel(val)
  const prev = lv > 0 ? ATTR_THRESHOLDS[lv - 1] : 0
  const next = getNextAttrThreshold(val)
  if (!next) return 100
  return Math.min(100, Math.max(0, Math.round(((val - prev) / (next - prev)) * 100)))
}
</script>

<template>
  <div class="modal-backdrop" @click.self="store.activeDrawer = null">
    <div class="notebook-modal modal-panel wide">
      <div class="tape-label modal-tape">校园成长手账</div>
      <button
        type="button"
        class="icon-square nb-close"
        title="合上手账"
        @click="store.activeDrawer = null"
      >
        ✕
      </button>
      <div class="nb-rings" aria-hidden="true">
        <span v-for="n in 6" :key="n" class="nb-ring" />
      </div>

      <!-- 标题行 -->
      <div class="nb-header">
        <div class="nb-head-text">
          <h2 class="nb-title">
            <UiIcon name="general" :size="22" />
            {{ store.state.playerName }} · 校园成长活页手账
          </h2>
          <div class="nb-subline">
            <span class="label-cap">成长档案</span>
            <span class="nb-dot" />
            <span class="small muted">第 {{ store.state.turn }} 回合 · {{ store.currentTurnInfo.periodLabel }}</span>
          </div>
        </div>
        <div class="nb-chips">
          <span class="badge badge-accent">{{ store.stageLabel }}</span>
          <span class="badge">阅历 Lv.{{ store.expLv }}</span>
          <span class="badge badge-buff">{{ store.achTitle }}</span>
        </div>
      </div>

      <!-- 米色标签页 -->
      <div class="nb-tabs">
        <button
          v-for="t in tabs"
          :key="t.id"
          type="button"
          class="nb-tab"
          :class="{ active: store.notebookTab === t.id }"
          @click="store.notebookTab = t.id"
        >
          <GameIcon :name="t.icon" :size="13" :style="{ color: t.color }" />
          <span>{{ t.label }}</span>
        </button>
      </div>

      <!-- 纸面内容区（内部滚动，不撑破木框） -->
      <div class="nb-paper">
        <div :key="store.notebookTab" class="nb-content">
          <!-- TAB 1: 个人档案 -->
          <div v-if="store.notebookTab === 'profile'" class="nb-page">
            <div class="section-head">
              <h3><GameIcon name="cards" :size="15" /> 三维核心属性</h3>
              <span class="label-cap">1~11 级 · 当前获取倍率已叠加</span>
            </div>
            <div class="attr-cards">
              <div
                v-for="item in ([
                  { key: 'logic', label: '智力', val: store.state.stats.logic, lv: store.logicLv, hint: 'Lv1~5 习方法论 · Lv6+ 每级+5策略点', mul: getAttrGainMultiplier(store.state, 'logic') },
                  { key: 'eq', label: '情商', val: store.state.stats.eq, lv: store.eqLv, hint: 'Lv1~5 悟价值观 · Lv6+ 每级+5社交容量', mul: getAttrGainMultiplier(store.state, 'eq') },
                  { key: 'health', label: '体魄', val: store.state.vitals.health, lv: store.healthLv, hint: 'Lv1~5 提回复 · Lv6+ 每级+20精力上限', mul: getAttrGainMultiplier(store.state, 'health') }
                ] as const)"
                :key="item.key"
                class="nb-box attr-card"
              >
                <div class="box-head">
                  <span class="attr-name">{{ item.label }}</span>
                  <span class="badge badge-accent">{{ ATTR_RANK_LABELS[item.lv] }}</span>
                </div>
                <div class="attr-row">
                  <strong class="attr-value">{{ Math.round(item.val) }}</strong>
                  <span class="label-cap">Lv.{{ item.lv }}</span>
                </div>
                <div class="progress-track attr-track">
                  <div
                    class="progress-fill"
                    :style="{ width: `${attrProgressPct(item.val)}%`, backgroundColor: 'var(--accent)' }"
                  />
                </div>
                <div class="attr-foot small muted">
                  下一级目标 {{ getNextAttrThreshold(item.val) ?? '已满级' }} · 获取倍率 {{ Math.round(item.mul * 100) }}%
                </div>
                <div class="attr-hint small">{{ item.hint }}</div>
              </div>
            </div>

            <div class="divider-dash" />

            <div class="two-pane">
              <div class="nb-box">
                <div class="box-head">
                  <span class="section-cap"><GameIcon name="trophy" :size="14" /> 阅历与成就称号</span>
                  <span class="badge badge-buff">{{ store.achTitle }}</span>
                </div>
                <div class="stat-line small">
                  阅历 <strong>{{ Math.round(store.state.experience) }}</strong>（Lv.{{ store.expLv }} · 下一级 {{ EXP_THRESHOLDS[store.expLv] ?? 'MAX' }}）
                </div>
                <div class="stat-line small">
                  成就 <strong>{{ Math.round(store.state.achievement) }}</strong> · 难度：{{ store.state.difficulty === 'story' ? '剧情(+50%获取)' : store.state.difficulty === 'normal' ? '普通(+50%荣誉)' : '冲刺(+80%荣誉)' }}
                </div>
                <div class="stat-line small muted">
                  专属人格机制 <strong>{{ mechanismDef.name }}</strong>（{{ mechanismDef.desc }}）
                </div>
                <div v-if="worldviewDef" class="stat-line small worldview">
                  <GameIcon name="sparkle" :size="12" />
                  人生观：{{ worldviewDef.name }} Lv.{{ store.state.worldviewLevel }} — {{ worldviewDef.basePerk }}
                </div>
              </div>

              <div class="nb-box">
                <div class="box-head">
                  <span class="section-cap"><GameIcon name="sparkle" :size="14" /> 六维性格倾向</span>
                  <span class="label-cap">100 激活永久被动</span>
                </div>
                <div class="tend-grid">
                  <div v-for="tm in TENDENCY_META" :key="tm.key" class="tend-item">
                    <span class="tend-name">{{ tm.name }}</span>
                    <strong :class="{ active: store.state.tendencies[tm.key] >= 100 }">
                      {{ Math.round(store.state.tendencies[tm.key]) }}
                    </strong>
                    <span class="tend-perk">{{ store.state.tendencies[tm.key] >= 100 ? tm.perk100 : '100激活' }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 2: 学业课程与高中策略点 -->
          <div v-else-if="store.notebookTab === 'academics'" class="nb-page">
            <div v-if="pendingQuizItem && store.state.pendingStudyQuiz" class="nb-box quiz-card">
              <div class="box-head">
                <span class="badge badge-warn">待答随堂提问 · {{ pendingQuizItem.subjectName }}</span>
                <button type="button" class="btn" @click="store.answerStudyQuiz(null)">跳过</button>
              </div>
              <p class="quiz-question">{{ pendingQuizItem.question }}</p>
              <div class="quiz-opts">
                <button
                  v-for="(opt, idx) in pendingQuizItem.options"
                  :key="idx"
                  type="button"
                  class="btn quiz-opt"
                  @click="store.answerStudyQuiz(idx)"
                >
                  {{ ['A', 'B', 'C', 'D'][idx] }}. {{ opt }}
                </button>
              </div>
            </div>

            <div class="section-head">
              <h3><GameIcon name="chart" :size="15" /> 在修学科</h3>
              <span class="label-cap">对数平时分预估 · {{ store.studyRank.label }}段位</span>
            </div>
            <div class="section-note small muted">每回合压力扣心情：{{ store.nextStudyPressure }}</div>
            <div class="subj-grid">
              <div v-for="sid in store.activeSubjects" :key="sid" class="nb-box subject-card">
                <div class="box-head">
                  <span class="subject-head">
                    <UiIcon :name="subjectIcon(sid)" :size="18" chip />
                    <strong class="subject-name">
                      {{ SUBJECT_META[sid].name }}
                      <span v-if="(store.state.turnHotSubjects ?? []).includes(sid)" class="hot-flag">★ 灵感</span>
                    </strong>
                  </span>
                  <strong class="subject-score">
                    {{ estimateSubjectScore(store.state, sid) }}<span class="score-full"> / {{ getFullScoreForStage(sid, store.currentStage) }}</span>
                  </strong>
                </div>
                <div class="progress-track subj-track">
                  <div
                    class="progress-fill"
                    :style="{ width: `${store.state.subjects[sid].mastery}%`, backgroundColor: subjectTone(sid) }"
                  />
                </div>
                <div class="small muted subject-meta">
                  知识进度 {{ store.state.subjects[sid].progress.toFixed(1) }}
                  <span v-if="store.state.subjects[sid].reviewBonus > 0"> + 复习 {{ store.state.subjects[sid].reviewBonus.toFixed(1) }}</span>
                  <span v-if="store.state.subjects[sid].inflated >= 1" class="water-flag"> · AI水分 {{ store.state.subjects[sid].inflated.toFixed(0) }}</span>
                </div>
              </div>
            </div>

            <div v-if="store.currentStage === 'high'" class="nb-section">
              <div class="section-head">
                <h3><GameIcon name="bolt" :size="15" /> 高中学业策略点树</h3>
                <span class="badge badge-accent">剩余策略点 {{ Math.floor(store.state.strategyPoints) }}</span>
              </div>
              <div class="section-note small muted">下一项需 {{ nextHsStratCost }} 策略点</div>
              <div class="two-pane">
                <div v-for="hs in HIGH_SCHOOL_STRATEGIES" :key="hs.id" class="nb-box">
                  <div class="box-head">
                    <strong>{{ hs.name }}</strong>
                    <button
                      type="button"
                      class="btn"
                      :class="store.state.highSchoolStrategies.includes(hs.id) ? 'btn-primary' : ''"
                      :disabled="store.state.highSchoolStrategies.includes(hs.id) || store.state.strategyPoints < nextHsStratCost"
                      @click="store.buyHighSchoolStrategy(hs.id)"
                    >
                      {{ store.state.highSchoolStrategies.includes(hs.id) ? '已习得' : `解锁(${nextHsStratCost})` }}
                    </button>
                  </div>
                  <div class="small muted">{{ hs.desc }}</div>
                </div>
              </div>
            </div>

            <div v-if="store.state.examHistory.length > 0" class="nb-section">
              <div class="section-head">
                <h3><GameIcon name="chart" :size="15" /> 历次大考排名趋势</h3>
                <span class="label-cap">年级排名 · 越靠上越好</span>
              </div>
              <div class="nb-box chart-frame">
                <RankTrendChart :history="store.state.examHistory" />
              </div>
            </div>
          </div>

          <!-- TAB 3: 构筑（方法论 / 价值观 / 策略卡 / 成就激励 / 探索树） -->
          <div v-else-if="store.notebookTab === 'build'" class="nb-page">
            <div class="section-head">
              <h3><GameIcon name="bolt" :size="15" /> 学习策略卡</h3>
              <span class="badge badge-accent">{{ store.state.equippedStrategies.length }}/{{ store.strategySlotLimit }} 槽</span>
            </div>
            <div class="section-note small muted">随学段扩容至 4 槽</div>
            <div class="two-pane">
              <div
                v-for="card in STRATEGY_CARDS"
                :key="card.id"
                class="nb-box"
                :class="{ locked: !isStrategyUnlocked(store.state, card.id) }"
              >
                <div class="box-head">
                  <strong>{{ card.name }}</strong>
                  <button
                    type="button"
                    class="btn"
                    :class="store.state.equippedStrategies.includes(card.id) ? 'btn-primary' : ''"
                    :disabled="!isStrategyUnlocked(store.state, card.id)"
                    @click="store.toggleStrategy(card.id)"
                  >
                    {{ store.state.equippedStrategies.includes(card.id) ? '已装配' : '装配' }}
                  </button>
                </div>
                <div class="small muted">{{ card.effectSummary }}</div>
              </div>
            </div>

            <div class="nb-section">
              <div class="section-head">
                <h3><GameIcon name="sparkle" :size="15" /> 探索点天赋树</h3>
                <span class="badge badge-accent">剩余探索点 {{ store.state.explorePoints }}</span>
              </div>
              <div class="two-pane">
                <div v-for="ep in EXPLORE_PERKS" :key="ep.id" class="nb-box">
                  <div class="box-head">
                    <strong>[T{{ ep.tier }}] {{ ep.name }}</strong>
                    <button
                      type="button"
                      class="btn"
                      :class="store.state.explorePerks.includes(ep.id) ? 'btn-primary' : ''"
                      :disabled="store.state.explorePerks.includes(ep.id) || store.state.explorePoints < ep.cost"
                      @click="store.buyExplorePerk(ep.id)"
                    >
                      {{ store.state.explorePerks.includes(ep.id) ? '已点亮' : `${ep.cost}点` }}
                    </button>
                  </div>
                  <div class="small muted">{{ ep.desc }}</div>
                </div>
              </div>
            </div>

            <div class="nb-section two-pane">
              <div class="nb-box">
                <div class="box-head">
                  <span class="section-cap"><GameIcon name="book" :size="14" /> 已习得方法论</span>
                  <span class="label-cap">智力 Lv1~5 解锁</span>
                </div>
                <div v-if="store.state.methodologies.length === 0" class="small muted">智力达到 Lv.1(25) 开始解锁</div>
                <div v-for="mid in store.state.methodologies" :key="mid" class="list-line small">
                  <span class="list-tick">•</span>
                  <span><strong>{{ METHODOLOGIES.find((m) => m.id === mid)?.name }}</strong>：{{ METHODOLOGIES.find((m) => m.id === mid)?.desc }}</span>
                </div>
              </div>
              <div class="nb-box">
                <div class="box-head">
                  <span class="section-cap"><GameIcon name="sparkle" :size="14" /> 已激活价值观与成就激励</span>
                </div>
                <div v-for="vid in store.state.values" :key="vid" class="list-line small">
                  <span class="list-tick">•</span>
                  <span><strong>{{ VALUES_LIST.find((v) => v.id === vid)?.name }}</strong>：{{ VALUES_LIST.find((v) => v.id === vid)?.desc }}</span>
                </div>
                <div v-for="aid in store.state.achIncentives" :key="aid" class="list-line small ach-line">
                  <span class="list-tick">★</span>
                  <span><strong>{{ ACH_INCENTIVES.find((a) => a.id === aid)?.name }}</strong>：{{ ACH_INCENTIVES.find((a) => a.id === aid)?.desc }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 4: 人际羁绊（关注 / 社交容量 / 6女2男 / 5幕剧情 / 正式表白） -->
          <div v-else-if="store.notebookTab === 'social'" class="nb-page">
            <div class="nb-box capacity-card">
              <div class="box-head">
                <span class="section-cap"><GameIcon name="heart" :size="14" /> 社交容量</span>
                <span class="badge" :class="store.socialCapacity.remaining < 0 ? 'badge-debuff' : 'badge-buff'">
                  {{ store.socialCapacity.used }} / {{ store.socialCapacity.total }}
                </span>
              </div>
              <div class="progress-track cap-track">
                <div
                  class="progress-fill"
                  :style="{ width: `${socialCapacityPct()}%`, backgroundColor: store.socialCapacity.remaining < 0 ? 'var(--danger)' : 'var(--accent)' }"
                />
              </div>
              <div class="cap-foot">
                <span class="cap-state" :class="store.socialCapacity.remaining < 0 ? 'warn' : 'ok'">
                  {{ store.socialCapacity.remaining < 0 ? `已超载 ${store.socialCapacity.remaining}（每回合扣热情）` : `剩余容量 ${store.socialCapacity.remaining}` }}
                </span>
                <span class="small muted">关注人数：{{ followedCount }} / {{ maxFollow }}（未关注好感会衰减）</span>
              </div>
            </div>

            <div class="stage-switch">
              <span class="label-cap">立绘预览</span>
              <button
                v-for="st in ([{ id: 'elementary', l: '小学' }, { id: 'middle', l: '初中' }, { id: 'high', l: '高中' }] as const)"
                :key="st.id"
                type="button"
                class="btn"
                :class="previewStage === st.id ? 'btn-primary' : ''"
                @click="previewStage = st.id"
              >
                {{ st.l }}立绘
              </button>
            </div>

            <div class="two-pane">
              <div v-for="cm in CLASSMATES" :key="cm.id" class="nb-box mate-card">
                <div class="mate-head">
                  <CharacterAvatar :character-id="cm.id" :stage="previewStage" :size="62" />
                  <div class="mate-body">
                    <div class="box-head">
                      <strong>{{ cm.name }}</strong>
                      <span class="badge badge-accent">
                        {{ cm.canRomance ? '可攻略女主' : '铁哥们' }}
                      </span>
                    </div>
                    <div class="small muted">{{ cm.roleTag }} · 擅长 {{ cm.specialtySubjects.map((s) => SUBJECT_META[s].name).join('、') }}</div>
                    <div v-if="store.state.classmates[cm.id]?.met" class="small mate-affinity">
                      好感 <strong>{{ Math.round(store.state.classmates[cm.id].affinity) }}</strong>
                      <span class="tier-tag">
                        {{ getRelationTier(store.state.classmates[cm.id].affinity, store.state.classmates[cm.id].relationMode).label }}
                      </span>
                      <span v-if="store.state.classmates[cm.id].relationMode === 'romance'" class="intimacy-tag">
                        亲密 {{ Math.round(store.state.classmates[cm.id].intimacy ?? 0) }}/520 ({{ getRomanceTier(store.state.classmates[cm.id].intimacy ?? 0) }})
                      </span>
                    </div>
                  </div>
                </div>

                <div class="small muted mate-bio">{{ cm.bioByStage[previewStage] }}</div>
                <div class="mate-perk small">
                  {{ cm.partnerPerkDesc }}
                  <span v-if="getTraitEffectiveness(store.state, cm.id) > 0" class="perk-on">
                    （生效中 ×{{ getTraitEffectiveness(store.state, cm.id) }}）
                  </span>
                </div>

                <div v-if="store.state.classmates[cm.id]?.met" class="mate-actions">
                  <button
                    v-if="!cm.isPlaceholder"
                    type="button"
                    class="btn"
                    @click="store.toggleFollow(cm.id)"
                  >
                    {{ store.state.classmates[cm.id].followed ? '★ 已关注' : '☆ 关注' }}
                  </button>
                  <button
                    v-if="store.getRouteEventFor(cm.id)"
                    type="button"
                    class="btn btn-primary"
                    @click="store.startRouteChapter(cm.id)"
                  >
                    开启第 {{ store.getRouteEventFor(cm.id)!.routeChapter }} 幕《{{ CLASSMATE_ROUTE_SUMMARIES[cm.id]?.chapterTitles[(store.getRouteEventFor(cm.id)!.routeChapter ?? 1) - 1] }}》
                  </button>
                  <button
                    v-if="cm.canRomance && !cm.isPlaceholder && store.currentStage !== 'elementary' && !getRomancePartnerId(store.state) && store.state.classmates[cm.id].affinity >= 150"
                    type="button"
                    class="btn btn-soft"
                    @click="store.openConfession(cm.id)"
                  >
                    ♥ 发起表白
                  </button>
                </div>

                <div
                  v-if="(store.state.classmates[cm.id]?.routeStage ?? 0) < 5 && !store.getRouteEventFor(cm.id)"
                  class="route-foot"
                >
                  <span
                    class="route-hint small muted"
                  >
                    下一幕：{{ getNextLockedHint(cm.id, store.state.classmates[cm.id]?.routeStage ?? 0) }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 5: 书架与珍视物收藏 -->
          <div v-else-if="store.notebookTab === 'collection'" class="nb-page">
            <div class="section-head">
              <h3><GameIcon name="book" :size="15" /> 我的书架</h3>
              <div class="head-actions">
                <span class="label-cap">自动阅读速度 {{ store.state.readSpeed }} 页/回合</span>
                <button type="button" class="btn btn-primary" @click="store.activeDrawer = 'shop'">逛校园书店</button>
              </div>
            </div>
            <div v-if="ownedBooks.length === 0" class="nb-box empty-box small muted">
              书架尚空，前往商业街校园书店购书可自动每回合阅读！
            </div>
            <div v-else class="two-pane">
              <div v-for="b in ownedBooks" :key="b.id" class="nb-box">
                <div class="box-head">
                  <strong>{{ b.title }}</strong>
                  <span class="badge badge-accent">{{ b.done ? '已读完' : `${b.pagesRead}/${b.totalPages}页` }}</span>
                </div>
                <div class="progress-track book-track">
                  <div class="progress-fill" :style="{ width: `${(b.pagesRead / b.totalPages) * 100}%`, backgroundColor: b.done ? 'var(--success)' : 'var(--accent)' }" />
                </div>
                <div class="small muted">{{ b.finishHint }}</div>
                <button
                  v-if="!b.done && store.state.activeBookId !== b.id"
                  type="button"
                  class="btn small-btn"
                  @click="store.selectActiveBook(b.id)"
                >
                  设为优先在读
                </button>
              </div>
            </div>

            <div class="section-head">
              <h3><GameIcon name="sparkle" :size="15" /> 主题阅读成就</h3>
              <span class="label-cap">集齐同主题书籍解锁</span>
            </div>
            <div class="two-pane">
              <div v-for="(tb, key) in BOOK_THEME_BONUSES" :key="key" class="nb-box">
                <strong>{{ tb.name }}</strong>
                <div class="small muted">{{ tb.perkHint }}</div>
              </div>
            </div>

            <div class="section-head">
              <h3><GameIcon name="gift" :size="15" /> 珍视物品柜</h3>
              <span class="badge">{{ store.keepsakesCount }}/{{ KEEPSAKES.length }}</span>
            </div>
            <div class="two-pane">
              <div v-for="ks in KEEPSAKES" :key="ks.id" class="nb-box" :class="{ locked: !ownedKeepsakeIds.has(ks.id) }">
                <div class="box-head">
                  <strong>{{ ks.name }}</strong>
                  <span class="badge" :class="ownedKeepsakeIds.has(ks.id) ? 'badge-buff' : 'badge-accent'">
                    {{ ownedKeepsakeIds.has(ks.id) ? '已珍藏' : ks.source }}
                  </span>
                </div>
                <div class="small muted">{{ ks.perkHint }}</div>
              </div>
            </div>
          </div>

          <!-- TAB 6: 回忆 CG 画廊（预留 CG 槽位 + 恋爱里程碑） -->
          <div v-else-if="store.notebookTab === 'cg'" class="nb-page">
            <div class="section-head">
              <h3><GameIcon name="sparkle" :size="15" /> 女主回忆 CG 画廊</h3>
              <span class="label-cap">拍立得收藏 · 预留扩展槽位</span>
            </div>
            <div v-for="h in heroinesWithCg" :key="h.id" class="cg-group">
              <div class="cg-group-title">{{ h.name }}<span class="small muted">（{{ h.roleTag }}）</span></div>
              <div class="cg-row">
                <div
                  v-for="cg in h.cgSlots"
                  :key="cg.id"
                  class="cg-polaroid nb-box"
                  :class="{ unlocked: store.state.classmates[h.id]?.unlockedCgs?.includes(cg.id) || store.metaProfile.unlockedCgs.includes(cg.id) }"
                >
                  <div class="cg-frame">
                    <GameIcon
                      :name="store.state.classmates[h.id]?.unlockedCgs?.includes(cg.id) || store.metaProfile.unlockedCgs.includes(cg.id) ? 'sparkle' : 'search'"
                      :size="18"
                    />
                    <span>
                      {{
                        store.state.classmates[h.id]?.unlockedCgs?.includes(cg.id) || store.metaProfile.unlockedCgs.includes(cg.id)
                          ? '已解锁回忆 · 待填入 CG 原画'
                          : '预留 CG 空位'
                      }}
                    </span>
                  </div>
                  <strong class="small">{{ cg.title }}</strong>
                  <div class="small muted">{{ cg.unlockHint }}</div>
                </div>
              </div>
            </div>

            <div class="section-head">
              <h3><GameIcon name="heart" :size="15" /> 恋爱亲密里程碑</h3>
              <span class="label-cap">0 ~ 520</span>
            </div>
            <div class="two-pane">
              <div v-for="m in LOVE_MILESTONES" :key="m.title" class="nb-box">
                <strong>[亲密 {{ m.minIntimacy }}] {{ m.title }}</strong>
                <div class="small muted">{{ m.desc }}</div>
              </div>
            </div>
          </div>

          <!-- TAB 7: 成长手账日志 -->
          <div v-else class="nb-page">
            <div class="section-head">
              <h3><GameIcon name="calendar" :size="15" /> 本回合变化摘要</h3>
              <span class="label-cap">{{ store.currentTurnInfo.periodLabel }}</span>
            </div>
            <div class="nb-box brief-card">
              <div v-for="(line, i) in store.state.turnBrief" :key="i" class="brief-line small">
                <span class="brief-tick">✦</span>
                <span>{{ line }}</span>
              </div>
            </div>

            <div class="section-head log-head">
              <h3><GameIcon name="book" :size="15" /> 校园成长日志</h3>
              <span class="label-cap">共 {{ store.state.turnLog.length }} 条</span>
            </div>
            <div class="log-list">
              <div v-for="(line, i) in store.state.turnLog" :key="i" class="log-row small">
                {{ line }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部说明与收合 -->
      <div class="nb-footer">
        <span class="small muted">手账随回合自动记录 · 点击上方标签翻页</span>
        <button type="button" class="btn" @click="store.activeDrawer = null">合上手账</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ============================================================
   手账弹窗外壳
   ============================================================ */
.notebook-modal {
  max-width: 980px;
  padding: 26px 22px 14px;
  display: flex;
  flex-direction: column;
  max-height: 91vh;
  overflow: visible;
}

.nb-close {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 6;
}

/* 活页本左侧装订环 */
.nb-rings {
  position: absolute;
  left: 9px;
  top: 158px;
  bottom: 66px;
  z-index: 7;
  width: 34px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  pointer-events: none;
}

.nb-ring {
  position: relative;
  display: block;
  width: 34px;
  height: 24px;
}

.nb-ring::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 3px;
  width: 29px;
  height: 18px;
  border-radius: 999px;
  border: 3px solid #b4ad9f;
  border-top-color: #eee9dd;
  border-bottom-color: #90897a;
  box-shadow:
    0 2px 3px rgba(40, 28, 16, 0.32),
    inset 0 1px 2px rgba(255, 255, 255, 0.55);
}

.nb-ring::after {
  content: '';
  position: absolute;
  left: 11px;
  top: 9px;
  width: 11px;
  height: 7px;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 42%, #2a2018 0%, #4a3a28 62%, #6e5a40 100%);
  box-shadow:
    inset 0 1px 2px rgba(0, 0, 0, 0.55),
    0 1px 0 rgba(255, 255, 255, 0.42);
}

.nb-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 0 34px 10px 2px;
  border-bottom: 1.5px dashed var(--border-warm);
  margin-bottom: 12px;
}

.nb-head-text {
  min-width: 0;
}

.nb-title {
  margin: 0;
  font-size: 19px;
  line-height: 1.25;
  color: #52381c;
  display: flex;
  align-items: center;
  gap: 8px;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.8);
}

.nb-subline {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 5px;
  flex-wrap: wrap;
}

.nb-dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--ink-faint);
}

.nb-chips {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  justify-content: flex-end;
  padding-bottom: 2px;
}

.nb-chips .badge {
  white-space: nowrap;
}

/* ============================================================
   米色标签页（选中页略高、压住内容区顶边）
   ============================================================ */
.nb-tabs {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: flex-end;
  gap: 4px;
  padding: 0 10px;
  flex-wrap: wrap;
}

.nb-tab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 31px;
  padding: 0 12px;
  border: 1.5px solid rgba(185, 139, 87, 0.5);
  border-bottom: none;
  border-radius: 9px 9px 0 0;
  background: linear-gradient(180deg, #f7ead0 0%, #eed9b2 100%);
  color: var(--ink-soft);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.02em;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65);
  transition: transform 0.16s ease, background 0.16s ease, color 0.16s ease;
}

.nb-tab:hover {
  color: #6a4a25;
  background: linear-gradient(180deg, #fdf3dd 0%, #f2e0bd 100%);
  transform: translateY(-1px);
}

.nb-tab.active {
  height: 39px;
  margin-bottom: -8px;
  z-index: 3;
  color: #52381c;
  background: linear-gradient(180deg, #fffdf6 0%, #fffdf6 100%);
  border-color: var(--border-ink);
  border-bottom: 1.5px solid #fffdf6;
  box-shadow: 0 -2px 6px rgba(120, 86, 50, 0.08);
}

/* ============================================================
   纸面内容区
   ============================================================ */
.nb-paper {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 240px;
  border: 1.5px solid var(--border-ink);
  border-radius: 4px 13px 13px 13px;
  background: linear-gradient(180deg, #fffdf6 0%, #fbf3e3 46%, #f7ecd6 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 2px 0 rgba(122, 88, 52, 0.12);
  overflow: hidden;
}

/* 装订虚线 */
.nb-paper::before {
  content: '';
  position: absolute;
  left: 9px;
  top: 12px;
  bottom: 12px;
  border-left: 1.5px dashed rgba(185, 139, 87, 0.26);
  pointer-events: none;
}

/* 纸页右下翻角 */
.nb-paper::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  width: 26px;
  height: 26px;
  border-top-left-radius: 5px;
  background: linear-gradient(135deg, transparent 47%, rgba(196, 160, 108, 0.5) 50%, #fdf8ee 53%, #f1e3c8 100%);
  box-shadow: -2px -2px 5px rgba(120, 86, 50, 0.14);
  pointer-events: none;
}

.nb-content {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 14px 16px 16px 26px;
  animation: fadeUp 0.22s ease-out both;
  scrollbar-width: thin;
  scrollbar-color: rgba(185, 139, 87, 0.5) transparent;
}

.nb-content::-webkit-scrollbar {
  width: 8px;
}

.nb-content::-webkit-scrollbar-track {
  background: transparent;
}

.nb-content::-webkit-scrollbar-thumb {
  background: rgba(185, 139, 87, 0.42);
  border: 2px solid rgba(255, 253, 246, 0.9);
  border-radius: 999px;
}

.nb-content::-webkit-scrollbar-thumb:hover {
  background: rgba(154, 103, 47, 0.6);
}

.nb-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 4px 0;
  flex-shrink: 0;
}

/* ============================================================
   页内排布
   ============================================================ */
.nb-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 6px;
  border-bottom: 1.5px dashed rgba(185, 139, 87, 0.34);
}

.section-head h3 {
  margin: 0;
  font-size: 15px;
  line-height: 1.3;
  color: #52381c;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.section-head .label-cap {
  white-space: nowrap;
}

.nb-section {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.section-note {
  margin-top: -4px;
}

.head-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.head-actions .btn {
  padding: 4px 11px;
  font-size: 12px;
}

.attr-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.two-pane {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.subj-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 9px;
}

/* ============================================================
   纸面卡片
   ============================================================ */
.nb-box {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1.5px solid rgba(185, 139, 87, 0.42);
  background: linear-gradient(180deg, #fffdf6 0%, #f9f0dd 100%);
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.85);
}

.nb-box > strong {
  font-size: 13.5px;
  color: var(--ink);
}

.nb-box.locked {
  opacity: 0.55;
  filter: saturate(0.7);
}

.box-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.box-head strong {
  font-size: 13.5px;
  color: var(--ink);
}

.box-head .badge {
  flex-shrink: 0;
}

.section-cap {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  font-weight: 800;
  color: #52381c;
  letter-spacing: 0.01em;
  min-width: 0;
}

/* ============================================================
   TAB 1 · 档案
   ============================================================ */
.attr-card {
  gap: 4px;
}

.attr-name {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #52381c;
}

.attr-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
}

.attr-value {
  font-size: 26px;
  line-height: 1;
  color: var(--accent-text);
  font-variant-numeric: tabular-nums;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.9);
}

.attr-track {
  height: 8px;
  margin: 2px 0 1px;
}

.attr-foot {
  font-size: 11.5px;
  line-height: 1.45;
}

.attr-hint {
  font-size: 11px;
  line-height: 1.45;
  color: var(--accent-text);
}

.stat-line {
  font-size: 12px;
  line-height: 1.6;
}

.stat-line strong {
  color: var(--accent-text);
}

.stat-line.worldview {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--success);
  font-weight: 700;
}

.tend-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 7px;
  margin-top: 2px;
}

.tend-item {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: baseline;
  gap: 2px 6px;
  padding: 5px 8px;
  border-radius: 8px;
  background: #fffdf6;
  border: 1px dashed rgba(185, 139, 87, 0.4);
}

.tend-name {
  font-size: 12px;
  font-weight: 700;
  color: var(--ink);
}

.tend-item strong {
  font-size: 14px;
  color: var(--ink-soft);
  font-variant-numeric: tabular-nums;
}

.tend-item strong.active {
  color: var(--success);
}

.tend-perk {
  grid-column: 1 / -1;
  font-size: 10.5px;
  color: var(--ink-faint);
  line-height: 1.35;
}

/* ============================================================
   TAB 2 · 学业
   ============================================================ */
.quiz-card {
  border-color: var(--accent);
  background: linear-gradient(180deg, #fffdf6 0%, var(--accent-soft) 100%);
}

.quiz-card .btn {
  padding: 3px 10px;
  font-size: 11.5px;
}

.quiz-question {
  margin: 2px 0;
  font-weight: 700;
  font-size: 13.5px;
  line-height: 1.55;
}

.quiz-opts {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
}

.quiz-opt {
  justify-content: flex-start;
  text-align: left;
  font-weight: 600;
  font-size: 12px;
  padding: 6px 10px;
  line-height: 1.4;
  white-space: normal;
}

.subject-card {
  gap: 5px;
}

.subject-head {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
}

.subject-name {
  font-size: 13.5px;
}

.hot-flag {
  margin-left: 3px;
  font-size: 10.5px;
  font-weight: 800;
  color: var(--warn);
}

.subject-score {
  font-size: 13.5px;
  font-variant-numeric: tabular-nums;
  color: var(--accent-text);
  white-space: nowrap;
}

.score-full {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink-faint);
}

.subj-track {
  height: 6px;
}

.subject-meta {
  line-height: 1.5;
}

.water-flag {
  color: var(--danger);
  font-weight: 700;
}

.chart-frame {
  padding: 8px 10px 4px;
  background: #fffdf6;
}

/* ============================================================
   TAB 3 · 构筑
   ============================================================ */
.list-line {
  display: flex;
  gap: 5px;
  line-height: 1.55;
  font-size: 12px;
}

.list-tick {
  color: var(--tan-deep);
  flex-shrink: 0;
}

.ach-line {
  color: var(--success);
}

/* ============================================================
   TAB 4 · 羁绊
   ============================================================ */
.capacity-card {
  gap: 7px;
}

.cap-track {
  height: 9px;
}

.cap-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.cap-state {
  font-size: 12px;
  font-weight: 800;
}

.cap-state.ok {
  color: var(--success);
}

.cap-state.warn {
  color: var(--danger);
}

.stage-switch {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  flex-wrap: wrap;
}

.stage-switch .btn {
  padding: 3px 10px;
  font-size: 11.5px;
}

.mate-card {
  gap: 6px;
}

.mate-head {
  display: flex;
  gap: 10px;
  align-items: center;
}

.mate-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.mate-affinity {
  line-height: 1.5;
}

.mate-affinity strong {
  color: var(--accent-text);
}

.tier-tag {
  margin-left: 2px;
  font-weight: 800;
  color: var(--accent-text);
}

.intimacy-tag {
  margin-left: 6px;
  font-weight: 700;
  color: var(--danger);
}

.mate-bio {
  line-height: 1.5;
}

.mate-perk {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--accent-text);
  line-height: 1.5;
}

.perk-on {
  color: var(--success);
}

.mate-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 1px;
}

.mate-actions .btn {
  padding: 4px 9px;
  font-size: 11.5px;
}

.route-foot {
  margin-top: 2px;
  padding-top: 6px;
  border-top: 1.5px dashed rgba(185, 139, 87, 0.3);
}

/* ============================================================
   TAB 5 · 书架
   ============================================================ */
.book-track {
  height: 6px;
}

.small-btn {
  align-self: flex-start;
  margin-top: 2px;
  padding: 3px 9px;
  font-size: 11.5px;
}

.empty-box {
  align-items: center;
  justify-content: center;
  padding: 22px 12px;
  text-align: center;
  border-style: dashed;
  background: transparent;
}

/* ============================================================
   TAB 6 · 画廊
   ============================================================ */
.cg-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.cg-group-title {
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 700;
  color: #52381c;
  letter-spacing: 0.04em;
}

.cg-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 9px;
}

.cg-polaroid {
  gap: 5px;
}

.cg-frame {
  height: 88px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 6px;
  border-radius: 8px;
  border: 1.5px dashed var(--border-ink);
  background: #fffdf6;
  color: var(--ink-soft);
  font-size: 11.5px;
  line-height: 1.4;
  text-align: center;
}

.cg-polaroid.unlocked .cg-frame {
  border-style: solid;
  border-color: rgba(201, 118, 47, 0.55);
  background: linear-gradient(180deg, #fdf4e3 0%, #f9e9cf 100%);
  color: #96531f;
  font-weight: 700;
}

/* ============================================================
   TAB 7 · 手账日志
   ============================================================ */
.brief-card {
  gap: 4px;
}

.brief-line {
  display: flex;
  gap: 6px;
  line-height: 1.55;
}

.brief-tick {
  color: var(--tan-deep);
  flex-shrink: 0;
}

.log-head {
  margin-top: 2px;
}

.log-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.log-row {
  padding: 6px 10px;
  border-radius: 8px;
  background: linear-gradient(180deg, #fffdf6 0%, #f8efdd 100%);
  border-left: 3px solid var(--border-ink);
  border-top: 1px solid rgba(185, 139, 87, 0.18);
  line-height: 1.55;
}

/* ============================================================
   自适应
   ============================================================ */
@media (max-width: 880px) {
  .nb-rings {
    display: none;
  }

  .attr-cards {
    grid-template-columns: repeat(2, 1fr);
  }

  .two-pane {
    grid-template-columns: 1fr;
  }

  .cg-row {
    grid-template-columns: repeat(2, 1fr);
  }

  .nb-tab.active {
    height: 31px;
    margin-bottom: 0;
    border-bottom: none;
  }

  .nb-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding-right: 38px;
  }

  .nb-chips {
    justify-content: flex-start;
  }
}

@media (max-width: 620px) {
  .attr-cards,
  .subj-grid,
  .quiz-opts,
  .cg-row {
    grid-template-columns: 1fr;
  }
}
</style>
