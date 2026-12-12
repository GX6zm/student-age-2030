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
    : `${Math.max(12, Math.round(props.size * 0.16))}px`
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
  <!-- 半身透明立绘（无图像时显示精致留白剪影卡） -->
  <div
    v-if="variant === 'standing'"
    class="sprite-standing"
    :style="{ height: `${size}px` }"
  >
    <img
      v-if="spriteSrc"
      :src="spriteSrc"
      :alt="resolvedId"
      class="standing-img"
      draggable="false"
    />
    <div
      v-else
      class="standing-placeholder"
      :style="{
        height: `${Math.round(size * 0.92)}px`,
        width: `${Math.round(size * 0.48)}px`,
        borderColor: theme.accent,
        background: `linear-gradient(165deg, ${theme.bgTop} 0%, ${theme.bgBottom} 100%)`
      }"
    >
      <svg viewBox="0 0 80 120" class="sil-svg">
        <circle cx="40" cy="34" r="18" :fill="theme.accent" opacity="0.28" />
        <path d="M16 112 C16 74, 64 74, 64 112 Z" :fill="theme.accent" opacity="0.25" />
      </svg>
      <span class="sil-label">预留立绘位</span>
    </div>
    <span v-if="showMoodBadge" class="mood-pill standing-mood" :class="`mood-${mood}`">
      {{ moodBadgeText }}
    </span>
  </div>

  <!-- 头像缩略图 -->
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
      v-if="spriteSrc"
      :src="spriteSrc"
      :alt="resolvedId"
      class="portrait-img"
      :style="{ borderRadius: radiusStyle }"
      draggable="false"
    />
    <div v-else class="portrait-placeholder" :style="{ borderRadius: radiusStyle, color: theme.accent }">
      <span>?</span>
    </div>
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
  filter: drop-shadow(0 8px 16px rgba(45, 36, 26, 0.16));
}
.standing-placeholder {
  border: 2px dashed;
  border-radius: 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 6px 16px rgba(45, 36, 26, 0.08);
}
.sil-svg {
  width: 68%;
  height: auto;
}
.sil-label {
  font-size: 11px;
  font-weight: 800;
  color: var(--ink-soft);
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 253, 248, 0.9);
}
.avatar-frame {
  position: relative;
  flex-shrink: 0;
  border: 2px solid rgba(255, 255, 255, 0.96);
  box-shadow: 0 4px 12px rgba(45, 36, 26, 0.14);
  overflow: visible;
}
.portrait-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 8%;
  display: block;
}
.portrait-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 14px;
}
.mood-pill {
  position: absolute;
  bottom: -6px;
  right: -6px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.02em;
  padding: 2px 8px;
  border-radius: 999px;
  background: #fdf7e7;
  color: #5b4126;
  border: 1.5px solid #b98b57;
  box-shadow:
    0 2px 0 rgba(139, 94, 52, 0.22),
    0 4px 10px rgba(45, 36, 26, 0.14);
}
.standing-mood {
  bottom: 8px;
  right: 4px;
  transform: rotate(-3deg);
}
.mood-happy {
  background: #e8f4e4;
  color: #2f6b40;
}
.mood-tired {
  background: #f6eddc;
  color: #8a6a35;
}
.mood-determined {
  background: #e7eefa;
  color: #2f5382;
}
.mood-shock {
  background: #fbe9ee;
  color: #96322c;
}
</style>
