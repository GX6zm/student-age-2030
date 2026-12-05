<script setup lang="ts">
import { ref } from 'vue'
import { SUBJECT_META } from '../data/phases'
import { useGameStore } from '../store/useGameStore'
import GameIcon from './GameIcon.vue'

const store = useGameStore()
const showStats = ref(false)

const vitalRows = [
  { key: 'mood' as const, label: '心情', icon: 'heart', color: '#df6b88' },
  { key: 'stress' as const, label: '压力', icon: 'flame', color: '#e08238' }
]

const statRows = [
  { key: 'discipline' as const, label: '自律' },
  { key: 'grit' as const, label: '抗压' },
  { key: 'tech' as const, label: '信息' }
]
</script>

<template>
  <aside class="vital-hud glass-card">
    <div class="hud-head">
      <div>
        <div class="player-title">{{ store.state.playerName }}</div>
        <div class="small muted">{{ store.stageLabel }}</div>
      </div>
      <div
        class="stamina-pill"
        :title="`体魄越强，体力上限（当前 ${store.maxEnergy}）和回合回复（+${store.turnEnergyRecovery}）越高`"
      >
        <div class="stamina-main">
          <GameIcon name="bolt" :size="13" />
          <strong>体力 {{ store.state.vitals.energy }}/{{ store.maxEnergy }}</strong>
        </div>
        <div class="stamina-sub">回合回+{{ store.turnEnergyRecovery }}</div>
      </div>
    </div>

    <div class="vitals-list">
      <div class="vital-row">
        <div class="vital-label">
          <GameIcon name="bolt" :size="13" style="color: #2d7fc1" />
          <span>体力</span>
        </div>
        <div class="progress-track">
          <div
            class="progress-fill"
            :style="{
              width: `${Math.min(100, (store.state.vitals.energy / store.maxEnergy) * 100)}%`,
              backgroundColor: '#2d7fc1'
            }"
          />
        </div>
        <strong class="vital-val">{{ store.state.vitals.energy }}</strong>
      </div>
      <div v-for="v in vitalRows" :key="v.key" class="vital-row">
        <div class="vital-label">
          <GameIcon :name="v.icon" :size="13" :style="{ color: v.color }" />
          <span>{{ v.label }}</span>
        </div>
        <div class="progress-track">
          <div
            class="progress-fill"
            :style="{
              width: `${store.state.vitals[v.key]}%`,
              backgroundColor: v.color
            }"
          />
        </div>
        <strong class="vital-val">{{ store.state.vitals[v.key] }}</strong>
      </div>
    </div>

    <!-- 原作核心三维：智力 / 情商 / 体魄 -->
    <div class="core-3d-grid">
      <div class="core-stat-box" title="提升学习效率与理科学业表现">
        <span class="muted">智力</span>
        <strong>{{ store.state.stats.logic }}</strong>
      </div>
      <div class="core-stat-box" title="提升同学好感与父母沟通收益">
        <span class="muted">情商</span>
        <strong>{{ store.state.stats.eq }}</strong>
      </div>
      <div class="core-stat-box" title="体魄直接提高体力上限与回复速度">
        <span class="muted">体魄</span>
        <strong>{{ store.state.vitals.health }}</strong>
      </div>
    </div>

    <div class="pocket-strip">
      <span class="pocket-item">
        <GameIcon name="coin" :size="14" style="color: #d48221" />
        <strong>¥{{ store.state.money }}</strong>
      </span>
      <span class="pocket-item" title="当前选中学科的实际学习效率">
        <GameIcon name="sparkle" :size="13" style="color: var(--accent-text)" />
        <span>效率 <strong>{{ store.studyEfficiency }}%</strong></span>
      </span>
      <span v-if="store.currentStage !== 'elementary'" class="pocket-item">
        <GameIcon name="trophy" :size="13" style="color: var(--accent-text)" />
        <span>{{ store.state.competitionPoints }}</span>
      </span>
    </div>

    <button
      type="button"
      class="shelf-entry-btn"
      @click="store.activeDrawer = 'bookshelf'"
    >
      <span style="display: inline-flex; align-items: center; gap: 5px">
        <GameIcon name="book" :size="13" />
        书架与珍视物
      </span>
      <span class="small muted">
        {{ store.finishedBooksCount }}书 · {{ store.keepsakesCount }}珍视
      </span>
    </button>

    <div v-if="store.statusEffects.length > 0" class="status-pills">
      <span
        v-for="st in store.statusEffects"
        :key="st.id"
        :class="['badge', `badge-${st.type}`]"
        :title="st.desc"
      >
        {{ st.name }}
      </span>
    </div>

    <button
      type="button"
      class="expand-btn"
      @click="showStats = !showStats"
    >
      <span>更多素养与选科</span>
      <GameIcon
        name="chevronDown"
        :size="14"
        :style="{
          transform: showStats ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.2s'
        }"
      />
    </button>

    <div v-if="showStats" class="stats-drawer">
      <div class="stat-pills">
        <div v-for="s in statRows" :key="s.key" class="stat-chip">
          <span class="muted">{{ s.label }}</span>
          <strong>{{ store.state.stats[s.key] }}</strong>
        </div>
      </div>

      <div
        v-if="store.state.subjectSelection.locked && store.state.subjectSelection.primary"
        class="combo-tags"
      >
        <span class="badge badge-accent">
          {{ SUBJECT_META[store.state.subjectSelection.primary].name }}
        </span>
        <span
          v-for="el in store.state.subjectSelection.electives"
          :key="el"
          class="badge badge-accent"
        >
          {{ SUBJECT_META[el].name }}
        </span>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.vital-hud {
  padding: 12px 13px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.hud-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.player-title {
  font-size: 16px;
  font-weight: 800;
}
.stamina-pill {
  padding: 4px 9px;
  border-radius: 10px;
  background: var(--accent-soft);
  text-align: right;
  line-height: 1.25;
}
.stamina-main {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  color: var(--accent-text);
}
.stamina-sub {
  font-size: 10px;
  font-weight: 700;
  color: var(--ink-soft);
}
.core-3d-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
.core-stat-box {
  padding: 5px 6px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid var(--border-warm);
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 11px;
  line-height: 1.25;
}
.core-stat-box strong {
  font-size: 13.5px;
  color: var(--ink);
}
.shelf-entry-btn {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid var(--border-warm);
  background: rgba(255, 255, 255, 0.78);
  color: var(--ink);
  border-radius: 10px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 700;
}
.shelf-entry-btn:hover {
  border-color: var(--accent);
  color: var(--accent-text);
}
.vitals-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.vital-row {
  display: grid;
  grid-template-columns: 52px 1fr 26px;
  align-items: center;
  gap: 8px;
}
.vital-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
}
.vital-val {
  font-size: 12px;
  text-align: right;
}
.pocket-strip {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 7px 10px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.68);
  font-size: 12.5px;
}
.pocket-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.status-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.expand-btn {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px dashed var(--border-warm);
  background: rgba(255, 255, 255, 0.55);
  color: var(--ink-soft);
  border-radius: 10px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 600;
}
.expand-btn:hover {
  color: var(--accent-text);
  border-color: var(--accent);
}
.stats-drawer {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.stat-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.stat-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  padding: 4px 8px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.75);
}
.combo-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
</style>
