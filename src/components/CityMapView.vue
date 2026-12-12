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
import UiIcon from './UiIcon.vue'
import { locationIcon } from '../ui/iconAssets'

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

/** 仅用于底部导览与返回按钮文案 */
const currentLocationDef = computed(
  () => CITY_LOCATIONS.find((l) => l.id === store.state.currentLocation) ?? null
)
</script>

<template>
  <div class="city-map-overlay stage-layer">
    <div class="map-frame">
      <div class="map-inner">
        <img :src="CAMPUS_MAP_BG" alt="滨河小城地图" class="map-img" draggable="false" />

        <!-- 顶部导览条 -->
        <div class="map-top-bar">
          <div class="map-title-wrap">
            <span class="tape-label map-tape">滨河小城全图</span>
            <span class="map-title-hint">
              <GameIcon name="sparkle" :size="11" />
              点击城区前往 · 碰见在场同学顺路好感 +2
            </span>
          </div>
          <button type="button" class="btn-scene map-back" @click="store.viewMode = 'scene'">
            <GameIcon name="arrowRight" :size="13" class="map-back-icon" />
            返回当前场景（{{ currentLocationDef?.shortName }}）
          </button>
        </div>

        <!-- 6 大城区：纸片标签 + 圆点 -->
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
          <span class="pin-tag">
            <UiIcon :name="locationIcon(loc.id)" :size="24" />
            <span class="pin-line">
              <strong class="pin-name">{{ loc.shortName }}</strong>
              <span v-if="store.state.currentLocation === loc.id" class="pin-flag here">我在</span>
              <span v-else-if="isLocked(loc.minStage)" class="pin-flag lock">初中开放</span>
            </span>
            <span class="pin-sub">{{ loc.subtitle }}</span>
          </span>

          <span
            v-if="loc.id === 'classroom' && examPendingAtClassroom"
            class="pin-alert exam"
          >
            考核中!
          </span>
          <span v-else-if="hasRouteReadyAt(loc.id)" class="pin-alert route">! 剧情</span>

          <span v-if="classmatesAt(loc.id).length > 0" class="pin-mates">
            <span
              v-for="cm in classmatesAt(loc.id)"
              :key="cm.id"
              class="pin-avatar-wrap"
              :title="`${cm.name} 在这里`"
            >
              <CharacterAvatar
                :character-id="cm.id"
                :stage="store.currentStage"
                :size="30"
                rounded="circle"
              />
            </span>
          </span>
        </button>

        <!-- 底部当前地点导览 -->
        <div class="map-current">
          <span class="label-cap">当前所在</span>
          <strong class="map-current-name">{{ currentLocationDef?.shortName }}</strong>
          <span class="map-current-sub">{{ currentLocationDef?.subtitle }}</span>
        </div>
      </div>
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

/* 木纹外框 + 内嵌地图 */
.map-frame {
  position: relative;
  width: 100%;
  height: 100%;
  max-height: calc(100vh - 120px);
  aspect-ratio: 16 / 9;
  padding: 7px;
  border-radius: 20px;
  border: 2px solid var(--wood-dark);
  background: linear-gradient(180deg, #d2a86e 0%, #b1804c 100%);
  box-shadow: var(--shadow-float), inset 0 2px 0 rgba(255, 240, 214, 0.5);
}

.map-inner {
  position: absolute;
  inset: 7px;
  border-radius: 14px;
  overflow: hidden;
  border: 2px solid rgba(90, 60, 30, 0.45);
  background: #efe5d5;
  box-shadow: inset 0 0 26px rgba(70, 44, 18, 0.22);
}

.map-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* ---------- 顶部导览条 ---------- */
.map-top-bar {
  position: absolute;
  top: 12px;
  left: 14px;
  right: 14px;
  z-index: 10;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  pointer-events: none;
}

.map-top-bar > * {
  pointer-events: auto;
}

.map-title-wrap {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.map-tape {
  font-size: 14px;
  padding: 4px 18px;
}

.map-title-hint {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 6px;
  border: 1px solid rgba(185, 139, 87, 0.55);
  background: rgba(255, 253, 246, 0.9);
  box-shadow: 0 2px 8px rgba(44, 34, 24, 0.16);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--ink-soft);
  white-space: nowrap;
}

.map-back {
  font-size: 12px;
  padding: 5px 13px;
}

.map-back-icon {
  transform: rotate(180deg);
}

/* ---------- 纸片标签图钉 ---------- */
.map-pin {
  position: absolute;
  transform: translate(-50%, -50%);
  border: none;
  background: transparent;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  z-index: 4;
  transition: transform 0.16s ease;
}

.map-pin:hover:not(.locked) {
  transform: translate(-50%, -50%) translateY(-5px);
  z-index: 8;
}

.map-pin.locked {
  opacity: 0.64;
  filter: grayscale(0.3);
  cursor: not-allowed;
}

.pin-tag {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px 4px 8px;
  border-radius: 8px;
  border: 1.5px solid var(--wood);
  background: linear-gradient(180deg, #fffdf6 0%, #f8ecd5 100%);
  color: var(--ink);
  font-size: 12px;
  white-space: nowrap;
  box-shadow: 0 3px 0 rgba(122, 88, 52, 0.22), 0 9px 18px rgba(44, 34, 24, 0.22);
  transition: transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease;
}

/* 纸片下方的小尖角，像插在地图上的标签 */
.pin-tag::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -5px;
  width: 8px;
  height: 8px;
  margin-left: -4px;
  background: #f7e9cf;
  border-right: 1.5px solid var(--wood);
  border-bottom: 1.5px solid var(--wood);
  transform: rotate(45deg);
  border-radius: 0 0 2px 0;
}

.map-pin:hover:not(.locked) .pin-tag {
  transform: rotate(-1.2deg);
  border-color: var(--wood-dark);
  box-shadow: 0 5px 0 rgba(122, 88, 52, 0.24), 0 16px 26px rgba(44, 34, 24, 0.28);
}

.pin-dot {
  flex-shrink: 0;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  border: 1.5px solid #fffdf6;
  box-shadow: 0 0 0 1px rgba(63, 45, 29, 0.25);
}

.pin-line {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
}

.pin-name {
  font-size: 12.5px;
  font-weight: 800;
  color: #4a3016;
}

.pin-flag {
  font-size: 9.5px;
  font-weight: 800;
  padding: 0 5px;
  border-radius: 3px;
  line-height: 14px;
}

.pin-flag.here {
  background: #fffaf0;
  color: #96531f;
  border: 1px solid rgba(150, 83, 31, 0.45);
}

.pin-flag.lock {
  background: rgba(63, 45, 29, 0.74);
  color: #f6e8cd;
}

/* 悬停时展开的地点小字 */
.pin-sub {
  display: none;
  position: absolute;
  top: calc(100% + 7px);
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 8px;
  border-radius: 5px;
  border: 1px solid var(--border-warm);
  background: rgba(255, 253, 246, 0.94);
  font-size: 9.5px;
  font-weight: 700;
  color: var(--ink-soft);
  white-space: nowrap;
  box-shadow: 0 3px 8px rgba(44, 34, 24, 0.18);
}

.map-pin:hover .pin-sub,
.map-pin.current .pin-sub {
  display: block;
}

/* 当前所在：琥珀胶带标签 */
.map-pin.current .pin-tag {
  border-color: #a3763c;
  background: linear-gradient(180deg, #fbe3b4 0%, var(--tan) 55%, var(--tan-deep) 100%);
  box-shadow:
    0 0 0 3px rgba(255, 250, 240, 0.5),
    0 3px 0 rgba(120, 82, 40, 0.3),
    0 10px 20px rgba(44, 34, 24, 0.28);
}

.map-pin.current .pin-name {
  color: #4a3016;
}

.map-pin.current .pin-tag::after {
  background: var(--tan);
}

/* 剧情 / 考核提示 */
.pin-alert {
  font-size: 10px;
  font-weight: 800;
  padding: 1px 8px;
  border-radius: 4px;
  color: #fffaf0;
  letter-spacing: 0.04em;
  transform: rotate(-1.6deg);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.28);
}

.pin-alert.exam {
  background: linear-gradient(180deg, #d9793f, #c95f2c);
  border: 1px solid rgba(120, 60, 20, 0.5);
}

.pin-alert.route {
  background: linear-gradient(180deg, #dd7c98, #c95f7c);
  border: 1px solid rgba(130, 50, 70, 0.45);
}

/* 在场同学头像 */
.pin-mates {
  display: inline-flex;
  align-items: center;
  margin-top: 1px;
}

.pin-avatar-wrap {
  display: inline-flex;
  margin-left: -9px;
  border-radius: 999px;
  border: 2px solid #fffaf0;
  background: #fffaf0;
  box-shadow: 0 3px 8px rgba(34, 26, 19, 0.26);
}

.pin-avatar-wrap:first-child {
  margin-left: 0;
}

/* 底部当前地点导览 */
.map-current {
  position: absolute;
  left: 14px;
  bottom: 13px;
  z-index: 9;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 5px 13px;
  border-radius: 8px;
  border: 1.5px solid rgba(185, 139, 87, 0.65);
  background: rgba(255, 253, 246, 0.92);
  box-shadow: 0 3px 10px rgba(44, 34, 24, 0.2);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
}

.map-current-name {
  font-family: var(--font-display);
  font-size: 14px;
  color: #52381c;
}

.map-current-sub {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--ink-soft);
  border-left: 1px solid var(--border-warm);
  padding-left: 9px;
}

@media (max-width: 860px) {
  .map-title-hint {
    display: none;
  }
}
</style>
