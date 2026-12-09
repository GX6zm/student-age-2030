<script setup lang="ts">
import { computed } from 'vue'
import { CAMPUS_MAP_BG } from '../assets/art'
import { CLASSMATES } from '../data/characters'
import { CITY_LOCATIONS } from '../data/locations'
import { getStageOrder } from '../data/phases'
import { useGameStore } from '../store/useGameStore'
import type { LocationId } from '../types/game'
import CharacterAvatar from './CharacterAvatar.vue'
import GameIcon from './GameIcon.vue'

const store = useGameStore()

function classmatesAt(locId: LocationId) {
  return CLASSMATES.filter((cm) => {
    const cs = store.state.classmates[cm.id]
    if (!cs || !cs.met || cm.isPlaceholder) return false
    return store.state.classmateLocations?.[cm.id] === locId
  })
}

function hasRouteReadyAt(locId: LocationId): boolean {
  return classmatesAt(locId).some((cm) => Boolean(store.getRouteEventFor(cm.id)))
}

function isLocked(minStage?: 'elementary' | 'middle' | 'high'): boolean {
  if (!minStage) return false
  return getStageOrder(store.currentStage) < getStageOrder(minStage)
}

const examPendingAtClassroom = computed(
  () => Boolean(store.currentTurnInfo.examTitle && !store.examCompletedThisTurn)
)
</script>

<template>
  <div class="city-map-overlay stage-layer">
    <div class="map-frame notebook-card">
      <img :src="CAMPUS_MAP_BG" alt="滨河小城地图" class="map-img" draggable="false" />

      <!-- 顶部导览条 -->
      <div class="map-top-bar">
        <div class="map-title-pill notebook-card">
          <GameIcon name="sparkle" :size="14" style="color: var(--accent)" />
          <span><strong>滨河小城全图</strong> · 点击任意城区前往，碰见在场同学顺路好感 +2</span>
        </div>
        <button type="button" class="btn" @click="store.viewMode = 'scene'">
          返回当前场景（{{
            CITY_LOCATIONS.find((l) => l.id === store.state.currentLocation)?.shortName
          }}）
        </button>
      </div>

      <!-- 6 大城区分区锚点 -->
      <button
        v-for="loc in CITY_LOCATIONS"
        :key="loc.id"
        type="button"
        class="map-pin"
        :class="{
          current: store.state.currentLocation === loc.id,
          locked: isLocked(loc.minStage)
        }"
        :style="{ left: `${loc.mapX}%`, top: `${loc.mapY}%` }"
        @click="store.visitCityLocation(loc.id)"
      >
        <div class="pin-badge" :style="{ borderColor: loc.accent }">
          <span class="pin-dot" :style="{ backgroundColor: loc.accent }" />
          <strong>{{ loc.shortName }}</strong>
          <span v-if="store.state.currentLocation === loc.id" class="here-tag">我在</span>
          <span v-else-if="isLocked(loc.minStage)" class="lock-tag">初中开放</span>
        </div>

        <div
          v-if="loc.id === 'classroom' && examPendingAtClassroom"
          class="pin-alert-tag exam"
        >
          考核中!
        </div>
        <div
          v-else-if="hasRouteReadyAt(loc.id)"
          class="pin-alert-tag route"
        >
          ! 剧情
        </div>

        <div v-if="classmatesAt(loc.id).length > 0" class="pin-mates">
          <div
            v-for="cm in classmatesAt(loc.id)"
            :key="cm.id"
            class="pin-avatar-wrap"
            :title="`${cm.name} 在这里`"
          >
            <CharacterAvatar
              :character-id="cm.id"
              :stage="store.currentStage"
              :size="32"
              rounded="circle"
            />
          </div>
        </div>
      </button>
    </div>
  </div>
</template>

<style scoped>
.city-map-overlay {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 1320px;
  margin: 0 auto;
}
.map-frame {
  position: relative;
  width: 100%;
  height: 100%;
  max-height: calc(100vh - 120px);
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #efe5d5;
}
.map-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.map-top-bar {
  position: absolute;
  top: 12px;
  left: 14px;
  right: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  pointer-events: none;
}
.map-top-bar > * {
  pointer-events: auto;
}
.map-title-pill {
  padding: 6px 13px;
  font-size: 12.5px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.map-pin {
  position: absolute;
  transform: translate(-50%, -50%);
  border: none;
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 0;
  transition: transform 0.14s ease;
  z-index: 4;
}
.map-pin:hover:not(.locked) {
  transform: translate(-50%, -56%) scale(1.06);
  z-index: 6;
}
.map-pin.locked {
  opacity: 0.68;
}
.pin-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: 999px;
  background: #fcf8f0;
  border: 2px solid;
  color: var(--ink);
  font-size: 13px;
  box-shadow: 0 4px 12px rgba(44, 34, 24, 0.24);
  white-space: nowrap;
}
.map-pin.current .pin-badge {
  background: var(--accent);
  color: #fff;
}
.pin-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.map-pin.current .pin-dot {
  background: #fff !important;
}
.here-tag,
.lock-tag {
  font-size: 10px;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.26);
}
.pin-alert-tag {
  font-size: 10.5px;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 999px;
  color: #fff;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.22);
}
.pin-alert-tag.exam {
  background: #d97236;
}
.pin-alert-tag.route {
  background: #d45b7a;
}
.pin-mates {
  display: flex;
  gap: 3px;
}
.pin-avatar-wrap {
  border-radius: 999px;
  box-shadow: 0 4px 10px rgba(34, 26, 19, 0.28);
}
</style>
