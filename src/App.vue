<script setup lang="ts">
import { computed } from 'vue'
import { getLocationBackground } from './assets/art'
import AchievementRewardModal from './components/AchievementRewardModal.vue'
import AiSpotErrorModal from './components/AiSpotErrorModal.vue'
import AvgEventModal from './components/AvgEventModal.vue'
import CityMapView from './components/CityMapView.vue'
import ConfessionModal from './components/ConfessionModal.vue'
import DeviceCompanion from './components/DeviceCompanion.vue'
import EndingModal from './components/EndingModal.vue'
import GrowthNotebookModal from './components/GrowthNotebookModal.vue'
import LocationSceneView from './components/LocationSceneView.vue'
import NegotiationModal from './components/NegotiationModal.vue'
import ParentsModal from './components/ParentsModal.vue'
import SaveLoadModal from './components/SaveLoadModal.vue'
import ScoreAppModal from './components/ScoreAppModal.vue'
import ShopModal from './components/ShopModal.vue'
import SubjectSelectModal from './components/SubjectSelectModal.vue'
import TitleScreen from './components/TitleScreen.vue'
import TopHeader from './components/TopHeader.vue'
import { useGameStore } from './store/useGameStore'

const store = useGameStore()

const currentBg = computed(() =>
  getLocationBackground(store.state.currentLocation, store.currentStage, {
    isExamTurn: Boolean(store.currentTurnInfo.examTitle && !store.examCompletedThisTurn),
    isWinterHoliday: store.currentTurnInfo.periodLabel.includes('寒假')
  })
)

const isNotebookDrawer = computed(() => {
  if (store.activeDrawer === 'notebook') return true
  if (store.activeDrawer === 'strategy') {
    store.notebookTab = 'build'
    return true
  }
  if (store.activeDrawer === 'classmates') {
    store.notebookTab = 'social'
    return true
  }
  if (store.activeDrawer === 'bookshelf') {
    store.notebookTab = 'collection'
    return true
  }
  return false
})
</script>

<template>
  <TitleScreen v-if="store.screen === 'title'" />

  <div
    v-else
    class="game-stage"
    :class="{ 'in-event': store.activeBlockingModal === 'event' }"
    :data-stage="store.currentStage"
    :data-perf="store.perfMode"
  >
    <Transition name="scene-fade" mode="out-in">
      <img :key="currentBg" :src="currentBg" alt="" class="stage-bg" />
    </Transition>
    <div class="stage-veil" />

    <!-- 顶部统一资源与功能条 -->
    <TopHeader />

    <!-- 主舞台：城市全图 OR 当前地点实景 -->
    <CityMapView v-if="store.viewMode === 'map'" />
    <LocationSceneView v-else />

    <!-- 右侧滑出式设备抽屉 -->
    <DeviceCompanion />

    <!-- 严格单弹窗优先队列：选科 > 考试 > 成就激励 > 人生观 > 表白仪式 > 剧情 > 结局 -->
    <SubjectSelectModal v-if="store.activeBlockingModal === 'subjectSelect'" />
    <ScoreAppModal v-else-if="store.activeBlockingModal === 'exam'" mode="live" />
    <AchievementRewardModal
      v-else-if="
        store.activeBlockingModal === 'achReward' ||
        store.activeBlockingModal === 'worldviewPick'
      "
    />
    <ConfessionModal v-else-if="store.activeBlockingModal === 'confession'" />
    <AvgEventModal v-else-if="store.activeBlockingModal === 'event'" />
    <EndingModal v-else-if="store.activeBlockingModal === 'ending'" />

    <!-- 剧情结果叙事结算卡（不再吞掉 resultText） -->
    <div
      v-else-if="store.lastEventOutcome"
      class="modal-backdrop outcome-backdrop"
      @click.self="store.dismissEventOutcome()"
    >
      <div class="modal-panel outcome-panel">
        <span class="tape-label modal-tape">剧情回顾</span>
        <div class="outcome-head">
          <span class="outcome-kicker">✦ 本回合发生了什么</span>
          <h2 class="outcome-title">{{ store.lastEventOutcome.title }}</h2>
        </div>
        <div class="divider-dash" />
        <p class="outcome-text">{{ store.lastEventOutcome.resultText }}</p>
        <div v-if="store.lastEventOutcome.tags.length > 0" class="outcome-tags">
          <span
            v-for="tag in store.lastEventOutcome.tags"
            :key="tag"
            class="badge badge-buff"
          >
            {{ tag }}
          </span>
        </div>
        <div class="outcome-foot">
          <span class="outcome-hint">这段回忆会收进你的手账</span>
          <button
            type="button"
            class="btn-scene btn-primary"
            @click="store.dismissEventOutcome()"
          >
            收进回忆继续 →
          </button>
        </div>
      </div>
    </div>

    <!-- 功能抽屉弹窗 -->
    <GrowthNotebookModal v-else-if="isNotebookDrawer" />
    <ShopModal v-else-if="store.activeDrawer === 'shop'" />
    <SaveLoadModal v-else-if="store.activeDrawer === 'saveload'" />
    <ScoreAppModal v-else-if="store.activeDrawer === 'scoreHistory'" mode="history" />
    <AiSpotErrorModal v-else-if="store.activeDrawer === 'aiMinigame'" />
    <NegotiationModal v-else-if="store.activeDrawer === 'negotiate'" />
    <ParentsModal v-else-if="store.activeDrawer === 'parents'" />
  </div>

  <div v-if="store.toastMsg" class="toast-banner">
    {{ store.toastMsg }}
  </div>
</template>

<style scoped>
.scene-fade-enter-active,
.scene-fade-leave-active {
  transition:
    opacity 0.36s ease,
    transform 0.36s ease;
}

.scene-fade-enter-from {
  opacity: 0;
  transform: scale(1.018);
}

.scene-fade-leave-to {
  opacity: 0;
}

/* 剧情演出时隐藏主场景与顶栏，避免场景里的常驻立绘/行动板在 AVG 背景里形成重影 */
.game-stage.in-event :deep(.scene-wrapper),
.game-stage.in-event :deep(.hud-top) {
  visibility: hidden;
}

.outcome-backdrop {
  z-index: 60;
}

.outcome-panel {
  position: relative;
  width: min(580px, 92vw);
  padding: 30px 26px 20px;
  animation: outcome-in 0.26s ease both;
}

@keyframes outcome-in {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.985);
  }
}

.outcome-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0 2px 8px;
}

.outcome-kicker {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.14em;
  color: var(--ink-faint);
}

.outcome-title {
  font-family: var(--font-display);
  font-size: 25px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--ink);
  margin: 0;
}

.outcome-text {
  margin: 12px 2px 0;
  font-size: 14.5px;
  line-height: 1.85;
  color: #4a3624;
  text-indent: 2em;
}

.outcome-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 14px;
  padding: 0 2px;
}

.outcome-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 18px;
  padding-top: 12px;
  border-top: 1px dashed rgba(185, 139, 87, 0.34);
}

.outcome-hint {
  font-size: 11px;
  color: var(--ink-faint);
  letter-spacing: 0.04em;
}
</style>
