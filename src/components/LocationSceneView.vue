<script setup lang="ts">
import { computed, ref } from 'vue'
import { ACTIONS } from '../data/actions'
import { CLASSMATES } from '../data/characters'
import { CITY_LOCATIONS, LOCATION_MAP } from '../data/locations'
import { SUBJECT_META, TOTAL_TURNS, getStageOrder } from '../data/phases'
import { getRomancePartnerId } from '../data/romance'
import { SHOP_ITEMS } from '../data/shopItems'
import { estimateSubjectScore, getFullScoreForStage } from '../engine/academicEngine'
import {
  getRelationTier,
  getSocialEnthusiasmCost,
  getStudyMotivationCost
} from '../engine/studentAgeEngine'
import { useGameStore } from '../store/useGameStore'
import type { ActionDef, LocationId } from '../types/game'
import CharacterAvatar from './CharacterAvatar.vue'
import GameIcon from './GameIcon.vue'

const store = useGameStore()

const showSubjectPicker = ref(false)
const activeNpcMenuId = ref<string | null>(null)
const showGiftSubmenu = ref(false)

const currentLoc = computed(() => LOCATION_MAP[store.state.currentLocation])

const presentClassmates = computed(() =>
  CLASSMATES.filter(
    (cm) =>
      store.state.classmates[cm.id]?.met &&
      !cm.isPlaceholder &&
      store.state.classmateLocations?.[cm.id] === store.state.currentLocation
  )
)

const sceneStageGuest = computed(() => {
  if (store.state.currentLocation === 'home') {
    return {
      id: store.state.turn % 2 === 1 ? 'mom' : 'dad',
      name: store.state.turn % 2 === 1 ? '妈妈' : '爸爸',
      tag: '家庭谈心 / 议事'
    }
  }
  if (
    store.state.currentLocation === 'classroom' &&
    store.currentTurnInfo.examTitle &&
    !store.examCompletedThisTurn &&
    presentClassmates.value.length === 0
  ) {
    return {
      id: 'teacher',
      name: '班主任',
      tag: '考前叮嘱'
    }
  }
  return null
})

const locationActions = computed(() => {
  const stageOrder = getStageOrder(store.currentStage)
  return ACTIONS.filter((act) => {
    if (act.location !== store.state.currentLocation) return false
    if (act.minStage && stageOrder < getStageOrder(act.minStage)) return false
    if (act.maxStage && stageOrder > getStageOrder(act.maxStage)) return false
    if (act.id === 'date_partner' && !getRomancePartnerId(store.state)) return false
    return true
  })
})

const giftItems = computed(() => SHOP_ITEMS.filter((i) => i.category === 'gift'))

const deviceShortName = computed(() => {
  if (store.currentStage === 'elementary') return '手表'
  if (store.currentStage === 'middle') return '手机'
  return '平板'
})

function isLocationLocked(locId: LocationId): boolean {
  const loc = LOCATION_MAP[locId]
  if (!loc?.minStage) return false
  return getStageOrder(store.currentStage) < getStageOrder(loc.minStage)
}

function getActionCostLabel(act: ActionDef): string {
  if (act.id === 'study_focus') {
    const mot = getStudyMotivationCost(store.currentStage, store.state.studyCountThisTurn ?? 0)
    return `-${store.actionEnergyCost(act.id)}精 · -${mot}动`
  }
  if (act.id === 'sleep_recover') return store.state.restedThisTurn ? '已补觉' : '限1次'
  if (act.id === 'do_homework') return store.state.homeworkDoneThisTurn ? '已完成' : '限1次'
  if (act.id === 'personal_desk') return store.state.mechanismUsedThisTurn ? '已触发' : '限1次'
  if (act.id === 'talk_parents') return store.state.parentTalkedThisTurn ? '已聊过' : `-${act.energyCost}精`
  if (act.id === 'family_negotiate') return '消耗信任'
  if (act.id === 'review_study') return `剩${store.state.reviewCharges ?? 0}次`
  if (act.moneyCost) return `¥${act.moneyCost} · -${act.energyCost}精`
  return act.energyCost > 0 ? `-${act.energyCost}精` : '免费'
}

function handleActionClick(act: ActionDef): void {
  if (act.id === 'study_focus') {
    showSubjectPicker.value = !showSubjectPicker.value
    return
  }
  if (act.needsClassmate) {
    const present = presentClassmates.value
    if (present.length > 0 && !present.some((c) => c.id === store.selectedClassmateId)) {
      store.selectedClassmateId = present[0].id
    }
  }
  store.runAction(act.id)
}

function openNpcMenu(id: string): void {
  if (activeNpcMenuId.value === id) {
    activeNpcMenuId.value = null
    showGiftSubmenu.value = false
  } else {
    activeNpcMenuId.value = id
    store.selectedClassmateId = id
    showGiftSubmenu.value = false
  }
}

function runNpcAction(actionId: string, classmateId: string): void {
  store.selectedClassmateId = classmateId
  store.runAction(actionId)
  activeNpcMenuId.value = null
}

function giftNpc(itemId: string, classmateId: string): void {
  store.buyShopItem(itemId, classmateId)
  showGiftSubmenu.value = false
  activeNpcMenuId.value = null
}

function canConfess(id: string): boolean {
  const cm = CLASSMATES.find((c) => c.id === id)
  const cs = store.state.classmates[id]
  if (!cm || !cm.canRomance || !cs) return false
  if (store.currentStage === 'elementary') return false
  if (getRomancePartnerId(store.state)) return false
  return cs.affinity >= 150 || (cs.vindicateStoryBonus ?? 0) > 0
}
</script>

<template>
  <div class="scene-wrapper stage-layer">
    <!-- 中央双栏：舞台人物 + 右侧精简地点行动条 -->
    <div class="scene-middle">
      <!-- 左侧提示牌 + 中央主角与在场人物 -->
      <div class="characters-stage">
        <!-- 顶部提示牌（考场 / 学业提醒） -->
        <div class="top-notices">
          <div v-if="store.currentTurnInfo.examTitle" class="exam-alert notebook-card">
            <div style="display: inline-flex; align-items: center; gap: 6px">
              <GameIcon name="bolt" :size="15" style="color: #d97236" />
              <span v-if="!store.examCompletedThisTurn">
                本回合考核：<strong>{{ store.currentTurnInfo.examTitle }}</strong>
              </span>
              <span v-else>
                已完成本回合考核：<strong>{{ store.currentTurnInfo.examTitle }}</strong>
              </span>
            </div>
            <button
              v-if="!store.examCompletedThisTurn"
              type="button"
              class="btn btn-primary"
              style="padding: 4px 11px; font-size: 12px"
              @click="store.state.pendingExamTurn = store.state.turn"
            >
              进入考场
            </button>
            <button
              v-else
              type="button"
              class="btn"
              style="padding: 4px 11px; font-size: 12px"
              @click="store.activeDrawer = 'scoreHistory'"
            >
              查看战绩
            </button>
          </div>

          <!-- 随堂知识提问条 -->
          <div
            v-if="store.state.pendingStudyQuiz"
            class="quiz-floating notebook-card"
          >
            <span class="badge badge-warn">课堂突发提问！</span>
            <button
              type="button"
              class="btn btn-primary"
              style="padding: 3px 10px; font-size: 12px"
              @click="store.openNotebook('academics')"
            >
              前往解答（暂缓可在手账查看）
            </button>
            <button
              type="button"
              class="btn"
              style="padding: 3px 8px; font-size: 11.5px"
              @click="store.answerStudyQuiz(null)"
            >
              跳过
            </button>
          </div>
        </div>

        <div class="sprites-row">
          <!-- 主角与飘字/气泡 -->
          <div class="protagonist-col">
            <div class="popups-layer">
              <span
                v-for="pop in store.floatingPopups"
                :key="pop.id"
                :class="['popup-pill', `pop-${pop.tone}`]"
              >
                {{ pop.text }}
              </span>
            </div>

            <div class="idle-float">
              <CharacterAvatar
                :character-id="store.state.gender === 'boy' ? 'player_boy' : 'player_girl'"
                :gender="store.state.gender"
                :stage="store.currentStage"
                :mood="store.protagonistMood"
                variant="standing"
                :size="255"
                show-mood-badge
              />
            </div>

            <div class="speech-bubble notebook-card">
              <div class="speech-tail" />
              <span>{{ store.protagonistBubble }}</span>
            </div>
          </div>

          <!-- 在场同学立绘（可直接点击触发《学生时代》同款互动菜单） -->
          <div
            v-for="cm in presentClassmates"
            :key="cm.id"
            class="npc-col"
          >
            <button
              type="button"
              class="npc-sprite-btn"
              :title="`点击与 ${cm.name} 互动`"
              @click="openNpcMenu(cm.id)"
            >
              <CharacterAvatar
                :character-id="cm.id"
                :stage="store.currentStage"
                variant="standing"
                :size="235"
              />
              <span class="npc-nameplate notebook-card">
                {{ cm.name }}
                <small>{{ getRelationTier(store.state.classmates[cm.id].affinity, store.state.classmates[cm.id].relationMode).label }} · {{ Math.round(store.state.classmates[cm.id].affinity) }}</small>
                <span v-if="store.getRouteEventFor(cm.id)" class="npc-dot">!</span>
              </span>
            </button>

            <!-- 仿《学生时代》MapRoleView 竖排互动菜单 -->
            <div
              v-if="activeNpcMenuId === cm.id"
              class="npc-menu notebook-card"
            >
              <div class="npc-menu-head">
                <strong>{{ cm.name }}</strong>
                <span class="small muted">
                  下回互动需 {{ getSocialEnthusiasmCost(store.state.classmates[cm.id].socialCountThisTurn ?? 0) }} 热情
                </span>
              </div>
              <button
                type="button"
                class="menu-act-btn"
                @click="runNpcAction('study_together', cm.id)"
              >
                一起自习（{{ SUBJECT_META[cm.specialtySubjects[0]].name }}）
              </button>
              <button
                type="button"
                class="menu-act-btn"
                @click="runNpcAction('hangout_tea', cm.id)"
              >
                课后约茶（¥20 · 好感↑）
              </button>
              <button
                v-if="store.currentStage !== 'elementary'"
                type="button"
                class="menu-act-btn"
                @click="runNpcAction('exchange_notes', cm.id)"
              >
                互讲错题（弱科补强）
              </button>
              <button
                type="button"
                class="menu-act-btn"
                @click="showGiftSubmenu = !showGiftSubmenu"
              >
                赠送礼物 {{ showGiftSubmenu ? '▾' : '▸' }}
              </button>
              <div v-if="showGiftSubmenu" class="gift-sub">
                <button
                  v-for="g in giftItems"
                  :key="g.id"
                  type="button"
                  class="gift-mini-btn"
                  :disabled="store.state.money < g.price || store.state.classmates[cm.id].giftedThisTurn"
                  @click="giftNpc(g.id, cm.id)"
                >
                  {{ g.name }}（¥{{ g.price }}）
                </button>
              </div>
              <button
                v-if="store.getRouteEventFor(cm.id)"
                type="button"
                class="menu-act-btn primary"
                @click="store.startRouteChapter(cm.id); activeNpcMenuId = null"
              >
                ★ 触发第 {{ store.getRouteEventFor(cm.id)!.routeChapter }} 幕个人剧情
              </button>
              <button
                v-if="canConfess(cm.id)"
                type="button"
                class="menu-act-btn romance"
                @click="store.openConfession(cm.id); activeNpcMenuId = null"
              >
                ♥ 发起正式表白
              </button>
            </div>
          </div>

          <!-- 妈妈 / 爸爸 / 班主任 场景嘉宾立绘 -->
          <div v-if="sceneStageGuest" class="npc-col">
            <button
              type="button"
              class="npc-sprite-btn"
              @click="
                sceneStageGuest.id === 'teacher'
                  ? store.openNotebook('academics')
                  : (store.activeDrawer = 'parents')
              "
            >
              <CharacterAvatar
                :character-id="sceneStageGuest.id"
                :stage="store.currentStage"
                variant="standing"
                :size="240"
              />
              <span class="npc-nameplate notebook-card">
                {{ sceneStageGuest.name }}
                <small>{{ sceneStageGuest.tag }}</small>
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- 右侧当前地点精简行动列表 -->
      <aside class="right-action-rail notebook-card">
        <div class="rail-head">
          <span class="loc-dot" :style="{ backgroundColor: currentLoc.accent }" />
          <div>
            <div class="rail-title">{{ currentLoc.shortName }} · 行动</div>
            <div class="small muted">{{ currentLoc.name }}</div>
          </div>
        </div>

        <div class="rail-list">
          <button
            v-for="act in locationActions"
            :key="act.id"
            type="button"
            class="rail-act-btn"
            :class="{ active: act.id === 'study_focus' && showSubjectPicker }"
            :title="act.desc"
            @click="handleActionClick(act)"
          >
            <div class="rail-act-top">
              <strong>{{ act.name }}</strong>
              <span class="cost-tag">{{ getActionCostLabel(act) }}</span>
            </div>
            <div class="rail-act-sub">{{ act.effectHint }}</div>
          </button>
        </div>

        <!-- 主动学习选科浮卡 -->
        <div v-if="showSubjectPicker" class="subject-picker">
          <div class="sp-head">
            <span class="small"><strong>点选学习学科</strong>（效率 {{ store.studyEfficiency }}%）</span>
            <button type="button" class="close-mini" @click="showSubjectPicker = false">✕</button>
          </div>
          <div class="sp-grid">
            <button
              v-for="sid in store.activeSubjects"
              :key="sid"
              type="button"
              class="sp-btn"
              :class="{
                selected: store.selectedSubject === sid,
                hot: (store.state.turnHotSubjects ?? []).includes(sid)
              }"
              @click="store.runAction('study_focus', sid)"
            >
              <div class="sp-top">
                <span>
                  {{ SUBJECT_META[sid].name }}
                  <span v-if="(store.state.turnHotSubjects ?? []).includes(sid)" style="color: #d97706">★</span>
                </span>
                <strong>
                  {{ estimateSubjectScore(store.state, sid) }}/{{ getFullScoreForStage(sid, store.currentStage) }}
                </strong>
              </div>
              <div class="progress-track" style="height: 5px; margin-top: 3px">
                <div
                  class="progress-fill"
                  :style="{
                    width: `${store.state.subjects[sid].mastery}%`,
                    backgroundColor: SUBJECT_META[sid].color
                  }"
                />
              </div>
            </button>
          </div>
        </div>
      </aside>
    </div>

    <!-- 底部紧凑控制条：大地图入口 + 6地点1秒瞬移 + 设备 + 下一回合 -->
    <footer class="bottom-bar">
      <div class="loc-strip notebook-card">
        <button
          type="button"
          class="btn btn-primary map-entry-btn"
          @click="store.viewMode = 'map'"
        >
          🗺 滨河小城地图
        </button>
        <div class="loc-pills">
          <button
            v-for="loc in CITY_LOCATIONS"
            :key="loc.id"
            type="button"
            class="loc-pill"
            :class="{
              active: store.state.currentLocation === loc.id,
              locked: isLocationLocked(loc.id)
            }"
            @click="store.visitCityLocation(loc.id)"
          >
            <span>{{ loc.shortName }}</span>
            <span
              v-if="
                CLASSMATES.some(
                  (c) =>
                    !c.isPlaceholder &&
                    store.state.classmates[c.id]?.met &&
                    store.state.classmateLocations?.[c.id] === loc.id
                )
              "
              class="mate-dot"
            />
          </button>
        </div>
      </div>

      <div class="bottom-right-actions">
        <button
          type="button"
          class="btn device-btn"
          @click="store.deviceDrawerOpen = !store.deviceDrawerOpen"
        >
          <GameIcon name="device" :size="15" />
          <span>{{ deviceShortName }}</span>
          <span v-if="store.unreadMessagesCount > 0" class="unread-chip">
            {{ store.unreadMessagesCount }}
          </span>
        </button>

        <button
          type="button"
          class="next-turn-btn"
          :class="{ ready: store.state.vitals.energy < 20 }"
          @click="store.nextTurn"
        >
          <strong>
            {{ store.state.turn >= TOTAL_TURNS ? '填报 2030 志愿 ▶' : '下一回合 ▶' }}
          </strong>
          <span>
            {{ store.state.turn >= TOTAL_TURNS ? '毕业志愿结算' : `下回合恢复 +${store.turnEnergyRecovery}精` }}
          </span>
        </button>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.scene-wrapper {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  max-width: 1420px;
  width: 100%;
  margin: 0 auto;
}
.scene-middle {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 1fr 296px;
  gap: 14px;
  align-items: center;
}
@media (max-width: 980px) {
  .scene-middle {
    grid-template-columns: 1fr;
  }
}
.characters-stage {
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 10px;
}
.top-notices {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.exam-alert,
.quiz-floating {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 12px;
  font-size: 12.5px;
}
.sprites-row {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 28px;
  flex-wrap: wrap;
}
.protagonist-col {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.popups-layer {
  position: absolute;
  top: -28px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  pointer-events: none;
  z-index: 12;
}
.popup-pill {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  white-space: nowrap;
  border: 1.5px solid #8c735b;
  box-shadow: 0 5px 14px rgba(34, 26, 19, 0.16);
  animation: popupRise 1.8s ease-out forwards;
}
.pop-positive {
  background: #e4f5ec;
  color: #1f6448;
}
.pop-negative {
  background: #fdecec;
  color: #a82e2e;
}
.pop-neutral {
  background: #fcf8f0;
  color: #2c241e;
}
.speech-bubble {
  position: relative;
  max-width: 340px;
  padding: 8px 13px;
  border-radius: 13px;
  font-size: 12.5px;
  font-weight: 600;
  text-align: center;
}
.speech-tail {
  position: absolute;
  top: -6px;
  left: 50%;
  transform: translateX(-50%) rotate(45deg);
  width: 10px;
  height: 10px;
  background: var(--paper-card);
  border-left: 1.5px solid var(--border-ink);
  border-top: 1.5px solid var(--border-ink);
}
.npc-col {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.npc-sprite-btn {
  border: none;
  background: transparent;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  transition: transform 0.15s ease;
}
.npc-sprite-btn:hover {
  transform: translateY(-4px);
}
.npc-nameplate {
  position: relative;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.npc-nameplate small {
  font-weight: 700;
  color: var(--ink-soft);
}
.npc-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #d45b7a;
  color: #fff;
  font-size: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.npc-menu {
  position: absolute;
  bottom: 46px;
  right: -12px;
  width: 230px;
  padding: 10px;
  z-index: 25;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.npc-menu-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  border-bottom: 1px dashed var(--border-warm);
  padding-bottom: 4px;
  margin-bottom: 2px;
}
.menu-act-btn {
  text-align: left;
  padding: 6px 9px;
  border-radius: 9px;
  border: 1px solid var(--border-warm);
  background: var(--paper-soft);
  font-size: 12px;
  font-weight: 700;
  color: var(--ink);
}
.menu-act-btn:hover {
  border-color: var(--accent);
  background: #fff;
}
.menu-act-btn.primary {
  background: var(--accent);
  color: #fff;
  border-color: var(--accent);
}
.menu-act-btn.romance {
  background: #ffe4e6;
  color: #be123c;
  border-color: #fb7185;
}
.gift-sub {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 4px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid var(--border-warm);
}
.gift-mini-btn {
  border: none;
  background: var(--paper-soft);
  padding: 4px 6px;
  border-radius: 6px;
  font-size: 11px;
  text-align: left;
  color: var(--ink);
}
.right-action-rail {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: calc(100vh - 150px);
  overflow-y: auto;
}
.rail-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1.5px dashed var(--border-warm);
}
.loc-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}
.rail-title {
  font-size: 14px;
  font-weight: 800;
}
.rail-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.rail-act-btn {
  text-align: left;
  padding: 8px 10px;
  border-radius: 11px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
  color: var(--ink);
  transition: transform 0.1s ease, border-color 0.1s ease;
}
.rail-act-btn:hover,
.rail-act-btn.active {
  border-color: var(--accent);
  background: #fff;
  transform: translateX(-2px);
}
.rail-act-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}
.cost-tag {
  font-size: 10.5px;
  font-weight: 800;
  color: var(--accent-text);
  background: var(--accent-soft);
  padding: 1px 6px;
  border-radius: 999px;
}
.rail-act-sub {
  font-size: 11px;
  color: var(--ink-soft);
  margin-top: 2px;
}
.subject-picker {
  padding: 9px;
  border-radius: 11px;
  background: #fff;
  border: 1.5px solid var(--accent);
}
.sp-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.close-mini {
  border: none;
  background: transparent;
  font-size: 12px;
  color: var(--ink-soft);
}
.sp-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 5px;
}
.sp-btn {
  text-align: left;
  padding: 5px 7px;
  border-radius: 8px;
  border: 1px solid var(--border-warm);
  background: var(--paper-soft);
  font-size: 11.5px;
}
.sp-btn.selected {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.sp-btn.hot {
  border-color: #d97706;
}
.sp-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.bottom-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.loc-strip {
  padding: 6px 10px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.map-entry-btn {
  padding: 6px 12px;
  font-size: 12.5px;
}
.loc-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.loc-pill {
  position: relative;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
  color: var(--ink);
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.loc-pill.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}
.loc-pill.locked {
  opacity: 0.45;
}
.mate-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #d45b7a;
}
.loc-pill.active .mate-dot {
  background: #fff;
}
.bottom-right-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.device-btn {
  padding: 9px 13px;
}
.unread-chip {
  padding: 0 5px;
  border-radius: 999px;
  background: #c43e3e;
  color: #fff;
  font-size: 10px;
}
.next-turn-btn {
  border: 1.5px solid rgba(34, 24, 16, 0.28);
  border-radius: 13px;
  background: linear-gradient(135deg, var(--accent) 0%, var(--warm-amber) 140%);
  color: #fff;
  padding: 7px 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1.25;
  box-shadow: 0 3px 0 rgba(34, 24, 16, 0.22);
}
.next-turn-btn strong {
  font-size: 14px;
}
.next-turn-btn span {
  font-size: 10.5px;
  opacity: 0.92;
}
.next-turn-btn.ready {
  box-shadow: 0 0 0 3px rgba(217, 114, 54, 0.4), 0 3px 0 rgba(34, 24, 16, 0.22);
}
</style>
