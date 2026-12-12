<script setup lang="ts">
import { ref } from 'vue'
import { TOTAL_TURNS } from '../data/phases'
import { useGameStore } from '../store/useGameStore'
import GameIcon from './GameIcon.vue'
import UiIcon from './UiIcon.vue'

const store = useGameStore()
const menuOpen = ref(false)

const energyPct = () =>
  Math.min(100, (store.state.vitals.energy / Math.max(1, store.maxEnergy)) * 100)
</script>

<template>
  <header class="hud-top stage-layer">
    <!-- 左：年份 · 学段 · 回合（参考图左上角日历胶囊） -->
    <div class="hud-group">
      <div class="hud-chip" title="学年 / 学段 / 学期 / 回合进度">
        <GameIcon name="calendar" :size="13" />
        <span class="hud-strong">{{ store.currentTurnInfo.year }}</span>
        <span class="hud-sep">/</span>
        <span>{{ store.currentTurnInfo.gradeLabel }}</span>
        <span class="hud-sep">·</span>
        <span class="hud-soft">{{ store.currentTurnInfo.periodLabel }}</span>
        <span class="hud-turn">R{{ store.state.turn }}/{{ TOTAL_TURNS }}</span>
      </div>

      <div class="hud-chip plain energy-chip" :title="`体魄 Lv.${store.healthLv} · 回复上限 ${store.maxEnergy}，下回合预计恢复 +${store.turnEnergyRecovery}`">
        <GameIcon name="bolt" :size="12" style="color: #3d7ab5" />
        <span class="e-label">精力</span>
        <span class="e-track"><span class="e-fill" :style="{ width: `${energyPct()}%` }" /></span>
        <b>{{ Math.round(store.state.vitals.energy) }}/{{ store.maxEnergy }}</b>
      </div>

      <div class="hud-chip plain countdown-chip">{{ store.countdownText }}</div>
    </div>

    <!-- 中：核心资源 & 三维（参考图右上资源数字） -->
    <div class="hud-group hud-center">
      <button
        type="button"
        class="res-chip"
        title="主动学习递增消耗；休息 / 每回合 / 成就激励补充"
        @click="store.openNotebook('profile')"
      >
        <span class="res-k">动力</span>
        <b>{{ Math.round(store.state.motivation) }}</b>
      </button>
      <button
        type="button"
        class="res-chip"
        title="同城同学互动递增消耗热情；价值观与社交容量影响每回合恢复"
        @click="store.openNotebook('social')"
      >
        <span class="res-k">热情</span>
        <b>{{ Math.round(store.state.enthusiasm) }}</b>
      </button>
      <button
        type="button"
        class="res-chip"
        :class="{ warn: store.state.vitals.mood <= 28 }"
        :title="`每 10 点心情提供 +1% 三维获取率；本回合学业压力将扣 ${store.nextStudyPressure} 心情`"
        @click="store.openNotebook('profile')"
      >
        <span class="res-k">心情</span>
        <b>{{ Math.round(store.state.vitals.mood) }}</b>
      </button>
      <button
        type="button"
        class="res-chip"
        title="家庭议事交涉与正式表白消耗信任"
        @click="store.activeDrawer = 'parents'"
      >
        <span class="res-k">信任</span>
        <b>{{ Math.round(store.state.trust) }}</b>
      </button>

      <span class="hud-divider" />

      <button type="button" class="attr-mark" title="智力决定方法论 / 策略点" @click="store.openNotebook('profile')">
        智 <b>{{ store.logicLv }}</b>
      </button>
      <button type="button" class="attr-mark" title="情商决定价值观 / 社交容量" @click="store.openNotebook('profile')">
        情 <b>{{ store.eqLv }}</b>
      </button>
      <button type="button" class="attr-mark" title="体魄决定精力恢复上限" @click="store.openNotebook('profile')">
        体 <b>{{ store.healthLv }}</b>
      </button>
      <button
        type="button"
        class="attr-mark rank-mark"
        title="点击查看学业平时分曲线与查分档案"
        @click="store.openNotebook('academics')"
      >
        {{ store.studyRank.label }}
      </button>
    </div>

    <!-- 右：零花钱 + 主控坞 -->
    <nav class="hud-group hud-right">
      <button
        type="button"
        class="hud-chip money-chip"
        title="点击逛校园小店 & 书城"
        @click="store.activeDrawer = 'shop'"
      >
        <UiIcon name="money" :size="18" />
        <b class="hud-strong">¥{{ store.state.money }}</b>
      </button>

      <button type="button" class="btn-scene dock-book" @click="store.openNotebook('profile')">
        <UiIcon name="notebook" :size="17" />
        <span>手账</span>
        <span v-if="store.notebookAlertCount > 0" class="unread-badge">{{ store.notebookAlertCount }}</span>
      </button>

      <button type="button" class="icon-square" title="查分" @click="store.activeDrawer = 'scoreHistory'">
        <UiIcon name="exam" :size="17" />
      </button>

      <button type="button" class="icon-square" title="小店" @click="store.activeDrawer = 'shop'">
        <UiIcon name="street" :size="17" />
      </button>

      <button
        type="button"
        class="icon-square"
        :title="store.isMuted ? '取消静音' : '静音'"
        @click="store.toggleSoundMute"
      >
        <span class="sound-glyph">{{ store.isMuted ? '🔇' : '🔊' }}</span>
      </button>

      <div class="more-wrap">
        <button
          type="button"
          class="btn-scene"
          :class="{ 'is-active': menuOpen }"
          @click="menuOpen = !menuOpen"
        >
          <span>菜单</span>
          <GameIcon name="chevronDown" :size="12" />
        </button>

        <div v-if="menuOpen" class="menu-backdrop" @click="menuOpen = false" />
        <div v-if="menuOpen" class="more-menu">
          <button type="button" class="more-item" @click="store.activeDrawer = 'saveload'; menuOpen = false">
            <UiIcon name="save" :size="16" />
            <span>存档管理</span>
          </button>
          <button type="button" class="more-item" @click="store.togglePerfMode(); menuOpen = false">
            <GameIcon name="bolt" :size="14" />
            <span>{{ store.perfMode === 'smooth' ? '切换：标准动效' : '切换：流畅版' }}</span>
          </button>
          <button type="button" class="more-item" @click="store.screen = 'title'; menuOpen = false">
            <UiIcon name="home" :size="16" />
            <span>返回主菜单</span>
          </button>
        </div>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.hud-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 10px;
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 4px;
}

.hud-group {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.hud-center {
  gap: 4px;
  flex: 1;
  justify-content: center;
}

.hud-right {
  gap: 5px;
}

.hud-sep {
  opacity: 0.5;
}

.hud-soft {
  opacity: 0.86;
}

.hud-turn {
  margin-left: 3px;
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  font-size: 10.5px;
  letter-spacing: 0.02em;
}

.hud-divider {
  width: 1px;
  height: 16px;
  margin: 0 2px;
  background: rgba(110, 82, 52, 0.28);
}

/* 精力条 */
.energy-chip {
  padding-right: 12px;
}

.e-label {
  font-size: 10.5px;
  color: var(--ink-soft);
}

.e-track {
  width: 66px;
  height: 6px;
  border-radius: 999px;
  background: rgba(139, 112, 78, 0.24);
  overflow: hidden;
  box-shadow: inset 0 1px 2px rgba(90, 62, 32, 0.2);
}

.e-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #4a7fb4, #7cb6e6);
  transition: width 0.28s ease;
}

.energy-chip b {
  font-size: 11.5px;
  font-weight: 800;
  color: #33608f;
}

.countdown-chip {
  font-size: 11px;
  color: #8a5320;
  background: linear-gradient(180deg, #fff6e2, #f8e2b7);
  border-color: rgba(212, 164, 92, 0.75);
}

/* 资源芯片可点击反馈 */
.hud-center .res-chip,
.hud-center .attr-mark {
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.14s ease;
}

.hud-center .res-chip:hover,
.hud-center .attr-mark:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 10px rgba(60, 40, 20, 0.16);
}

.res-chip b {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--ink);
}

.rank-mark {
  background: #e8f4ea;
  border-color: rgba(78, 140, 99, 0.5);
  color: #2c6242;
  font-weight: 800;
}

.money-chip {
  gap: 4px;
  padding-right: 10px;
}

.dock-book {
  position: relative;
}

.dock-book.is-active,
.btn-scene.is-active {
  background: rgba(255, 226, 158, 0.92);
  color: #5a3f1c;
  border-color: rgba(255, 236, 190, 0.8);
}

.unread-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 15px;
  height: 15px;
  padding: 0 4px;
  border-radius: 999px;
  background: #c0433c;
  color: #fff;
  font-size: 9.5px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(80, 20, 16, 0.4);
}

.sound-glyph {
  font-size: 12.5px;
  line-height: 1;
}

.more-wrap {
  position: relative;
}

.menu-backdrop {
  position: fixed;
  inset: 0;
  z-index: 39;
}

.more-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 40;
  min-width: 162px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  border-radius: 12px;
  border: 1.5px solid var(--wood);
  background: linear-gradient(180deg, #fffdf6, #f8ecd4);
  box-shadow: 0 4px 0 rgba(120, 86, 50, 0.18), 0 18px 34px rgba(40, 28, 16, 0.3);
  animation: fadeUp 0.16s ease-out both;
}

.more-item {
  border: none;
  background: transparent;
  color: var(--ink);
  padding: 7px 10px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 7px;
  text-align: left;
}

.more-item:hover {
  background: rgba(240, 207, 149, 0.5);
  color: #6a4a25;
}

@media (max-width: 1180px) {
  .hud-center {
    justify-content: flex-start;
    order: 3;
    flex-basis: 100%;
  }
}
</style>
