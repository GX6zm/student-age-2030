<script setup lang="ts">
import { computed, ref } from 'vue'
import { TOTAL_TURNS } from '../data/phases'
import { useGameStore } from '../store/useGameStore'
import GameIcon from './GameIcon.vue'
import UiIcon from './UiIcon.vue'

const store = useGameStore()
const menuOpen = ref(false)
const infoOpen = ref(false)

const age = computed(() =>
  Math.max(6, store.currentTurnInfo.year - store.state.birthYear)
)

const energyPct = () =>
  Math.min(100, (store.state.vitals.energy / Math.max(1, store.maxEnergy)) * 100)

function openInfo(): void {
  infoOpen.value = !infoOpen.value
  menuOpen.value = false
}

function openMenu(): void {
  menuOpen.value = !menuOpen.value
  infoOpen.value = false
}

function openNotebook(tab: 'profile' | 'academics' | 'social'): void {
  infoOpen.value = false
  store.openNotebook(tab)
}
</script>

<template>
  <header class="hud-top stage-layer">
    <!-- 左：年份 / 年龄 + 精力（参考图左上角日历胶囊） -->
    <div class="hud-group hud-left">
      <div
        class="hud-chip date-chip"
        :title="`${store.currentTurnInfo.year} 年 · ${store.currentTurnInfo.gradeLabel} · ${store.currentTurnInfo.periodLabel} · 第 ${store.state.turn}/${TOTAL_TURNS} 回合`"
      >
        <GameIcon name="calendar" :size="14" />
        <span class="hud-strong">{{ store.currentTurnInfo.year }}</span>
        <span class="hud-sep">/</span>
        <span class="hud-age">{{ age }}岁</span>
        <span class="date-grade">{{ store.currentTurnInfo.gradeLabel }} · {{ store.currentTurnInfo.periodLabel }}</span>
      </div>

      <div class="hud-chip plain energy-chip" :title="`体魄 Lv.${store.healthLv} · 回复上限 ${store.maxEnergy}，下回合预计恢复 +${store.turnEnergyRecovery}`">
        <GameIcon name="bolt" :size="12" style="color: #3d7ab5" />
        <span class="e-label">精力</span>
        <span class="e-track"><span class="e-fill" :style="{ width: `${energyPct()}%` }" /></span>
        <b>{{ Math.round(store.state.vitals.energy) }}/{{ store.maxEnergy }}</b>
      </div>
    </div>

    <!-- 右：零花钱 + 手账 + 信息 + 菜单 -->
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

      <button type="button" class="btn-scene dock-book" @click="openNotebook('profile')">
        <UiIcon name="notebook" :size="17" />
        <span>手账</span>
        <span v-if="store.notebookAlertCount > 0" class="unread-badge">{{ store.notebookAlertCount }}</span>
      </button>

      <!-- 信息纸片：收纳资源 / 三维 / 倒计时 / 查分 / 小店 / 静音 -->
      <div class="dock-wrap">
        <button
          type="button"
          class="btn-scene info-btn"
          :class="{ 'is-active': infoOpen }"
          :aria-expanded="infoOpen"
          @click="openInfo"
        >
          <GameIcon name="chart" :size="14" />
          <span>信息</span>
        </button>
        <div v-if="infoOpen" class="dock-backdrop" @click="infoOpen = false" />
        <div v-if="infoOpen" class="info-panel">
          <div class="info-head">
            <b>成长状态</b>
            <span class="info-turn">R{{ store.state.turn }}/{{ TOTAL_TURNS }}</span>
            <button type="button" class="info-close" aria-label="关闭信息面板" @click="infoOpen = false">✕</button>
          </div>
          <div class="info-countdown">
            <GameIcon name="clock" :size="12" />
            <span>{{ store.countdownText }}</span>
          </div>
          <div class="info-grid">
            <button
              type="button"
              class="info-cell"
              title="主动学习递增消耗；休息 / 每回合 / 成就激励补充"
              @click="openNotebook('profile')"
            >
              <em>动力</em><b>{{ Math.round(store.state.motivation) }}</b>
            </button>
            <button
              type="button"
              class="info-cell"
              title="同城同学互动递增消耗热情；价值观与社交容量影响每回合恢复"
              @click="openNotebook('social')"
            >
              <em>热情</em><b>{{ Math.round(store.state.enthusiasm) }}</b>
            </button>
            <button
              type="button"
              class="info-cell"
              :class="{ warn: store.state.vitals.mood <= 28 }"
              :title="`每 10 点心情提供 +1% 三维获取率；本回合学业压力将扣 ${store.nextStudyPressure} 心情`"
              @click="openNotebook('profile')"
            >
              <em>心情</em><b>{{ Math.round(store.state.vitals.mood) }}</b>
            </button>
            <button
              type="button"
              class="info-cell"
              title="家庭议事交涉与正式表白消耗信任"
              @click="infoOpen = false; store.activeDrawer = 'parents'"
            >
              <em>信任</em><b>{{ Math.round(store.state.trust) }}</b>
            </button>
            <button type="button" class="info-cell" title="智力决定方法论 / 策略点" @click="openNotebook('profile')">
              <em>智力</em><b>{{ store.logicLv }}</b>
            </button>
            <button type="button" class="info-cell" title="情商决定价值观 / 社交容量" @click="openNotebook('profile')">
              <em>情商</em><b>{{ store.eqLv }}</b>
            </button>
            <button type="button" class="info-cell" title="体魄决定精力恢复上限" @click="openNotebook('profile')">
              <em>体魄</em><b>{{ store.healthLv }}</b>
            </button>
            <button
              type="button"
              class="info-cell rank-cell"
              title="点击查看学业平时分曲线与查分档案"
              @click="openNotebook('academics')"
            >
              <em>学业</em><b>{{ store.studyRank.label }}</b>
            </button>
          </div>
          <div class="info-quick">
            <button type="button" @click="infoOpen = false; store.activeDrawer = 'scoreHistory'">
              <UiIcon name="exam" :size="14" /><span>查分</span>
            </button>
            <button type="button" @click="infoOpen = false; store.activeDrawer = 'shop'">
              <UiIcon name="street" :size="14" /><span>小店</span>
            </button>
            <button type="button" :title="store.isMuted ? '取消静音' : '静音'" @click="store.toggleSoundMute">
              <span class="sound-glyph">{{ store.isMuted ? '🔇' : '🔊' }}</span>
              <span>{{ store.isMuted ? '已静音' : '声音开' }}</span>
            </button>
          </div>
          <div class="info-note">点「手账」查看完整档案；点「学业」查看成绩曲线。</div>
        </div>
      </div>

      <div class="more-wrap">
        <button
          type="button"
          class="btn-scene"
          :class="{ 'is-active': menuOpen }"
          :aria-expanded="menuOpen"
          @click="openMenu"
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
  position: relative;
  z-index: 35;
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
  margin-left: auto;
}

.hud-left {
  gap: 6px;
}

.date-chip {
  gap: 5px;
  padding: 4px 12px;
}

.hud-age {
  font-weight: 800;
  color: #fff7e6;
  letter-spacing: 0.02em;
}

.date-grade {
  margin-left: 2px;
  padding-left: 8px;
  border-left: 1px dashed rgba(255, 255, 255, 0.36);
  font-size: 10.5px;
  font-weight: 700;
  color: rgba(255, 247, 232, 0.82);
  letter-spacing: 0.02em;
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

.dock-wrap {
  position: relative;
}

.info-btn {
  padding: 6px 11px;
  gap: 4px;
}

.dock-backdrop {
  position: fixed;
  inset: 0;
  z-index: 39;
}

.info-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 40;
  width: 292px;
  padding: 10px 12px 9px;
  border-radius: 12px;
  border: 1.5px solid var(--wood);
  background:
    linear-gradient(170deg, rgba(255, 253, 246, 0.98), rgba(247, 236, 214, 0.99));
  box-shadow:
    0 4px 0 rgba(120, 86, 50, 0.18),
    0 20px 38px rgba(40, 28, 16, 0.32);
  animation: fadeUp 0.16s ease-out both;
}

.info-head {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-bottom: 7px;
  margin-bottom: 7px;
  border-bottom: 1px dashed rgba(180, 140, 90, 0.5);
  font-family: var(--font-display);
  font-size: 14px;
  color: #4a3016;
  letter-spacing: 0.06em;
}

.info-turn {
  margin-left: auto;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(240, 207, 149, 0.4);
  color: #7a5225;
  font-family: var(--font-sans);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0;
}

.info-close {
  border: none;
  background: transparent;
  color: #8a6a48;
  font-size: 11px;
  line-height: 1;
  padding: 2px 3px;
  cursor: pointer;
}

.info-close:hover {
  color: #4a3016;
}

.info-countdown {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 5px 8px;
  margin-bottom: 7px;
  border-radius: 6px;
  background: linear-gradient(180deg, #fff6e2, #f8e2b7);
  border: 1px solid rgba(212, 164, 92, 0.62);
  color: #8a5320;
  font-size: 11.5px;
  font-weight: 800;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
}

.info-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 7px;
  border: 1px solid rgba(185, 145, 92, 0.34);
  background: rgba(255, 253, 247, 0.72);
  color: #5a3f22;
  text-align: left;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease;
}

.info-cell em {
  font-style: normal;
  font-size: 11px;
  font-weight: 700;
  color: var(--ink-soft);
}

.info-cell b {
  font-size: 13px;
  font-weight: 800;
  color: var(--ink);
}

.info-cell:hover {
  background: rgba(255, 244, 220, 0.95);
  border-color: rgba(185, 139, 87, 0.65);
}

.info-cell.warn b {
  color: #b1473f;
}

.info-cell.rank-cell b {
  font-size: 11px;
  color: #2c6242;
}

.info-quick {
  display: flex;
  gap: 5px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed rgba(180, 140, 90, 0.4);
}

.info-quick button {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 5px 4px;
  border-radius: 6px;
  border: 1px solid rgba(185, 145, 92, 0.42);
  background: linear-gradient(180deg, #fffdf6, #f6ead3);
  color: #5a3f22;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  transition: background 0.14s ease;
}

.info-quick button:hover {
  background: rgba(255, 240, 208, 0.9);
}

.info-note {
  margin-top: 6px;
  font-size: 10px;
  line-height: 1.5;
  color: var(--ink-faint);
  text-align: center;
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
  .date-grade {
    display: none;
  }
}
</style>
