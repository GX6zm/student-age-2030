<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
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
import UiIcon from './UiIcon.vue'
import { actionIcon, locationIcon, subjectIcon } from '../ui/iconAssets'

const store = useGameStore()

const showSubjectPicker = ref(false)
const activeNpcMenuId = ref<string | null>(null)
const showGiftSubmenu = ref(false)

/**
 * 立绘尺寸不再写死：窄屏 / 矮屏时按视口收缩，
 * 避免立绘越出舞台后压在右侧行动按钮和底部 HUD 上。
 */
const HERO_BASE = 272
const NPC_BASE = 248
const GUEST_BASE = 252

const viewport = ref({ w: 1440, h: 900 })

function readViewport() {
  if (typeof window === 'undefined') return
  viewport.value = { w: window.innerWidth, h: window.innerHeight }
}

const spriteScale = computed(() => {
  const { w, h } = viewport.value
  // 宽屏时右侧行动面板常驻 286px；窄屏（<=1020px）时面板下移，宽度不再占用
  const stacked = w <= 1020
  const usableW = stacked ? w - 64 : w - 286 - 80
  const usableH = h - (stacked ? 300 : 250)
  const byWidth = usableW / 880
  const byHeight = usableH / 450
  return Math.min(1, Math.max(0.52, Math.min(byWidth, byHeight)))
})

const heroSize = computed(() => Math.round(HERO_BASE * spriteScale.value))
const npcSize = computed(() => Math.round(NPC_BASE * spriteScale.value))
const guestSize = computed(() => Math.round(GUEST_BASE * spriteScale.value))

onMounted(() => {
  readViewport()
  window.addEventListener('resize', readViewport)
})

onUnmounted(() => {
  window.removeEventListener('resize', readViewport)
})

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

/* 场景热点：把行动图标浮在场景里，作为右侧行动板的快捷入口（参考原作白鸭行动图标） */
const HOTSPOT_SLOTS = [
  { left: '10%', top: '46%' },
  { left: '21%', top: '58%' },
  { left: '62%', top: '43%' },
  { left: '72%', top: '58%' }
]
const hotspotActions = computed(() =>
  locationActions.value.slice(0, HOTSPOT_SLOTS.length).map((act, idx) => ({
    act,
    pos: HOTSPOT_SLOTS[idx],
    delay: `${idx * 0.45}s`
  }))
)

const giftItems = computed(() => SHOP_ITEMS.filter((i) => i.category === 'gift'))

const deviceShortName = computed(() => {
  if (store.currentStage === 'elementary') return '手表'
  if (store.currentStage === 'middle') return '手机'
  return '平板'
})

/* 底部角色卡数值 */
const playerName = computed(() => store.state.playerName || '少年')
const stageLabel = computed(() => store.currentTurnInfo.gradeLabel)
const statBars = computed(() => [
  { key: '智', value: store.logicLv, color: 'linear-gradient(90deg,#4a7fb4,#7cb6e6)' },
  { key: '情', value: store.eqLv, color: 'linear-gradient(90deg,#d98a4e,#f0bb7d)' },
  { key: '体', value: store.healthLv, color: 'linear-gradient(90deg,#4e9464,#84c294)' }
])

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
  if (!cm || !cm.canRomance || cm.isPlaceholder || !cs) return false
  if (store.currentStage === 'elementary') return false
  if (getRomancePartnerId(store.state)) return false
  return cs.affinity >= 150 || (cs.vindicateStoryBonus ?? 0) > 0
}
</script>

<template>
  <div class="scene-wrapper stage-layer">
    <div class="scene-middle">
      <!-- 左上任务 / 提醒小卡（参考图左侧羊皮纸提示卡） -->
      <div class="quest-column">
        <div v-if="store.currentTurnInfo.examTitle" class="quest-card">
          <div class="quest-head">
            <GameIcon name="bolt" :size="14" style="color: #b87333" />
            <strong>{{ store.examCompletedThisTurn ? '本回合考核已完成' : '本回合考核' }}</strong>
          </div>
          <div class="quest-body">{{ store.currentTurnInfo.examTitle }}</div>
          <div class="quest-foot">
            <button
              v-if="!store.examCompletedThisTurn"
              type="button"
              class="btn btn-primary btn-xs"
              @click="store.enterExam()"
            >
              进入考场
            </button>
            <button
              v-else
              type="button"
              class="btn btn-soft btn-xs"
              @click="store.activeDrawer = 'scoreHistory'"
            >
              查看战绩
            </button>
          </div>
        </div>

        <div v-if="store.state.pendingStudyQuiz" class="quest-card quiz">
          <div class="quest-head">
            <GameIcon name="sparkle" :size="14" style="color: #b87333" />
            <strong>课堂突发提问</strong>
          </div>
          <div class="quest-body">老师点你起来回答，趁热答完还能吃透知识点。</div>
          <div class="quest-foot">
            <button
              type="button"
              class="btn btn-primary btn-xs"
              @click="store.openNotebook('academics')"
            >
              前往解答
            </button>
            <button type="button" class="btn btn-soft btn-xs" @click="store.answerStudyQuiz(null)">
              跳过
            </button>
          </div>
        </div>
      </div>

      <!-- 场景热点：浮在场景里的行动图标 -->
      <div class="scene-hotspots" aria-label="场景热点">
        <button
          v-for="h in hotspotActions"
          :key="h.act.id"
          type="button"
          class="scene-hotspot"
          :class="{ active: h.act.id === 'study_focus' && showSubjectPicker }"
          :style="{ left: h.pos.left, top: h.pos.top, animationDelay: h.delay }"
          :title="h.act.desc"
          @click="handleActionClick(h.act)"
        >
          <span class="hotspot-icon">
            <UiIcon :name="actionIcon(h.act.id, h.act.category)" :size="24" />
          </span>
          <span class="hotspot-label">{{ h.act.name }}</span>
        </button>
      </div>

      <!-- 人物舞台：主角居中，同学与家人并排 -->
      <div class="characters-stage">
        <div class="sprites-row">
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

            <div class="idle-float sprite-shadow">
              <CharacterAvatar
                :character-id="store.state.gender === 'boy' ? 'player_boy' : 'player_girl'"
                :gender="store.state.gender"
                :stage="store.currentStage"
                :mood="store.protagonistMood"
                variant="standing"
                :size="heroSize"
                show-mood-badge
              />
            </div>

            <div class="speech-bubble">
              <span class="speech-tail" />
              {{ store.protagonistBubble }}
            </div>
          </div>

          <div v-for="cm in presentClassmates" :key="cm.id" class="npc-col">
            <button
              type="button"
              class="npc-sprite-btn"
              :title="`点击与 ${cm.name} 互动`"
              @click="openNpcMenu(cm.id)"
            >
              <span class="sprite-shadow">
                <CharacterAvatar
                  :character-id="cm.id"
                  :stage="store.currentStage"
                  variant="standing"
                  :size="npcSize"
                />
              </span>
              <span class="npc-nameplate">
                {{ cm.name }}
                <small>
                  {{ getRelationTier(store.state.classmates[cm.id].affinity, store.state.classmates[cm.id].relationMode).label }}
                  · {{ Math.round(store.state.classmates[cm.id].affinity) }}
                </small>
                <span v-if="store.getRouteEventFor(cm.id)" class="npc-dot">!</span>
              </span>
            </button>

            <!-- 点击立绘弹出的竖排互动菜单 -->
            <div v-if="activeNpcMenuId === cm.id" class="npc-menu">
              <div class="npc-menu-head">
                <strong>{{ cm.name }}</strong>
                <span class="npc-menu-hint">
                  下回 {{ getSocialEnthusiasmCost(store.state.classmates[cm.id].socialCountThisTurn ?? 0) }} 热情
                </span>
              </div>
              <button type="button" class="menu-act-btn" @click="runNpcAction('study_together', cm.id)">
                一起自习 · {{ SUBJECT_META[cm.specialtySubjects[0]].name }}
              </button>
              <button type="button" class="menu-act-btn" @click="runNpcAction('hangout_tea', cm.id)">
                课后约茶 · ¥20
              </button>
              <button
                v-if="store.currentStage !== 'elementary'"
                type="button"
                class="menu-act-btn"
                @click="runNpcAction('exchange_notes', cm.id)"
              >
                互讲错题 · 弱科补强
              </button>
              <button type="button" class="menu-act-btn" @click="showGiftSubmenu = !showGiftSubmenu">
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
                ★ 第 {{ store.getRouteEventFor(cm.id)!.routeChapter }} 幕个人剧情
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
              <span class="sprite-shadow">
                <CharacterAvatar
                  :character-id="sceneStageGuest.id"
                  :stage="store.currentStage"
                  variant="standing"
                  :size="guestSize"
                />
              </span>
              <span class="npc-nameplate">
                {{ sceneStageGuest.name }}
                <small>{{ sceneStageGuest.tag }}</small>
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- 右侧行动板 -->
      <aside class="action-panel">
        <div class="rail-head">
          <span class="loc-dot" :style="{ backgroundColor: currentLoc.accent }" />
          <div class="rail-head-text">
            <div class="rail-title">{{ currentLoc.shortName }} · 可做的事</div>
            <div class="rail-sub">{{ currentLoc.name }}</div>
          </div>
          <button
            type="button"
            class="icon-square rail-close"
            title="收起"
            @click="store.viewMode = 'map'"
          >
            🗺
          </button>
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
              <div class="rail-act-name">
                <UiIcon :name="actionIcon(act.id, act.category)" :size="20" chip />
                <strong>{{ act.name }}</strong>
              </div>
              <span class="cost-tag">{{ getActionCostLabel(act) }}</span>
            </div>
            <div class="rail-act-sub">{{ act.effectHint }}</div>
          </button>
        </div>

        <div v-if="showSubjectPicker" class="subject-picker">
          <div class="sp-head">
            <span class="sp-title">点选学习学科 <i>效率 {{ store.studyEfficiency }}%</i></span>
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
                <span class="sp-name">
                  <UiIcon :name="subjectIcon(sid)" :size="16" />
                  <span>
                    {{ SUBJECT_META[sid].name }}
                    <span v-if="(store.state.turnHotSubjects ?? []).includes(sid)" class="hot-star">★</span>
                  </span>
                </span>
                <strong>
                  {{ estimateSubjectScore(store.state, sid) }}/{{ getFullScoreForStage(sid, store.currentStage) }}
                </strong>
              </div>
              <div class="progress-track" style="height: 4px; margin-top: 3px">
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

    <!-- 底部 HUD：角色卡 / 地点切换 / 设备与回合 -->
    <footer class="scene-bottom">
      <div class="player-card">
        <div class="pc-avatar">
          <CharacterAvatar
            :character-id="store.state.gender === 'boy' ? 'player_boy' : 'player_girl'"
            :gender="store.state.gender"
            :stage="store.currentStage"
            variant="portrait"
            :size="46"
            rounded="circle"
          />
        </div>
        <div class="pc-body">
          <div class="pc-line">
            <strong class="pc-name">{{ playerName }}</strong>
            <span class="pc-stage">{{ stageLabel }}</span>
            <span class="pc-rank">{{ store.studyRank.label }}</span>
          </div>
          <div class="pc-bars">
            <span v-for="bar in statBars" :key="bar.key" class="pc-bar">
              <i>{{ bar.key }}</i>
              <span class="pc-track">
                <span
                  class="pc-fill"
                  :style="{ width: `${Math.min(100, bar.value * 6)}%`, background: bar.color }"
                />
              </span>
              <b>{{ bar.value }}</b>
            </span>
          </div>
        </div>
      </div>

      <div class="loc-strip">
        <button type="button" class="btn-scene map-entry-btn" @click="store.viewMode = 'map'">
          <GameIcon name="home" :size="13" />
          小城地图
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
            <UiIcon :name="locationIcon(loc.id)" :size="15" />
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
          class="btn-scene device-btn"
          @click="store.deviceDrawerOpen = !store.deviceDrawerOpen"
        >
          <GameIcon name="device" :size="14" />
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
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  max-width: 1440px;
  width: 100%;
  margin: 0 auto;
}

.scene-middle {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 286px;
  gap: 16px;
  align-items: stretch;
}

@media (max-width: 1020px) {
  .scene-hotspots {
    display: none;
  }

  .scene-middle {
    grid-template-columns: 1fr;
  }
  .quest-column {
    position: static;
    flex-direction: row;
  }
}

/* ================= 任务提示卡 ================= */
.quest-column {
  position: absolute;
  top: 4px;
  left: 0;
  z-index: 8;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 232px;
}

.quest-card {
  padding: 9px 11px 8px;
  border-radius: 11px;
  border: 1.5px solid var(--wood);
  background-color: rgba(253, 247, 234, 0.97);
  background-image: url('../assets/ui/paper-grain.png');
  background-size: 360px;
  box-shadow: 0 3px 0 rgba(120, 86, 50, 0.16), 0 12px 24px rgba(40, 28, 16, 0.22);
  animation: fadeUp 0.28s ease-out both;
}

.quest-head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #5a3f22;
}

.quest-body {
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--ink-soft);
  line-height: 1.45;
}

.quest-foot {
  display: flex;
  gap: 6px;
  margin-top: 8px;
}

.btn-xs {
  padding: 3px 10px;
  font-size: 11.5px;
}

/* ================= 场景热点（浮在场景里的行动图标） ================= */
.scene-hotspots {
  position: absolute;
  inset: 0;
  z-index: 7;
  pointer-events: none;
}

.scene-hotspot {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  pointer-events: auto;
  animation: hotspotFloat 4.8s ease-in-out infinite;
}

.hotspot-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 1.5px solid var(--wood);
  background: linear-gradient(180deg, rgba(255, 253, 246, 0.97), rgba(246, 234, 208, 0.95));
  box-shadow:
    0 3px 0 rgba(120, 86, 50, 0.2),
    0 10px 22px rgba(40, 28, 16, 0.28),
    inset 0 0 0 3px rgba(255, 255, 255, 0.45);
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    border-color 0.18s ease;
}

.scene-hotspot:hover .hotspot-icon,
.scene-hotspot:focus-visible .hotspot-icon {
  transform: translateY(-3px) scale(1.06);
  border-color: var(--tan-deep);
  box-shadow:
    0 5px 0 rgba(120, 86, 50, 0.18),
    0 14px 26px rgba(40, 28, 16, 0.32),
    inset 0 0 0 3px rgba(255, 255, 255, 0.55);
  outline: none;
}

.scene-hotspot.active .hotspot-icon {
  border-color: #b87333;
  background: linear-gradient(180deg, #fff9e8, #f7e5bd);
  box-shadow:
    0 3px 0 rgba(120, 86, 50, 0.2),
    0 0 0 4px rgba(184, 115, 51, 0.16),
    0 10px 22px rgba(40, 28, 16, 0.28);
}

.hotspot-label {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid rgba(185, 139, 87, 0.58);
  background: rgba(255, 252, 243, 0.95);
  color: #5a3f22;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.02em;
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(40, 28, 16, 0.18);
}

@keyframes hotspotFloat {
  0%,
  100% {
    transform: translate(-50%, -50%);
  }
  50% {
    transform: translate(-50%, calc(-50% - 4px));
  }
}

@media (prefers-reduced-motion: reduce) {
  .scene-hotspot {
    animation: none;
  }
}

/* ================= 人物舞台 ================= */
.characters-stage {
  position: relative;
  min-height: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-top: 6px;
  /* 舞台整体不吃鼠标事件：立绘即使溢出，也绝不挡住按钮的点击 */
  pointer-events: none;
}

/* 只有真正需要交互的元素重新接管点击 */
.npc-col,
.npc-sprite-btn,
.npc-menu {
  pointer-events: auto;
}

.sprites-row {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: clamp(10px, 2.4vw, 34px);
  flex-wrap: wrap;
  width: 100%;
}

.protagonist-col {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

/* 立于地面的柔和投影 */
.sprite-shadow {
  position: relative;
  display: block;
}

.sprite-shadow::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 2px;
  transform: translateX(-50%);
  width: 74%;
  height: 16px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(40, 26, 14, 0.32), rgba(40, 26, 14, 0));
  pointer-events: none;
}

.popups-layer {
  position: absolute;
  top: -30px;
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
  border: 1.5px solid var(--wood);
  box-shadow: 0 4px 12px rgba(34, 26, 19, 0.24);
  animation: popupRise 1.8s ease-out forwards;
}

.pop-positive {
  background: #e8f5ea;
  color: #2c6742;
}

.pop-negative {
  background: #fdecea;
  color: #a52f29;
}

.pop-neutral {
  background: #fdf8ec;
  color: #463222;
}

/* 顶部小气泡 */
.speech-bubble {
  position: relative;
  max-width: 306px;
  padding: 7px 14px;
  border-radius: 13px;
  border: 1.5px solid rgba(185, 139, 87, 0.8);
  background: rgba(255, 253, 246, 0.94);
  box-shadow: 0 3px 0 rgba(120, 86, 50, 0.12), 0 10px 20px rgba(40, 28, 16, 0.18);
  font-size: 12.5px;
  font-weight: 600;
  text-align: center;
  color: var(--ink);
}

.speech-tail {
  position: absolute;
  top: -6px;
  left: 50%;
  width: 9px;
  height: 9px;
  transform: translateX(-50%) rotate(45deg);
  background: #fffdf6;
  border-left: 1.5px solid rgba(185, 139, 87, 0.8);
  border-top: 1.5px solid rgba(185, 139, 87, 0.8);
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
  gap: 7px;
  transition: transform 0.16s ease;
}

.npc-sprite-btn:hover {
  transform: translateY(-5px);
}

.npc-nameplate {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 13px;
  border-radius: 999px;
  border: 1.5px solid rgba(185, 139, 87, 0.85);
  background-color: rgba(253, 247, 234, 0.96);
  background-image: url('../assets/ui/paper-grain.png');
  background-size: 300px;
  box-shadow: 0 2px 0 rgba(120, 86, 50, 0.14), 0 8px 18px rgba(40, 28, 16, 0.18);
  font-size: 12.5px;
  font-weight: 800;
  color: #4b331b;
}

.npc-nameplate small {
  font-weight: 700;
  color: var(--ink-soft);
}

.npc-dot {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #d45b7a;
  color: #fff;
  font-size: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* 互动菜单 */
.npc-menu {
  position: absolute;
  bottom: 44px;
  right: -10px;
  width: 224px;
  padding: 9px;
  z-index: 25;
  display: flex;
  flex-direction: column;
  gap: 4px;
  border-radius: 12px;
  border: 1.5px solid var(--wood);
  background: linear-gradient(180deg, #fffdf6, #f8ecd4);
  box-shadow: 0 4px 0 rgba(120, 86, 50, 0.16), 0 18px 34px rgba(40, 28, 16, 0.3);
  animation: fadeUp 0.18s ease-out both;
}

.npc-menu-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 6px;
  padding-bottom: 5px;
  margin-bottom: 2px;
  border-bottom: 1px dashed var(--border-warm);
}

.npc-menu-hint {
  font-size: 10.5px;
  color: var(--ink-faint);
}

.menu-act-btn {
  text-align: left;
  padding: 6px 9px;
  border-radius: 8px;
  border: 1px solid var(--border-warm);
  background: rgba(255, 253, 246, 0.9);
  font-size: 12px;
  font-weight: 700;
  color: var(--ink);
}

.menu-act-btn:hover {
  border-color: var(--tan-deep);
  background: #fff;
  transform: translateX(1px);
}

.menu-act-btn.primary {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

.menu-act-btn.romance {
  background: #fde9ee;
  border-color: #e79ab0;
  color: #b23a5b;
}

.gift-sub {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 4px;
  border-radius: 8px;
  border: 1px solid var(--border-warm);
  background: #fff;
}

.gift-mini-btn {
  border: none;
  background: var(--paper-soft);
  padding: 4px 6px;
  border-radius: 5px;
  font-size: 11px;
  text-align: left;
  color: var(--ink);
}

/* ================= 行动板 ================= */
.action-panel {
  display: flex;
  flex-direction: column;
  gap: 7px;
  align-self: center;
  /* 立绘溢出时也不许压住行动按钮 */
  position: relative;
  z-index: 30;
  max-height: min(66vh, 560px);
  margin: 2px 0 6px;
  width: 100%;
  padding: 11px;
  overflow-y: auto;
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--wood);
  background:
    url('../assets/ui/paper-grain.png') 0 0 / 380px repeat,
    repeating-linear-gradient(0deg, rgba(150, 112, 66, 0.03) 0 1px, transparent 1px 4px),
    linear-gradient(180deg, rgba(255, 253, 246, 0.94), rgba(248, 235, 210, 0.94));
  background-blend-mode: multiply, normal, normal;
  box-shadow: 0 4px 0 rgba(120, 86, 50, 0.16), 0 20px 40px rgba(40, 28, 16, 0.26);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
}

.rail-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1.5px dashed var(--border-warm);
}

.loc-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.6);
}

.rail-head-text {
  flex: 1;
  min-width: 0;
}

.rail-title {
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #53391d;
}

.rail-sub {
  font-size: 10.5px;
  color: var(--ink-faint);
}

.rail-close {
  font-size: 12px;
}

.rail-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.rail-act-btn {
  text-align: left;
  padding: 7px 10px;
  border-radius: 10px;
  border: 1px solid rgba(185, 139, 87, 0.55);
  background: linear-gradient(180deg, rgba(255, 253, 247, 0.94), rgba(247, 236, 214, 0.94));
  color: var(--ink);
  transition: transform 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
}

.rail-act-btn:hover,
.rail-act-btn.active {
  border-color: var(--tan-deep);
  background: #fffdf7;
  transform: translateX(-3px);
  box-shadow: 0 3px 10px rgba(60, 40, 20, 0.14);
}

.rail-act-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
}

.rail-act-name {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 7px;
}

.rail-act-name strong {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.sp-name {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  gap: 5px;
}

.cost-tag {
  font-size: 10px;
  font-weight: 800;
  color: #7a5225;
  background: rgba(242, 215, 159, 0.85);
  border: 1px solid rgba(217, 178, 105, 0.7);
  padding: 0 6px;
  border-radius: 999px;
  white-space: nowrap;
}

.rail-act-sub {
  font-size: 10.5px;
  color: var(--ink-soft);
  margin-top: 2px;
  line-height: 1.4;
}

.subject-picker {
  margin-top: 4px;
  padding: 9px;
  border-radius: 11px;
  border: 1.5px solid var(--tan-deep);
  background: #fffdf7;
  box-shadow: 0 3px 0 rgba(120, 86, 50, 0.12);
}

.sp-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.sp-title {
  font-size: 11.5px;
  font-weight: 800;
  color: #5a3f22;
}

.sp-title i {
  font-style: normal;
  font-weight: 700;
  color: var(--ink-faint);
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
  font-size: 11px;
  color: var(--ink);
}

.sp-btn.selected {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.sp-btn.hot {
  border-color: #d9a232;
}

.sp-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 4px;
}

.hot-star {
  color: #d97706;
}

/* ================= 底部 HUD ================= */
.scene-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  /* HUD 永远在舞台之上：立绘溢出也只出现在人物身后 */
  position: relative;
  z-index: 40;
}

/* 左下角色卡（参考图里的头像+三维条） */
.player-card {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 6px 13px 6px 6px;
  border-radius: 999px 16px 16px 999px;
  border: 1.5px solid rgba(185, 139, 87, 0.85);
  background:
    url('../assets/ui/paper-grain.png') 0 0 / 340px repeat,
    linear-gradient(180deg, rgba(255, 253, 246, 0.95), rgba(247, 233, 206, 0.95));
  background-blend-mode: multiply, normal;
  box-shadow: 0 3px 0 rgba(120, 86, 50, 0.14), 0 12px 24px rgba(40, 28, 16, 0.22);
  backdrop-filter: blur(4px);
}

.pc-avatar {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid rgba(255, 253, 246, 0.9);
  box-shadow: 0 2px 8px rgba(40, 28, 16, 0.24);
  flex-shrink: 0;
}

.pc-body {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 132px;
}

.pc-line {
  display: flex;
  align-items: baseline;
  gap: 5px;
}

.pc-name {
  font-family: var(--font-display);
  font-size: 13.5px;
  color: #4b331b;
}

.pc-stage {
  font-size: 10px;
  color: var(--ink-faint);
}

.pc-rank {
  margin-left: auto;
  font-size: 10px;
  font-weight: 800;
  color: #2c6242;
  background: rgba(232, 244, 234, 0.9);
  border: 1px solid rgba(78, 140, 99, 0.35);
  border-radius: 999px;
  padding: 0 6px;
}

.pc-bars {
  display: flex;
  gap: 8px;
}

.pc-bar {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.pc-bar i {
  font-style: normal;
  font-size: 10px;
  font-weight: 800;
  color: var(--ink-soft);
}

.pc-bar b {
  font-size: 10px;
  font-weight: 800;
  color: #4b331b;
  min-width: 9px;
  text-align: right;
}

.pc-track {
  width: 42px;
  height: 6px;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(120, 92, 60, 0.42), rgba(120, 92, 60, 0.26));
  overflow: hidden;
  box-shadow:
    inset 0 1px 2px rgba(90, 62, 32, 0.32),
    0 1px 0 rgba(255, 255, 255, 0.55);
}

.pc-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5);
}

/* 地点条 */
.loc-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.map-entry-btn {
  padding: 5px 12px;
  font-size: 12px;
}

.loc-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  background: rgba(40, 28, 16, 0.34);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.loc-pill {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 11px;
  border-radius: 999px;
  border: 1px solid transparent;
  background: transparent;
  color: rgba(255, 250, 238, 0.9);
  font-size: 11.5px;
  font-weight: 700;
  transition: background 0.14s ease, color 0.14s ease;
}

.loc-pill:hover {
  background: rgba(255, 255, 255, 0.16);
}

.loc-pill.active {
  background: linear-gradient(180deg, #fbe7bd, #f0cf95);
  color: #5a3f1c;
  box-shadow: 0 2px 8px rgba(20, 12, 6, 0.3);
}

.loc-pill.locked {
  opacity: 0.42;
}

.mate-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #e2788f;
}

.loc-pill.active .mate-dot {
  background: #b8405b;
}

.bottom-right-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.device-btn {
  padding: 8px 13px;
}

.unread-chip {
  padding: 0 5px;
  border-radius: 999px;
  background: #c0433c;
  color: #fff;
  font-size: 10px;
  font-weight: 800;
}

.next-turn-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1.25;
  padding: 7px 20px 8px;
  border-radius: 14px;
  border: 1.5px solid rgba(255, 236, 190, 0.5);
  background: linear-gradient(180deg, #f2c877 0%, #d99a4a 100%);
  color: #4c3212;
  box-shadow: 0 3px 0 rgba(120, 76, 28, 0.4), 0 12px 26px rgba(30, 20, 10, 0.35);
  transition: transform 0.14s ease, box-shadow 0.14s ease;
}

.next-turn-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 0 rgba(120, 76, 28, 0.42), 0 16px 30px rgba(30, 20, 10, 0.4);
}

.next-turn-btn strong {
  font-family: var(--font-display);
  font-size: 14.5px;
  letter-spacing: 0.04em;
}

.next-turn-btn span {
  font-size: 10px;
  opacity: 0.8;
}

.next-turn-btn.ready {
  box-shadow: 0 0 0 3px rgba(217, 129, 60, 0.55), 0 3px 0 rgba(120, 76, 28, 0.4);
}

@media (max-width: 1020px) {
  .quest-column {
    width: 100%;
  }
  .action-panel {
    max-height: none;
  }
  .player-card {
    order: 3;
  }
}

/* ================= 小屏守则 ================= */
/* 立绘尺寸由脚本按视口缩放（heroSize / npcSize / guestSize），
   这里只负责压紧留白与兜底裁切，保证任何尺寸下按钮都不会被人物盖住。 */
@media (max-height: 820px) {
  .sprites-row {
    gap: clamp(8px, 1.6vw, 22px);
  }
  .speech-bubble {
    max-width: 268px;
    padding: 6px 12px;
    font-size: 12px;
  }
  .scene-wrapper {
    gap: 4px;
  }
}

@media (max-width: 1020px) {
  .characters-stage {
    align-items: flex-end;
    justify-content: center;
  }
}

@media (max-width: 760px) {
  .characters-stage {
    /* 极窄屏兜底：宁可裁掉一点衣角，也不许盖住 HUD 与行动按钮 */
    overflow: hidden;
  }
  .speech-bubble {
    max-width: 208px;
    font-size: 11.5px;
  }
  .scene-bottom {
    gap: 6px;
    justify-content: center;
  }
}
</style>
