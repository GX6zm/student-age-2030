<script setup lang="ts">
import { computed, ref } from 'vue'
import { ACTIONS } from '../data/actions'
import { BOOKS, BOOK_MAP } from '../data/booksAndKeepsakes'
import { CLASSMATES } from '../data/characters'
import { EXAM_QUIZ_BANK } from '../data/minigameBank'
import { SUBJECT_META, TOTAL_TURNS, getStageOrder } from '../data/phases'
import { getRomancePartnerId } from '../data/romance'
import { getMasteryTier } from '../engine/academicEngine'
import { useGameStore } from '../store/useGameStore'
import type { ActionCategory, ActionDef } from '../types/game'
import CharacterAvatar from './CharacterAvatar.vue'
import GameIcon from './GameIcon.vue'

const store = useGameStore()
const activeTab = ref<ActionCategory>('study')

const pendingQuizItem = computed(() => {
  const pq = store.state.pendingStudyQuiz
  if (!pq) return null
  return EXAM_QUIZ_BANK.find((q) => q.id === pq.quizId) ?? null
})

const filteredActions = computed(() => {
  const stageOrder = getStageOrder(store.currentStage)
  return ACTIONS.filter((a) => {
    if (a.category !== activeTab.value) return false
    if (a.minStage && stageOrder < getStageOrder(a.minStage)) return false
    if (a.maxStage && stageOrder > getStageOrder(a.maxStage)) return false
    if (a.id === 'date_partner' && !getRomancePartnerId(store.state)) return false
    return true
  })
})

const metClassmates = computed(() =>
  CLASSMATES.filter((c) => store.state.classmates[c.id]?.met)
)

function getDisabledReason(action: ActionDef): string | null {
  if (action.id === 'sleep_recover' && store.state.restedThisTurn) {
    return '本回合已补觉'
  }
  if (action.id === 'talk_parents' && store.state.parentTalkedThisTurn) {
    return '本回合已交流'
  }
  if (action.id === 'date_partner' && store.state.dateThisTurn) {
    return '本回合已约会'
  }
  const cost = store.actionEnergyCost(action.id)
  if (cost > 0 && store.state.vitals.energy < cost) {
    return '体力不足'
  }
  if (action.moneyCost && store.state.money < action.moneyCost) {
    return `需 ¥${action.moneyCost}`
  }
  if (action.needsClassmate && metClassmates.value.length === 0) {
    return '暂无同学'
  }
  return null
}

function getActionShortEffect(act: ActionDef): string {
  if (act.id === 'study_focus') {
    return `${SUBJECT_META[store.selectedSubject].name} · 效率${store.studyEfficiency}%`
  }
  if (act.id === 'read_book') {
    const progress = store.state.bookProgress ?? {}
    const activeId =
      store.state.activeBookId ??
      BOOKS.find((b) => progress[b.id] !== undefined && progress[b.id] < b.totalChapters)?.id
    if (activeId && BOOK_MAP[activeId]) {
      const b = BOOK_MAP[activeId]
      const read = progress[activeId] ?? 0
      return `${b.title} (${read}/${b.totalChapters})`
    }
    return '前往书店挑书放书架'
  }
  if (act.id === 'talk_parents') {
    return `亲子 ${store.state.parentBond ?? 46} · 谈心/汇报/经费`
  }
  return act.effectHint
}

function getActionBadge(act: ActionDef): string | null {
  const dis = getDisabledReason(act)
  if (dis) return dis
  if (act.moneyCost) return `¥${act.moneyCost}`
  const cost = store.actionEnergyCost(act.id)
  if (cost > 0) return `-${cost}体`
  return '限1次'
}

function getActionIcon(act: ActionDef): string {
  if (act.id === 'ai_debug') return 'search'
  if (act.id === 'olympiad_grind') return 'trophy'
  if (act.id === 'talk_parents') return 'home'
  if (act.category === 'study' || act.id === 'read_book') return 'book'
  if (act.category === 'relax') return 'relax'
  return 'chat'
}
</script>

<template>
  <section class="bottom-dock-wrap stage-layer">
    <!-- 随堂突击知识提问条（仅在触发时短暂出现） -->
    <div v-if="pendingQuizItem && store.state.pendingStudyQuiz" class="study-quiz-card glass-card">
      <div class="sq-head">
        <span class="badge badge-accent">
          随堂提问 · {{ pendingQuizItem.subjectName }}（答对 +{{ store.state.pendingStudyQuiz.bonusGain }}）
        </span>
        <button
          type="button"
          class="btn"
          style="padding: 2px 9px; font-size: 11.5px"
          @click="store.answerStudyQuiz(null)"
        >
          跳过
        </button>
      </div>
      <div class="sq-q">{{ pendingQuizItem.question }}</div>
      <div class="sq-opts">
        <button
          v-for="(opt, idx) in pendingQuizItem.options"
          :key="idx"
          type="button"
          class="sq-opt-btn"
          @click="store.answerStudyQuiz(idx)"
        >
          {{ ['A', 'B', 'C', 'D'][idx] }}. {{ opt }}
        </button>
      </div>
    </div>

    <div class="bottom-dock glass-card">
      <!-- 学科掌握度紧凑横条 -->
      <div class="subjects-strip">
        <button
          v-for="sid in store.activeSubjects"
          :key="sid"
          type="button"
          :class="[
            'sub-pill',
            store.selectedSubject === sid ? 'selected' : '',
            (store.state.turnHotSubjects ?? []).includes(sid) ? 'hot-sub' : ''
          ]"
          :title="`${SUBJECT_META[sid].name}（Lv.${getMasteryTier(store.state.subjects[sid].mastery).level} ${getMasteryTier(store.state.subjects[sid].mastery).label}）：真实 ${store.state.subjects[sid].mastery.toFixed(0)}%${(store.state.turnHotSubjects ?? []).includes(sid) ? ' · 今日灵感 +15%' : ''}${store.currentStage !== 'elementary' && store.state.subjects[sid].inflated >= 1 ? ` · AI水分 ${store.state.subjects[sid].inflated.toFixed(0)}` : ''}`"
          @click="store.selectedSubject = sid"
        >
          <div class="sub-top">
            <span class="sub-label">
              <i class="sub-dot" :style="{ backgroundColor: SUBJECT_META[sid].color }" />
              {{ SUBJECT_META[sid].name }}
              <span
                v-if="(store.state.turnHotSubjects ?? []).includes(sid)"
                class="hot-star"
                title="今日灵感热区 +25%"
              >
                ★
              </span>
            </span>
            <span class="sub-val">
              <span class="tier-mini">Lv.{{ getMasteryTier(store.state.subjects[sid].mastery).level }}</span>
              {{ store.state.subjects[sid].mastery.toFixed(0) }}%
              <span
                v-if="store.currentStage !== 'elementary' && store.state.subjects[sid].inflated >= 1"
                class="water-mini"
              >
                +{{ store.state.subjects[sid].inflated.toFixed(0) }}
              </span>
            </span>
          </div>
          <div class="progress-track">
            <div
              class="progress-fill"
              :style="{
                width: `${store.state.subjects[sid].mastery}%`,
                backgroundColor: SUBJECT_META[sid].color
              }"
            />
            <div
              v-if="store.currentStage !== 'elementary' && store.state.subjects[sid].inflated > 0.5"
              class="progress-inflated"
              :style="{
                left: `${Math.min(100, store.state.subjects[sid].mastery)}%`,
                width: `${Math.min(
                  100 - store.state.subjects[sid].mastery,
                  store.state.subjects[sid].inflated
                )}%`
              }"
            />
          </div>
        </button>

        <span
          v-if="store.currentStage !== 'elementary' && store.totalInflated > 0"
          class="badge badge-warn"
        >
          <GameIcon name="warning" :size="12" />
          AI水分 {{ store.totalInflated }}
        </span>
      </div>

      <!-- 主行动操作区 -->
      <div class="dock-main">
        <!-- 左侧分类切换 -->
        <div class="cat-rail">
          <button
            type="button"
            :class="['cat-btn', activeTab === 'study' ? 'active' : '']"
            @click="activeTab = 'study'"
          >
            <GameIcon name="book" :size="15" />
            <span>学业攻坚</span>
          </button>
          <button
            type="button"
            :class="['cat-btn', activeTab === 'relax' ? 'active' : '']"
            @click="activeTab = 'relax'"
          >
            <GameIcon name="relax" :size="15" />
            <span>放松成长</span>
          </button>
          <button
            type="button"
            :class="['cat-btn', activeTab === 'social' ? 'active' : '']"
            @click="activeTab = 'social'"
          >
            <GameIcon name="chat" :size="15" />
            <span>日常社交</span>
          </button>
        </div>

        <!-- 中央紧凑行动卡片组 -->
        <div class="cards-area">
          <div v-if="activeTab === 'social'" class="mate-strip">
            <span class="small muted" style="font-weight: 700">约同学：</span>
            <button
              v-for="cm in metClassmates"
              :key="cm.id"
              type="button"
              :class="[
                'mate-chip',
                store.selectedClassmateId === cm.id ? 'active' : ''
              ]"
              @click="store.selectedClassmateId = cm.id"
            >
              <CharacterAvatar
                :character-id="cm.id"
                :stage="store.currentStage"
                :size="24"
                rounded="circle"
              />
              <span>{{ cm.name }}</span>
              <span class="mate-aff">{{ store.state.classmates[cm.id].affinity }}</span>
            </button>
          </div>

          <div class="action-cards-row">
            <button
              v-for="act in filteredActions"
              :key="act.id"
              type="button"
              class="act-tile"
              :disabled="Boolean(getDisabledReason(act))"
              :title="act.desc"
              @click="store.runAction(act.id)"
            >
              <div class="act-head">
                <span class="act-icon">
                  <GameIcon :name="getActionIcon(act)" :size="15" />
                </span>
                <span
                  v-if="getActionBadge(act)"
                  class="act-ap"
                >
                  {{ getActionBadge(act) }}
                </span>
              </div>
              <div class="act-name">{{ act.name }}</div>
              <div class="act-hint">{{ getActionShortEffect(act) }}</div>
            </button>
          </div>
        </div>

        <!-- 右侧进入下一回合主按钮 -->
        <div class="next-col">
          <button
            type="button"
            :class="['next-turn-btn', store.state.vitals.energy < 22 ? 'ready' : '']"
            @click="store.nextTurn"
          >
            <span class="next-main">
              {{
                store.state.turn >= TOTAL_TURNS
                  ? '填报 2030 志愿'
                  : '下一回合'
              }}
              <GameIcon name="arrowRight" :size="17" />
            </span>
            <span class="next-sub">
              {{
                store.state.turn >= TOTAL_TURNS
                  ? '完成高中毕业'
                  : `剩余体力 ${store.state.vitals.energy}/${store.maxEnergy}`
              }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.bottom-dock-wrap {
  max-width: 1220px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.study-quiz-card {
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  border-color: var(--accent);
}
.sq-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.sq-q {
  font-size: 13px;
  font-weight: 700;
}
.sq-opts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 6px;
}
.sq-opt-btn {
  text-align: left;
  padding: 6px 10px;
  border-radius: 9px;
  border: 1px solid var(--border-warm);
  background: rgba(255, 255, 255, 0.88);
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
}
.sq-opt-btn:hover {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.bottom-dock {
  padding: 11px 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.subjects-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  padding-bottom: 9px;
  border-bottom: 1px solid var(--border-warm);
}
.sub-pill {
  flex: 1 1 112px;
  max-width: 158px;
  text-align: left;
  padding: 6px 9px;
  border-radius: 11px;
  border: 1.5px solid var(--border-warm);
  background: rgba(255, 255, 255, 0.68);
  transition: all 0.14s ease;
}
.sub-pill.hot-sub {
  border-color: rgba(234, 179, 8, 0.65);
}
.hot-star {
  color: #d97706;
  font-size: 11px;
}
.tier-mini {
  font-size: 10px;
  color: var(--ink-soft);
  margin-right: 2px;
}
.sub-pill:hover {
  border-color: var(--accent);
}
.sub-pill.selected {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.sub-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11.5px;
  font-weight: 700;
  margin-bottom: 4px;
}
.sub-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sub-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}
.sub-val {
  font-size: 11px;
}
.water-mini {
  color: #b8531b;
  font-weight: 800;
}
.dock-main {
  display: grid;
  grid-template-columns: 114px 1fr 164px;
  gap: 12px;
  align-items: stretch;
}
@media (max-width: 960px) {
  .dock-main {
    grid-template-columns: 1fr;
  }
}
.cat-rail {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
@media (max-width: 960px) {
  .cat-rail {
    flex-direction: row;
  }
}
.cat-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 11px;
  border: 1px solid var(--border-warm);
  background: rgba(255, 255, 255, 0.72);
  color: var(--ink-soft);
  font-size: 12.5px;
  font-weight: 700;
  transition: all 0.14s ease;
}
.cat-btn.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}
.cards-area {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}
.mate-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
}
.mate-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px 3px 4px;
  border-radius: 999px;
  border: 1.5px solid var(--border-warm);
  background: rgba(255, 255, 255, 0.8);
  font-size: 12px;
  font-weight: 700;
}
.mate-chip.active {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent-text);
}
.mate-aff {
  font-size: 11px;
  color: var(--ink-soft);
}
.action-cards-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 8px;
}
.act-tile {
  text-align: left;
  padding: 9px 11px;
  border-radius: 13px;
  border: 1.5px solid var(--border-warm);
  background: rgba(255, 255, 255, 0.82);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 4px;
  transition: all 0.16s ease;
}
.act-tile:hover:not(:disabled) {
  border-color: var(--accent);
  background: #ffffff;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(45, 36, 26, 0.08);
}
.act-tile:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}
.act-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.act-icon {
  color: var(--accent-text);
  display: inline-flex;
}
.act-ap {
  font-size: 10.5px;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-text);
}
.act-name {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.25;
}
.act-hint {
  font-size: 11px;
  color: var(--ink-soft);
}
.next-col {
  display: flex;
}
.next-turn-btn {
  width: 100%;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, var(--accent) 0%, var(--warm-amber) 140%);
  color: #fff;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  box-shadow: 0 8px 20px rgba(45, 36, 26, 0.16);
  transition: all 0.18s ease;
}
.next-turn-btn:hover {
  transform: translateY(-2px);
  filter: brightness(1.06);
}
.next-turn-btn.ready {
  box-shadow: 0 0 0 3px rgba(224, 130, 56, 0.35), 0 8px 20px rgba(45, 36, 26, 0.16);
}
.next-main {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 15px;
  font-weight: 800;
}
.next-sub {
  font-size: 11px;
  opacity: 0.92;
}
</style>
