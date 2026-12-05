<script setup lang="ts">
import { computed } from 'vue'
import { STAGE_BACKGROUNDS } from './assets/art'
import ActionStage from './components/ActionStage.vue'
import AiSpotErrorModal from './components/AiSpotErrorModal.vue'
import AvgEventModal from './components/AvgEventModal.vue'
import BookshelfModal from './components/BookshelfModal.vue'
import CharacterAvatar from './components/CharacterAvatar.vue'
import ClassmatesModal from './components/ClassmatesModal.vue'
import DeviceCompanion from './components/DeviceCompanion.vue'
import EndingModal from './components/EndingModal.vue'
import GameIcon from './components/GameIcon.vue'
import ParentsModal from './components/ParentsModal.vue'
import SaveLoadModal from './components/SaveLoadModal.vue'
import ScoreAppModal from './components/ScoreAppModal.vue'
import ShopModal from './components/ShopModal.vue'
import StrategyModal from './components/StrategyModal.vue'
import StudentSidebar from './components/StudentSidebar.vue'
import SubjectSelectModal from './components/SubjectSelectModal.vue'
import TitleScreen from './components/TitleScreen.vue'
import TopHeader from './components/TopHeader.vue'
import { useGameStore } from './store/useGameStore'

const store = useGameStore()

const currentBg = computed(() => STAGE_BACKGROUNDS[store.currentStage])
</script>

<template>
  <TitleScreen v-if="store.screen === 'title'" />

  <div v-else class="game-stage" :data-stage="store.currentStage" :data-perf="store.perfMode">
    <img :src="currentBg" alt="" class="stage-bg" />
    <div class="stage-veil" />

    <!-- 顶部悬浮校历与功能坞 -->
    <TopHeader />

    <!-- 中央呼吸舞台：左状态条 + 中央主角展示与气泡 + 右侧留白 -->
    <div class="stage-middle stage-layer">
      <StudentSidebar />

      <div class="center-showcase">
        <!-- 悬浮考场提示卡 -->
        <div v-if="store.currentTurnInfo.examTitle" class="exam-alert glass-card">
          <div class="exam-alert-info">
            <GameIcon name="bolt" :size="15" style="color: #d48221" />
            <span>本回合考核：<strong>{{ store.currentTurnInfo.examTitle }}</strong></span>
          </div>
          <button
            type="button"
            class="btn btn-primary"
            style="padding: 5px 12px; font-size: 12px"
            @click="store.state.pendingExamTurn = store.state.turn"
          >
            进入考场
          </button>
        </div>

        <!-- 主角动态展示 -->
        <div class="hero-stage-card">
          <!-- 上升飘字提示 -->
          <div class="popups-layer">
            <span
              v-for="pop in store.floatingPopups"
              :key="pop.id"
              :class="['popup-pill', `pop-${pop.tone}`]"
            >
              {{ pop.text }}
            </span>
          </div>

          <div class="hero-avatar-float">
            <CharacterAvatar
              :character-id="store.state.gender === 'boy' ? 'player_boy' : 'player_girl'"
              :gender="store.state.gender"
              :stage="store.currentStage"
              :mood="store.protagonistMood"
              variant="standing"
              :size="260"
              show-mood-badge
            />
          </div>

          <div class="speech-bubble glass-card">
            <div class="speech-tail" />
            <span>{{ store.protagonistBubble }}</span>
          </div>
        </div>
      </div>

      <div class="right-spacer" />
    </div>

    <!-- 底部悬浮学业行动坞 -->
    <ActionStage />

    <!-- 右侧滑出式设备抽屉 -->
    <DeviceCompanion />

    <!-- 强制阻塞弹窗（严格单弹窗优先队列） -->
    <SubjectSelectModal v-if="store.activeBlockingModal === 'subjectSelect'" />
    <ScoreAppModal
      v-else-if="store.activeBlockingModal === 'exam'"
      mode="live"
    />
    <AvgEventModal v-else-if="store.activeBlockingModal === 'event'" />
    <EndingModal v-else-if="store.activeBlockingModal === 'ending'" />

    <!-- 功能抽屉弹窗 -->
    <StrategyModal v-else-if="store.activeDrawer === 'strategy'" />
    <ClassmatesModal v-else-if="store.activeDrawer === 'classmates'" />
    <ShopModal v-else-if="store.activeDrawer === 'shop'" />
    <SaveLoadModal v-else-if="store.activeDrawer === 'saveload'" />
    <ScoreAppModal
      v-else-if="store.activeDrawer === 'scoreHistory'"
      mode="history"
    />
    <AiSpotErrorModal v-else-if="store.activeDrawer === 'aiMinigame'" />
    <BookshelfModal v-else-if="store.activeDrawer === 'bookshelf'" />
    <ParentsModal v-else-if="store.activeDrawer === 'parents'" />
  </div>

  <div v-if="store.toastMsg" class="toast-banner">
    {{ store.toastMsg }}
  </div>
</template>

<style scoped>
.center-showcase {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 220px;
}
.exam-alert {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 7px 14px;
  border-color: rgba(224, 130, 56, 0.45);
  background: rgba(255, 249, 236, 0.94);
}
.exam-alert-info {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}
.hero-stage-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.hero-avatar-float {
  display: flex;
  justify-content: center;
}
.hero-avatar-float :deep(.sprite-standing) {
  height: clamp(200px, 31vh, 290px) !important;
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
  z-index: 10;
}
.popup-pill {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 800;
  white-space: nowrap;
  box-shadow: 0 6px 16px rgba(45, 36, 26, 0.16);
  animation: popupRise 1.75s ease-out forwards;
}
.pop-positive {
  background: #e6f7ed;
  color: #166534;
}
.pop-negative {
  background: #fdecec;
  color: #b43232;
}
.pop-neutral {
  background: #fffdf8;
  color: #3f362e;
}
.speech-bubble {
  position: relative;
  max-width: 420px;
  padding: 10px 16px;
  border-radius: 16px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink);
  text-align: center;
}
.speech-tail {
  position: absolute;
  top: -6px;
  left: 50%;
  transform: translateX(-50%) rotate(45deg);
  width: 12px;
  height: 12px;
  background: var(--paper-glass);
  border-left: 1px solid var(--border-warm);
  border-top: 1px solid var(--border-warm);
}
@media (max-width: 1080px) {
  .right-spacer {
    display: none;
  }
}
</style>
