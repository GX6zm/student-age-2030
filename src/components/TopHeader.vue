<script setup lang="ts">
import { ref } from 'vue'
import { TOTAL_TURNS } from '../data/phases'
import { useGameStore } from '../store/useGameStore'
import GameIcon from './GameIcon.vue'

const store = useGameStore()
const menuOpen = ref(false)
</script>

<template>
  <header class="hud-top stage-layer">
    <!-- 左：校历 + 精力条 -->
    <div class="top-left notebook-card">
      <div class="cal-compact">
        <span class="cal-year">{{ store.currentTurnInfo.year }}</span>
        <strong>{{ store.currentTurnInfo.gradeLabel }} · {{ store.currentTurnInfo.periodLabel }}</strong>
        <span class="cal-turn">R{{ store.state.turn }}/{{ TOTAL_TURNS }}</span>
        <span class="countdown-tag">{{ store.countdownText }}</span>
      </div>
      <div
        class="energy-inline"
        :title="`体魄 Lv.${store.healthLv} · 回复上限 ${store.maxEnergy}，下回合预计恢复 +${store.turnEnergyRecovery}`"
      >
        <GameIcon name="bolt" :size="13" style="color: #2d7fc1" />
        <span class="e-label">精力</span>
        <div class="e-track">
          <div
            class="e-fill"
            :style="{
              width: `${Math.min(100, (store.state.vitals.energy / Math.max(1, store.maxEnergy)) * 100)}%`
            }"
          />
        </div>
        <strong>{{ Math.round(store.state.vitals.energy) }}/{{ store.maxEnergy }}</strong>
      </div>
    </div>

    <!-- 中：StudentAge 核心资源条 & 点击直达档案 -->
    <div class="top-resources notebook-card">
      <button
        type="button"
        class="res-pill"
        title="主动学习递增消耗；休息/每回合/成就激励补充"
        @click="store.openNotebook('profile')"
      >
        <span class="res-k">动力</span>
        <strong>{{ Math.round(store.state.motivation) }}</strong>
      </button>
      <button
        type="button"
        class="res-pill"
        title="同城同学互动递增消耗热情；价值观与社交容量影响每回合恢复"
        @click="store.openNotebook('social')"
      >
        <span class="res-k">热情</span>
        <strong>{{ Math.round(store.state.enthusiasm) }}</strong>
      </button>
      <button
        type="button"
        class="res-pill"
        :class="{ warn: store.state.vitals.mood <= 28 }"
        :title="`每10点心情提供 +1% 三维获取率；本回合学业压力将扣 ${store.nextStudyPressure} 心情`"
        @click="store.openNotebook('profile')"
      >
        <span class="res-k">心情</span>
        <strong>{{ Math.round(store.state.vitals.mood) }}</strong>
      </button>
      <button
        type="button"
        class="res-pill"
        title="家庭议事交涉与正式表白消耗信任"
        @click="store.activeDrawer = 'parents'"
      >
        <span class="res-k">信任</span>
        <strong>{{ Math.round(store.state.trust) }}</strong>
      </button>
      <button
        type="button"
        class="res-pill money"
        title="点击逛校园小店 & 书城"
        @click="store.activeDrawer = 'shop'"
      >
        <GameIcon name="coin" :size="12" style="color: #b4692c" />
        <strong>¥{{ store.state.money }}</strong>
      </button>

      <span class="v-sep" />

      <button
        type="button"
        class="attr-badge"
        title="智力决定方法论/策略点；点击查看三维详情"
        @click="store.openNotebook('profile')"
      >
        智 Lv.{{ store.logicLv }}
      </button>
      <button
        type="button"
        class="attr-badge"
        title="情商决定价值观/社交容量；点击查看详情"
        @click="store.openNotebook('profile')"
      >
        情 Lv.{{ store.eqLv }}
      </button>
      <button
        type="button"
        class="attr-badge"
        title="体魄决定精力恢复上限；点击查看详情"
        @click="store.openNotebook('profile')"
      >
        体 Lv.{{ store.healthLv }}
      </button>
      <button
        type="button"
        class="rank-badge"
        title="点击查看学业平时分曲线与查分档案"
        @click="store.openNotebook('academics')"
      >
        {{ store.studyRank.label }}
      </button>
    </div>

    <!-- 右：精简主控坞（手册 / 查分 / 商店 / 存档 / 音效与更多） -->
    <nav class="icon-dock notebook-card">
      <button
        type="button"
        class="dock-btn highlight"
        @click="store.openNotebook('profile')"
      >
        <GameIcon name="book" :size="15" />
        <span>手账</span>
        <span v-if="store.notebookAlertCount > 0" class="unread-badge">
          {{ store.notebookAlertCount }}
        </span>
      </button>

      <button
        type="button"
        class="dock-btn"
        @click="store.activeDrawer = 'scoreHistory'"
      >
        <GameIcon name="chart" :size="15" />
        <span>查分</span>
      </button>

      <button
        type="button"
        class="dock-btn"
        @click="store.activeDrawer = 'shop'"
      >
        <GameIcon name="shop" :size="15" />
        <span>小店</span>
      </button>

      <button
        type="button"
        class="dock-btn"
        @click="store.toggleSoundMute"
        :title="store.isMuted ? '取消静音' : '静音'"
      >
        <span>{{ store.isMuted ? '🔇' : '🔊' }}</span>
      </button>

      <div class="more-wrap">
        <button
          type="button"
          class="dock-btn"
          :class="{ active: menuOpen }"
          @click="menuOpen = !menuOpen"
        >
          <span>菜单</span>
          <GameIcon name="chevronDown" :size="13" />
        </button>

        <div v-if="menuOpen" class="menu-backdrop" @click="menuOpen = false" />
        <div v-if="menuOpen" class="more-menu notebook-card">
          <button
            type="button"
            class="more-item"
            @click="store.activeDrawer = 'saveload'; menuOpen = false"
          >
            <GameIcon name="save" :size="14" />
            <span>存档管理</span>
          </button>
          <button
            type="button"
            class="more-item"
            @click="store.togglePerfMode(); menuOpen = false"
          >
            <GameIcon name="bolt" :size="14" />
            <span>{{ store.perfMode === 'smooth' ? '切换：标准动效' : '切换：流畅版' }}</span>
          </button>
          <button
            type="button"
            class="more-item"
            @click="store.screen = 'title'; menuOpen = false"
          >
            <GameIcon name="home" :size="14" />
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
  gap: 8px;
  max-width: 1420px;
  width: 100%;
  margin: 0 auto;
}
.top-left {
  padding: 6px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.cal-compact {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12.5px;
}
.cal-year {
  font-size: 11px;
  font-weight: 800;
  color: var(--accent-text);
  background: var(--accent-soft);
  padding: 1px 7px;
  border-radius: 999px;
}
.cal-turn {
  font-size: 11px;
  font-weight: 700;
  color: var(--ink-soft);
}
.countdown-tag {
  font-size: 11px;
  font-weight: 700;
  color: #9e5612;
  background: #fef3dc;
  padding: 1px 7px;
  border-radius: 999px;
}
.energy-inline {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
}
.e-label {
  font-weight: 700;
  color: var(--ink-soft);
}
.e-track {
  width: 120px;
  height: 7px;
  background: rgba(140, 115, 91, 0.2);
  border-radius: 999px;
  overflow: hidden;
}
.e-fill {
  height: 100%;
  background: linear-gradient(90deg, #3a6fa8, #589bd6);
  border-radius: 999px;
  transition: width 0.25s ease;
}
.top-resources {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
}
.res-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 1px solid var(--border-warm);
  background: var(--paper-soft);
  color: var(--ink);
  padding: 3px 8px;
  border-radius: 9px;
  font-size: 12px;
}
.res-pill:hover {
  border-color: var(--accent);
}
.res-pill.warn {
  background: #fdecec;
  border-color: #c43e3e;
  color: #a82e2e;
}
.res-k {
  font-size: 11px;
  color: var(--ink-soft);
  font-weight: 700;
}
.v-sep {
  width: 1px;
  height: 18px;
  background: var(--border-warm);
  margin: 0 2px;
}
.attr-badge,
.rank-badge {
  border: 1px solid rgba(58, 111, 168, 0.28);
  background: var(--accent-soft);
  color: var(--accent-text);
  padding: 3px 7px;
  border-radius: 8px;
  font-size: 11.5px;
  font-weight: 800;
}
.rank-badge {
  background: #e4f5ec;
  border-color: rgba(46, 111, 86, 0.3);
  color: #1f6448;
}
.icon-dock {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 4px 6px;
}
.dock-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  color: var(--ink);
  padding: 6px 9px;
  border-radius: 10px;
  font-size: 12.5px;
  font-weight: 700;
}
.dock-btn.highlight {
  background: var(--accent-soft);
  color: var(--accent-text);
}
.dock-btn:hover,
.dock-btn.active {
  background: var(--accent-soft);
  color: var(--accent-text);
}
.unread-badge {
  position: absolute;
  top: 1px;
  right: 1px;
  min-width: 15px;
  height: 15px;
  padding: 0 4px;
  border-radius: 999px;
  background: #c43e3e;
  color: #fff;
  font-size: 9.5px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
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
  top: calc(100% + 6px);
  right: 0;
  z-index: 40;
  min-width: 154px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.more-item {
  border: none;
  background: transparent;
  color: var(--ink);
  padding: 7px 10px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 7px;
  text-align: left;
}
.more-item:hover {
  background: var(--accent-soft);
  color: var(--accent-text);
}
</style>
