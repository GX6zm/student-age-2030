<script setup lang="ts">
import { computed } from 'vue'
import GameIcon from './GameIcon.vue'
import { objIcon } from '../ui/iconAssets'

/**
 * 手绘物件图标 + 线性图标兜底。
 * - `chip`：外面套一枚小纸片底托（拉平各图标体量、也给白物件托底）
 * - `fallback`：没有 obj-* 素材时改用 GameIcon 的哪个名字
 */
const props = withDefaults(
  defineProps<{
    name: string
    size?: number
    chip?: boolean
    fallback?: string
    title?: string
  }>(),
  { size: 22, chip: false, fallback: undefined, title: undefined }
)

const src = computed(() => objIcon(props.name))
const fallbackName = computed(() => props.fallback ?? props.name)
const chipBox = computed(() => props.size + (props.size >= 30 ? 12 : 10))
</script>

<template>
  <span
    v-if="chip"
    class="ui-icon-chip"
    :style="{ width: chipBox + 'px', height: chipBox + 'px' }"
    :title="title"
  >
    <img v-if="src" :src="src" :width="size" :height="size" alt="" />
    <GameIcon v-else :name="fallbackName" :size="Math.round(size * 0.64)" />
  </span>
  <img
    v-else-if="src"
    :src="src"
    :width="size"
    :height="size"
    class="ui-icon-img"
    alt=""
    :title="title"
  />
  <GameIcon v-else :name="fallbackName" :size="size" />
</template>
