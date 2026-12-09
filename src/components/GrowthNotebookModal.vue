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
import RankTrendChart from './RankTrendChart.vue'

const store = useGameStore()
const previewStage = ref<StageId>(store.currentStage)

const tabs: Array<{ id: NotebookTab; label: string; color: string }> = [
  { id: 'profile', label: '档案', color: '#3a6fa8' },
  { id: 'academics', label: '学业', color: '#2e6f56' },
  { id: 'build', label: '构筑', color: '#d97236' },
  { id: 'social', label: '羁绊', color: '#d45b7a' },
  { id: 'collection', label: '书架', color: '#8c735b' },
  { id: 'cg', label: '画廊', color: '#6d59a8' },
  { id: 'log', label: '手账', color: '#4c58c4' }
]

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
      <div class="modal-header">
        <h2>
          <GameIcon name="book" :size="19" />
          {{ store.state.playerName }} · 校园成长活页手账
        </h2>
        <button type="button" class="btn" @click="store.activeDrawer = null">
          合上手账
        </button>
      </div>

      <div class="nb-shell">
        <!-- 左侧彩色索引页签 -->
        <div class="nb-tabs">
          <button
            v-for="t in tabs"
            :key="t.id"
            type="button"
            class="nb-tab-btn"
            :class="{ active: store.notebookTab === t.id }"
            :style="{ borderLeftColor: t.color }"
            @click="store.notebookTab = t.id"
          >
            {{ t.label }}
          </button>
        </div>

        <!-- 右侧内容页 -->
        <div class="nb-content">
          <!-- TAB 1: 个人档案 -->
          <div v-if="store.notebookTab === 'profile'" class="nb-page">
            <h3>三维核心属性（1~11 级 · 当前获取倍率已叠加）</h3>
            <div class="attr-cards">
              <div
                v-for="item in ([
                  { key: 'logic', label: '智力', val: store.state.stats.logic, lv: store.logicLv, hint: 'Lv1~5 习方法论 · Lv6+ 每级+5策略点', mul: getAttrGainMultiplier(store.state, 'logic') },
                  { key: 'eq', label: '情商', val: store.state.stats.eq, lv: store.eqLv, hint: 'Lv1~5 悟价值观 · Lv6+ 每级+5社交容量', mul: getAttrGainMultiplier(store.state, 'eq') },
                  { key: 'health', label: '体魄', val: store.state.vitals.health, lv: store.healthLv, hint: 'Lv1~5 提回复 · Lv6+ 每级+20精力上限', mul: getAttrGainMultiplier(store.state, 'health') }
                ] as const)"
                :key="item.key"
                class="nb-box"
              >
                <div class="box-head">
                  <strong>{{ item.label }} {{ Math.round(item.val) }}</strong>
                  <span class="badge badge-accent">{{ ATTR_RANK_LABELS[item.lv] }}</span>
                </div>
                <div class="progress-track" style="margin: 6px 0">
                  <div
                    class="progress-fill"
                    :style="{ width: `${attrProgressPct(item.val)}%`, backgroundColor: 'var(--accent)' }"
                  />
                </div>
                <div class="small muted">
                  下一级目标：{{ getNextAttrThreshold(item.val) ?? '已满级' }} · 获取倍率 {{ Math.round(item.mul * 100) }}%
                </div>
                <div class="small" style="color: var(--accent-text); margin-top: 2px">{{ item.hint }}</div>
              </div>
            </div>

            <div class="two-pane">
              <div class="nb-box">
                <div class="box-head">
                  <strong>阅历与成就称号</strong>
                  <span class="badge badge-buff">{{ store.achTitle }}</span>
                </div>
                <div class="small" style="margin: 5px 0">
                  阅历 <strong>{{ Math.round(store.state.experience) }}</strong>（Lv.{{ store.expLv }}，下一级 {{ EXP_THRESHOLDS[store.expLv] ?? 'MAX' }}）
                </div>
                <div class="small">
                  成就 <strong>{{ Math.round(store.state.achievement) }}</strong> · 难度：{{ store.state.difficulty === 'story' ? '剧情(+50%获取)' : store.state.difficulty === 'normal' ? '普通(+50%荣誉)' : '冲刺(+80%荣誉)' }}
                </div>
                <div class="small muted" style="margin-top: 5px">
                  专属人格机制：<strong>{{ mechanismDef.name }}</strong>（{{ mechanismDef.desc }}）
                </div>
                <div v-if="worldviewDef" class="small" style="color: #2e6f56; margin-top: 4px; font-weight: 700">
                  人生观：{{ worldviewDef.name }} Lv.{{ store.state.worldviewLevel }} — {{ worldviewDef.basePerk }}
                </div>
              </div>

              <div class="nb-box">
                <div class="box-head">
                  <strong>六维性格倾向（100 档激活永久被动）</strong>
                </div>
                <div class="tend-grid">
                  <div v-for="tm in TENDENCY_META" :key="tm.key" class="tend-item">
                    <span>{{ tm.name }}</span>
                    <strong :class="{ active: store.state.tendencies[tm.key] >= 100 }">
                      {{ Math.round(store.state.tendencies[tm.key]) }}
                    </strong>
                    <span class="small muted">{{ store.state.tendencies[tm.key] >= 100 ? tm.perk100 : '100激活' }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 2: 学业课程与高中策略点 -->
          <div v-else-if="store.notebookTab === 'academics'" class="nb-page">
            <div v-if="pendingQuizItem && store.state.pendingStudyQuiz" class="nb-box" style="border-color: var(--accent); margin-bottom: 10px">
              <div class="box-head">
                <span class="badge badge-accent">待答随堂提问 · {{ pendingQuizItem.subjectName }}</span>
                <button type="button" class="btn" @click="store.answerStudyQuiz(null)">跳过</button>
              </div>
              <p style="font-weight: 700; margin: 6px 0">{{ pendingQuizItem.question }}</p>
              <div class="quiz-opts">
                <button
                  v-for="(opt, idx) in pendingQuizItem.options"
                  :key="idx"
                  type="button"
                  class="btn"
                  style="justify-content: flex-start"
                  @click="store.answerStudyQuiz(idx)"
                >
                  {{ ['A', 'B', 'C', 'D'][idx] }}. {{ opt }}
                </button>
              </div>
            </div>

            <div class="box-head">
              <h3>在修学科 · 对数平时分预估（{{ store.studyRank.label }}段位）</h3>
              <span class="small muted">每回合压力扣心情：{{ store.nextStudyPressure }}</span>
            </div>
            <div class="subj-grid">
              <div v-for="sid in store.activeSubjects" :key="sid" class="nb-box">
                <div class="box-head">
                  <strong>
                    {{ SUBJECT_META[sid].name }}
                    <span v-if="(store.state.turnHotSubjects ?? []).includes(sid)" style="color: #d97706">★灵感</span>
                  </strong>
                  <strong>
                    {{ estimateSubjectScore(store.state, sid) }} / {{ getFullScoreForStage(sid, store.currentStage) }}
                  </strong>
                </div>
                <div class="progress-track" style="margin: 6px 0">
                  <div
                    class="progress-fill"
                    :style="{ width: `${store.state.subjects[sid].mastery}%`, backgroundColor: SUBJECT_META[sid].color }"
                  />
                </div>
                <div class="small muted">
                  知识进度 {{ store.state.subjects[sid].progress.toFixed(1) }}
                  <span v-if="store.state.subjects[sid].reviewBonus > 0"> + 复习 {{ store.state.subjects[sid].reviewBonus.toFixed(1) }}</span>
                  <span v-if="store.state.subjects[sid].inflated >= 1" style="color: #c43e3e"> · AI水分 {{ store.state.subjects[sid].inflated.toFixed(0) }}</span>
                </div>
              </div>
            </div>

            <div v-if="store.currentStage === 'high'" style="margin-top: 12px">
              <div class="box-head">
                <h3>高中学业策略点树（剩余策略点：{{ Math.floor(store.state.strategyPoints) }}）</h3>
                <span class="small muted">下一项需 {{ nextHsStratCost }} 策略点</span>
              </div>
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

            <div v-if="store.state.examHistory.length > 0" style="margin-top: 12px">
              <h3>历次大考排名趋势</h3>
              <div class="nb-box">
                <RankTrendChart :history="store.state.examHistory" />
              </div>
            </div>
          </div>

          <!-- TAB 3: 构筑（方法论 / 价值观 / 策略卡 / 成就激励 / 探索树） -->
          <div v-else-if="store.notebookTab === 'build'" class="nb-page">
            <div class="box-head">
              <h3>学习策略卡（{{ store.state.equippedStrategies.length }}/{{ store.strategySlotLimit }} 槽）</h3>
              <span class="small muted">随学段扩容至 4 槽</span>
            </div>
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

            <h3 style="margin-top: 12px">探索点天赋树（剩余探索点：{{ store.state.explorePoints }}）</h3>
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

            <div class="two-pane" style="margin-top: 12px">
              <div class="nb-box">
                <strong>已习得方法论（智力 Lv1~5 解锁）</strong>
                <div v-if="store.state.methodologies.length === 0" class="small muted" style="margin-top: 4px">智力达到 Lv.1(25) 开始解锁</div>
                <div v-for="mid in store.state.methodologies" :key="mid" class="small" style="margin-top: 4px">
                  • <strong>{{ METHODOLOGIES.find((m) => m.id === mid)?.name }}</strong>：{{ METHODOLOGIES.find((m) => m.id === mid)?.desc }}
                </div>
              </div>
              <div class="nb-box">
                <strong>已激活价值观与成就激励</strong>
                <div v-for="vid in store.state.values" :key="vid" class="small" style="margin-top: 4px">
                  • <strong>{{ VALUES_LIST.find((v) => v.id === vid)?.name }}</strong>：{{ VALUES_LIST.find((v) => v.id === vid)?.desc }}
                </div>
                <div v-for="aid in store.state.achIncentives" :key="aid" class="small" style="margin-top: 4px; color: #2e6f56">
                  ★ <strong>{{ ACH_INCENTIVES.find((a) => a.id === aid)?.name }}</strong>：{{ ACH_INCENTIVES.find((a) => a.id === aid)?.desc }}
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 4: 人际羁绊（关注 / 社交容量 / 6女2男 / 5幕剧情 / 正式表白） -->
          <div v-else-if="store.notebookTab === 'social'" class="nb-page">
            <div class="nb-box" style="margin-bottom: 10px">
              <div class="box-head">
                <div>
                  <strong>社交容量：{{ store.socialCapacity.used }} / {{ store.socialCapacity.total }}</strong>
                  <span class="small" :style="{ marginLeft: '10px', color: store.socialCapacity.remaining < 0 ? '#c43e3e' : '#2e6f56' }">
                    {{ store.socialCapacity.remaining < 0 ? `已超载 ${store.socialCapacity.remaining}（每回合扣热情）` : `剩余容量 ${store.socialCapacity.remaining}` }}
                  </span>
                </div>
                <span class="small muted">关注人数：{{ followedCount }} / {{ maxFollow }}（未关注好感会衰减）</span>
              </div>
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 5px; margin-bottom: 8px">
              <button
                v-for="st in ([{ id: 'elementary', l: '小学' }, { id: 'middle', l: '初中' }, { id: 'high', l: '高中' }] as const)"
                :key="st.id"
                type="button"
                class="btn"
                :class="previewStage === st.id ? 'btn-primary' : ''"
                style="padding: 3px 9px; font-size: 11.5px"
                @click="previewStage = st.id"
              >
                {{ st.l }}立绘
              </button>
            </div>

            <div class="two-pane">
              <div v-for="cm in CLASSMATES" :key="cm.id" class="nb-box">
                <div class="mate-head">
                  <CharacterAvatar :character-id="cm.id" :stage="previewStage" :size="62" />
                  <div style="flex: 1">
                    <div class="box-head">
                      <strong>{{ cm.name }}</strong>
                      <span class="badge badge-accent">
                        {{ cm.canRomance ? '可攻略女主' : '铁哥们' }}
                      </span>
                    </div>
                    <div class="small muted">{{ cm.roleTag }} · 擅长 {{ cm.specialtySubjects.map((s) => SUBJECT_META[s].name).join('、') }}</div>
                    <div v-if="store.state.classmates[cm.id]?.met" class="small" style="margin-top: 3px">
                      好感 <strong>{{ Math.round(store.state.classmates[cm.id].affinity) }}</strong> ·
                      <span style="color: var(--accent-text); font-weight: 700">
                        {{ getRelationTier(store.state.classmates[cm.id].affinity, store.state.classmates[cm.id].relationMode).label }}
                      </span>
                      <span v-if="store.state.classmates[cm.id].relationMode === 'romance'" style="color: #be123c; margin-left: 6px">
                        亲密 {{ Math.round(store.state.classmates[cm.id].intimacy ?? 0) }}/520 ({{ getRomanceTier(store.state.classmates[cm.id].intimacy ?? 0) }})
                      </span>
                    </div>
                  </div>
                </div>

                <div class="small muted" style="margin: 6px 0">{{ cm.bioByStage[previewStage] }}</div>
                <div class="small" style="font-weight: 700; color: var(--accent-text)">
                  {{ cm.partnerPerkDesc }}
                  <span v-if="getTraitEffectiveness(store.state, cm.id) > 0" style="color: #2e6f56">
                    （生效中 ×{{ getTraitEffectiveness(store.state, cm.id) }}）
                  </span>
                </div>

                <div v-if="store.state.classmates[cm.id]?.met" class="mate-actions">
                  <button
                    v-if="!cm.isPlaceholder"
                    type="button"
                    class="btn"
                    style="padding: 4px 8px; font-size: 11.5px"
                    @click="store.toggleFollow(cm.id)"
                  >
                    {{ store.state.classmates[cm.id].followed ? '★ 已关注' : '☆ 关注' }}
                  </button>
                  <button
                    v-if="store.getRouteEventFor(cm.id)"
                    type="button"
                    class="btn btn-primary"
                    style="padding: 4px 10px; font-size: 11.5px"
                    @click="store.startRouteChapter(cm.id)"
                  >
                    开启第 {{ store.getRouteEventFor(cm.id)!.routeChapter }} 幕《{{ CLASSMATE_ROUTE_SUMMARIES[cm.id]?.chapterTitles[(store.getRouteEventFor(cm.id)!.routeChapter ?? 1) - 1] }}》
                  </button>
                  <button
                    v-if="cm.canRomance && !cm.isPlaceholder && store.currentStage !== 'elementary' && !getRomancePartnerId(store.state) && store.state.classmates[cm.id].affinity >= 150"
                    type="button"
                    class="btn btn-soft"
                    style="padding: 4px 9px; font-size: 11.5px"
                    @click="store.openConfession(cm.id)"
                  >
                    ♥ 发起表白
                  </button>
                </div>
                <div class="small muted" style="margin-top: 4px">
                  剧情进度 {{ store.state.classmates[cm.id]?.routeStage ?? 0 }}/5
                  <span v-if="(store.state.classmates[cm.id]?.routeStage ?? 0) < 5 && !store.getRouteEventFor(cm.id)">
                    · 下一幕：{{ getNextLockedHint(cm.id, store.state.classmates[cm.id]?.routeStage ?? 0) }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 5: 书架与珍视物收藏 -->
          <div v-else-if="store.notebookTab === 'collection'" class="nb-page">
            <div class="box-head">
              <h3>我的书架（自动阅读速度：{{ store.state.readSpeed }} 页/回合）</h3>
              <button type="button" class="btn btn-primary" @click="store.activeDrawer = 'shop'">逛校园书店</button>
            </div>
            <div v-if="ownedBooks.length === 0" class="nb-box small muted">书架尚空，前往商业街校园书店购书可自动每回合阅读！</div>
            <div v-else class="two-pane">
              <div v-for="b in ownedBooks" :key="b.id" class="nb-box">
                <div class="box-head">
                  <strong>{{ b.title }}</strong>
                  <span class="badge badge-accent">{{ b.done ? '已读完' : `${b.pagesRead}/${b.totalPages}页` }}</span>
                </div>
                <div class="progress-track" style="margin: 5px 0">
                  <div class="progress-fill" :style="{ width: `${(b.pagesRead / b.totalPages) * 100}%`, backgroundColor: b.done ? '#2e6f56' : 'var(--accent)' }" />
                </div>
                <div class="small muted">{{ b.finishHint }}</div>
                <button
                  v-if="!b.done && store.state.activeBookId !== b.id"
                  type="button"
                  class="btn"
                  style="margin-top: 6px; padding: 3px 9px; font-size: 11.5px"
                  @click="store.selectActiveBook(b.id)"
                >
                  设为优先在读
                </button>
              </div>
            </div>

            <h3 style="margin-top: 12px">主题阅读成就</h3>
            <div class="two-pane">
              <div v-for="(tb, key) in BOOK_THEME_BONUSES" :key="key" class="nb-box">
                <strong>{{ tb.name }}</strong>
                <div class="small muted">{{ tb.perkHint }}</div>
              </div>
            </div>

            <h3 style="margin-top: 12px">珍视物品柜（{{ store.keepsakesCount }}/{{ KEEPSAKES.length }}）</h3>
            <div class="two-pane">
              <div v-for="ks in KEEPSAKES" :key="ks.id" class="nb-box" :class="{ locked: !ownedKeepsakeIds.has(ks.id) }">
                <div class="box-head">
                  <strong>{{ ks.name }}</strong>
                  <span class="badge" :class="ownedKeepsakeIds.has(ks.id) ? 'badge-buff' : 'badge-accent'">
                    {{ ownedKeepsakeIds.has(ks.id) ? '已珍藏' : ks.source }}
                  </span>
                </div>
                <div class="small muted" style="margin-top: 4px">{{ ks.perkHint }}</div>
              </div>
            </div>
          </div>

          <!-- TAB 6: 回忆 CG 画廊（预留 CG 槽位 + 恋爱里程碑） -->
          <div v-else-if="store.notebookTab === 'cg'" class="nb-page">
            <h3>女主回忆 CG 画廊（拍立得收藏 · 预留扩展槽位）</h3>
            <div v-for="h in heroinesWithCg" :key="h.id" style="margin-bottom: 12px">
              <div class="small" style="font-weight: 800; margin-bottom: 6px">{{ h.name }}（{{ h.roleTag }}）</div>
              <div class="cg-row">
                <div
                  v-for="cg in h.cgSlots"
                  :key="cg.id"
                  class="cg-polaroid nb-box"
                  :class="{ unlocked: store.state.classmates[h.id]?.unlockedCgs?.includes(cg.id) || store.metaProfile.unlockedCgs.includes(cg.id) }"
                >
                  <div class="cg-frame">
                    <span>
                      {{
                        store.state.classmates[h.id]?.unlockedCgs?.includes(cg.id) || store.metaProfile.unlockedCgs.includes(cg.id)
                          ? '✨ 已解锁回忆（待填入CG原画）'
                          : '📷 预留 CG 空位'
                      }}
                    </span>
                  </div>
                  <strong class="small">{{ cg.title }}</strong>
                  <div class="small muted">{{ cg.unlockHint }}</div>
                </div>
              </div>
            </div>

            <h3>恋爱亲密里程碑（0 ~ 520）</h3>
            <div class="two-pane">
              <div v-for="m in LOVE_MILESTONES" :key="m.title" class="nb-box">
                <strong>[亲密 {{ m.minIntimacy }}] {{ m.title }}</strong>
                <div class="small muted">{{ m.desc }}</div>
              </div>
            </div>
          </div>

          <!-- TAB 7: 成长手账日志 -->
          <div v-else class="nb-page">
            <h3>本回合变化摘要 & 校园成长日志</h3>
            <div class="nb-box" style="margin-bottom: 10px">
              <div v-for="(line, i) in store.state.turnBrief" :key="i" class="small" style="margin-bottom: 4px">
                ✦ {{ line }}
              </div>
            </div>
            <div class="log-list">
              <div v-for="(line, i) in store.state.turnLog" :key="i" class="log-row small">
                {{ line }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nb-shell {
  display: grid;
  grid-template-columns: 82px 1fr;
  gap: 14px;
  min-height: 460px;
}
.nb-tabs {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nb-tab-btn {
  text-align: left;
  padding: 10px 8px;
  border-radius: 0 10px 10px 0;
  border: 1.5px solid var(--border-warm);
  border-left-width: 5px;
  background: var(--paper-soft);
  color: var(--ink-soft);
  font-size: 13px;
  font-weight: 800;
}
.nb-tab-btn.active {
  background: var(--paper-card);
  color: var(--ink);
  border-color: var(--border-ink);
  transform: translateX(3px);
}
.nb-content {
  max-height: 68vh;
  overflow-y: auto;
  padding-right: 4px;
}
.nb-page h3 {
  margin: 0 0 8px;
  font-size: 14.5px;
}
.attr-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 12px;
}
@media (max-width: 780px) {
  .attr-cards,
  .two-pane {
    grid-template-columns: 1fr !important;
  }
}
.two-pane {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}
.subj-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 8px;
}
.nb-box {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
}
.nb-box.locked {
  opacity: 0.56;
}
.box-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.tend-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  margin-top: 6px;
}
.tend-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  padding: 4px 7px;
  border-radius: 8px;
  background: #fff;
  font-size: 12px;
}
.tend-item strong.active {
  color: #2e6f56;
}
.mate-head {
  display: flex;
  gap: 10px;
  align-items: center;
}
.mate-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
.cg-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.cg-polaroid {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.cg-frame {
  height: 82px;
  border-radius: 8px;
  border: 1.5px dashed var(--border-ink);
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11.5px;
  color: var(--ink-soft);
  text-align: center;
  padding: 6px;
}
.cg-polaroid.unlocked .cg-frame {
  border-style: solid;
  border-color: #d45b7a;
  background: #fff1f5;
  color: #be123c;
  font-weight: 700;
}
.log-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.log-row {
  padding: 6px 10px;
  border-radius: 8px;
  background: var(--paper-soft);
  border-left: 3px solid var(--border-ink);
}
.quiz-opts {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
}
</style>
