<script setup lang="ts">
import { computed } from 'vue'
import { getCharacterSprite } from '../assets/art'
import { CHARACTER_THEMES } from '../data/avatarThemes'
import type { AvatarAppearance, StageId } from '../types/game'

const props = withDefaults(
  defineProps<{
    characterId?: string
    appearance?: AvatarAppearance
    gender?: 'boy' | 'girl'
    stage?: StageId
    mood?: 'normal' | 'happy' | 'tired' | 'shock' | 'determined'
    size?: number
    rounded?: 'card' | 'circle'
    variant?: 'portrait' | 'standing'
    showMoodBadge?: boolean
  }>(),
  {
    gender: 'boy',
    stage: 'middle',
    mood: 'normal',
    size: 64,
    rounded: 'card',
    variant: 'portrait',
    showMoodBadge: false
  }
)

const resolvedId = computed(() => {
  if (props.characterId && CHARACTER_THEMES[props.characterId]) {
    return props.characterId
  }
  return props.gender === 'girl' ? 'player_girl' : 'player_boy'
})

const theme = computed(
  () => CHARACTER_THEMES[resolvedId.value] ?? CHARACTER_THEMES.player_boy
)

const spriteSrc = computed(() =>
  getCharacterSprite(resolvedId.value, props.stage)
)

const radiusStyle = computed(() =>
  props.rounded === 'circle'
    ? '9999px'
    : `${Math.max(14, Math.round(props.size * 0.16))}px`
)

const moodBadgeText = computed(() => {
  if (props.mood === 'happy') return '开心'
  if (props.mood === 'tired') return '疲惫'
  if (props.mood === 'determined') return '专注'
  if (props.mood === 'shock') return '惊讶'
  return '元气'
})
</script>

<template>
  <!-- 原作风半身无边框透明立绘 -->
  <div
    v-if="variant === 'standing'"
    class="sprite-standing"
    :style="{ height: `${size}px` }"
  >
    <img
      :src="spriteSrc"
      :alt="resolvedId"
      class="standing-img"
      draggable="false"
    />
    <span v-if="showMoodBadge" class="mood-pill standing-mood" :class="`mood-${mood}`">
      {{ moodBadgeText }}
    </span>
  </div>

  <!-- 柔和马卡龙粉彩底头像缩略图 -->
  <div
    v-else
    class="avatar-frame"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: radiusStyle,
      background: `linear-gradient(155deg, ${theme.bgTop} 0%, ${theme.bgBottom} 100%)`
    }"
  >
    <img
      :src="spriteSrc"
      :alt="resolvedId"
      class="portrait-img"
      :style="{ borderRadius: radiusStyle }"
      draggable="false"
    />
    <span v-if="showMoodBadge" class="mood-pill" :class="`mood-${mood}`">
      {{ moodBadgeText }}
    </span>
  </div>
</template>

<style scoped>
.sprite-standing {
  position: relative;
  display: inline-flex;
  align-items: flex-end;
  justify-content: center;
  flex-shrink: 0;
  user-select: none;
}
.standing-img {
  height: 100%;
  width: auto;
  max-width: 100%;
  object-fit: contain;
  object-position: bottom center;
  display: block;
  filter: drop-shadow(0 8px 18px rgba(45, 36, 26, 0.14));
}
.avatar-frame {
  position: relative;
  flex-shrink: 0;
  border: 2.5px solid rgba(255, 255, 255, 0.96);
  box-shadow: 0 6px 16px rgba(45, 36, 26, 0.12);
  overflow: visible;
}
.portrait-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 12%;
  display: block;
}
.mood-pill {
  position: absolute;
  bottom: -6px;
  right: -6px;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 9px;
  border-radius: 999px;
  background: #fffdf8;
  color: #3f362e;
  border: 1.5px solid rgba(145, 125, 102, 0.25);
  box-shadow: 0 3px 8px rgba(45, 36, 26, 0.1);
}
.standing-mood {
  bottom: 8px;
  right: 4px;
}
.mood-happy {
  background: #ecfdf5;
  color: #15803d;
}
.mood-tired {
  background: #fffbeb;
  color: #b45309;
}
.mood-determined {
  background: #eef2ff;
  color: #4338ca;
}
</style>
