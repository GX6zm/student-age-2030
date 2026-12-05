<script setup lang="ts">
import { computed, ref } from 'vue'
import { TOTAL_TURNS } from '../data/phases'
import { useGameStore } from '../store/useGameStore'
import GameIcon from './GameIcon.vue'

const store = useGameStore()
const menuOpen = ref(false)

const deviceShortName = computed(() => {
  if (store.currentStage === 'elementary') return '手表'
  if (store.currentStage === 'middle') return '手机'
  return '平板'
})
</script>

<template>
  <header class="hud-top stage-layer">
    <!-- 左上校历牌 -->
    <div class="desk-calendar glass-card">
      <div class="cal-ribbon" />
      <div class="cal-body">
        <div class="cal-main">
          <span class="cal-year">{{ store.currentTurnInfo.year }}年</span>
          <strong class="cal-grade">
            {{ store.currentTurnInfo.gradeLabel }} · {{ store.currentTurnInfo.periodLabel }}
          </strong>
          <span class="countdown-tag">
            <GameIcon name="clock" :size="12" />
            {{ store.countdownText }}
          </span>
        </div>
        <div class="cal-sub small muted">
          <span>第 {{ store.state.turn }}/{{ TOTAL_TURNS }} 回合</span>
          <span>·</span>
          <span>{{ store.schoolName }}</span>
        </div>
      </div>
    </div>

    <!-- 右上悬浮图标工具坞 -->
    <nav class="icon-dock glass-card">
      <button
        type="button"
        class="dock-btn"
        @click="store.activeDrawer = 'scoreHistory'"
      >
        <GameIcon name="chart" :size="16" />
        <span>查分</span>
        <span v-if="store.state.examHistory.length > 0" class="count-chip">
          {{ store.state.examHistory.length }}
        </span>
      </button>

      <button
        type="button"
        class="dock-btn"
        @click="store.activeDrawer = 'strategy'"
      >
        <GameIcon name="cards" :size="16" />
        <span>策略</span>
        <span class="count-chip">
          {{ store.state.equippedStrategies.length }}/{{ store.strategySlotLimit }}
        </span>
      </button>

      <button
        type="button"
        class="dock-btn"
        @click="store.activeDrawer = 'classmates'"
      >
        <GameIcon name="users" :size="16" />
        <span>同学录</span>
        <span v-if="store.availableRouteCount > 0" class="unread-badge">
          {{ store.availableRouteCount }}
        </span>
      </button>

      <button
        type="button"
        class="dock-btn"
        @click="store.activeDrawer = 'shop'"
      >
        <GameIcon name="shop" :size="16" />
        <span>小店</span>
      </button>

      <button
        type="button"
        class="dock-btn dock-device"
        :class="{ active: store.deviceDrawerOpen }"
        @click="store.deviceDrawerOpen = !store.deviceDrawerOpen"
      >
        <GameIcon name="device" :size="16" />
        <span>{{ deviceShortName }}</span>
        <span v-if="store.unreadMessagesCount > 0" class="unread-badge">
          {{ store.unreadMessagesCount }}
        </span>
      </button>

      <div class="more-wrap">
        <button
          type="button"
          class="dock-btn"
          :class="{ active: menuOpen }"
          @click="menuOpen = !menuOpen"
        >
          <span>更多</span>
          <GameIcon name="chevronDown" :size="14" />
        </button>

        <div
          v-if="menuOpen"
          class="menu-backdrop"
          @click="menuOpen = false"
        />
        <div v-if="menuOpen" class="more-menu glass-card">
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
            @click="store.activeDrawer = 'saveload'; menuOpen = false"
          >
            <GameIcon name="save" :size="14" />
            <span>存档管理</span>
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
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  max-width: 1380px;
  width: 100%;
  margin: 0 auto;
}
.desk-calendar {
  overflow: hidden;
  min-width: 310px;
}
.cal-ribbon {
  height: 5px;
  background: var(--accent);
}
.cal-body {
  padding: 9px 14px 10px;
}
.cal-main {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.cal-year {
  font-size: 12px;
  font-weight: 800;
  color: var(--accent-text);
  background: var(--accent-soft);
  padding: 2px 8px;
  border-radius: 999px;
}
.cal-grade {
  font-size: 14.5px;
}
.countdown-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  font-weight: 700;
  color: #a65c12;
  background: #fef3dc;
  padding: 2px 9px;
  border-radius: 999px;
}
.cal-sub {
  margin-top: 3px;
  display: flex;
  gap: 6px;
}
.icon-dock {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  padding: 6px;
}
.dock-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: none;
  background: transparent;
  color: var(--ink);
  padding: 7px 11px;
  border-radius: 12px;
  font-size: 12.5px;
  font-weight: 700;
  transition: all 0.15s ease;
}
.dock-btn:hover,
.dock-btn.active {
  background: var(--accent-soft);
  color: var(--accent-text);
}
.dock-device {
  background: rgba(255, 255, 255, 0.65);
}
.count-chip {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(145, 125, 102, 0.15);
}
.unread-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: #cf4646;
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}
.more-wrap {
  position: relative;
}
.more-wrap > .dock-btn {
  position: relative;
  z-index: 41;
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
  min-width: 158px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.more-item {
  border: none;
  background: transparent;
  color: var(--ink);
  padding: 8px 10px;
  border-radius: 10px;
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
