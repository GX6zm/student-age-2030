<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { CLASSMATE_MAP } from '../data/characters'
import { formatText } from '../data/dialogues'
import { evaluateCondition } from '../engine/conditionEval'
import { useGameStore } from '../store/useGameStore'
import type { EventChoice } from '../types/game'
import CharacterAvatar from './CharacterAvatar.vue'
import GameIcon from './GameIcon.vue'

const store = useGameStore()

const event = computed(() => store.pendingEvent)
const lineIndex = ref(0)
const displayedText = ref('')
const typingDone = ref(false)
let timer: ReturnType<typeof setInterval> | null = null

const currentLine = computed(() => event.value?.lines[lineIndex.value] ?? null)

const speakerAvatar = computed(() => {
  const spId = currentLine.value?.speakerId ?? event.value?.speakerId
  if (spId && CLASSMATE_MAP[spId]) {
    return {
      characterId: spId,
      appearance: CLASSMATE_MAP[spId].appearance,
      gender: undefined
    }
  }
  return {
    characterId: store.state.gender === 'boy' ? 'player_boy' : 'player_girl',
    appearance: undefined,
    gender: store.state.gender
  }
})

const formattedLineText = computed(() =>
  currentLine.value ? formatText(currentLine.value.text, store.state) : ''
)

function startTyping(full: string): void {
  if (timer) clearInterval(timer)
  if (store.perfMode === 'smooth') {
    displayedText.value = full
    typingDone.value = true
    return
  }
  displayedText.value = ''
  typingDone.value = false
  let i = 0
  timer = setInterval(() => {
    i += 3
    displayedText.value = full.slice(0, i)
    if (i >= full.length) {
      displayedText.value = full
      typingDone.value = true
      if (timer) clearInterval(timer)
    }
  }, 32)
}

watch(
  [event, lineIndex],
  () => {
    const text = formattedLineText.value
    if (text) startTyping(text)
  },
  { immediate: true }
)

watch(event, () => {
  lineIndex.value = 0
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

function advanceDialogue(): void {
  if (!event.value || !currentLine.value) return
  if (!typingDone.value) {
    if (timer) clearInterval(timer)
    displayedText.value = formattedLineText.value
    typingDone.value = true
    return
  }
  if (lineIndex.value + 1 < event.value.lines.length) {
    lineIndex.value += 1
  }
}

const isAtChoices = computed(
  () =>
    event.value !== null &&
    lineIndex.value >= event.value.lines.length - 1 &&
    typingDone.value
)

function pickChoice(choice: EventChoice): void {
  store.chooseEventOption(choice)
}
</script>

<template>
  <div v-if="event" class="vn-backdrop">
    <div class="vn-stage">
      <!-- 顶部场景名牌 -->
      <div class="vn-top-bar">
        <span v-if="event.routeChapter" class="vn-route-pill">
          专属个人线 · 第 {{ event.routeChapter }}/5 幕
        </span>
        <span class="vn-scene-pill">
          <GameIcon name="sparkle" :size="13" />
          {{ event.sceneTag }}
        </span>
        <span class="vn-title-pill">{{ event.title }}</span>
      </div>

      <!-- 中央立绘展示与抉择 -->
      <div class="vn-center">
        <div class="vn-portrait-wrap">
          <CharacterAvatar
            :character-id="speakerAvatar.characterId"
            :appearance="speakerAvatar.appearance"
            :gender="speakerAvatar.gender"
            :stage="store.currentStage"
            :mood="currentLine?.mood ?? 'normal'"
            variant="standing"
            :size="300"
          />
        </div>

        <div v-if="isAtChoices" class="vn-choices">
          <button
            v-for="ch in event.choices"
            :key="ch.id"
            type="button"
            class="vn-choice-btn"
            :disabled="!evaluateCondition(store.state, ch.condition)"
            @click="pickChoice(ch)"
          >
            <div class="vn-choice-label">{{ formatText(ch.label, store.state) }}</div>
            <div v-if="ch.hint" class="small muted">{{ ch.hint }}</div>
          </button>
        </div>
      </div>

      <!-- 底部视觉小说对话框 -->
      <div
        v-if="currentLine"
        class="vn-dialogue-card"
        @click="advanceDialogue"
      >
        <div class="vn-speaker-tab">
          {{ currentLine.speakerName }}
        </div>
        <div class="vn-progress">
          {{ lineIndex + 1 }} / {{ event.lines.length }}
        </div>
        <p class="vn-text">{{ displayedText }}</p>
        <div v-if="!isAtChoices" class="vn-next-hint">
          <span>点击对话框继续</span>
          <GameIcon name="arrowRight" :size="13" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vn-backdrop {
  position: fixed;
  inset: 0;
  z-index: 65;
  background: rgba(28, 22, 17, 0.56);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.vn-stage {
  width: 100%;
  max-width: 820px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  animation: modalIn 0.22s ease-out;
}
.vn-top-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.vn-scene-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 13px;
  border-radius: 999px;
  background: rgba(255, 253, 248, 0.92);
  color: var(--accent-text);
  font-size: 12.5px;
  font-weight: 700;
}
.vn-route-pill {
  display: inline-flex;
  align-items: center;
  padding: 5px 13px;
  border-radius: 999px;
  background: linear-gradient(135deg, #e11d48 0%, #f97316 100%);
  color: #fff;
  font-size: 12.5px;
  font-weight: 800;
  box-shadow: 0 4px 12px rgba(225, 29, 72, 0.28);
}
.vn-title-pill {
  padding: 5px 14px;
  border-radius: 999px;
  background: rgba(44, 38, 33, 0.78);
  color: #fffdf8;
  font-size: 13px;
  font-weight: 700;
}
.vn-center {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.vn-portrait-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: -24px;
  z-index: 1;
}
.vn-choices {
  position: relative;
  z-index: 3;
  width: 100%;
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.vn-choice-btn {
  text-align: left;
  padding: 12px 16px;
  border-radius: 14px;
  border: 1.5px solid var(--border-warm);
  background: rgba(255, 253, 248, 0.95);
  box-shadow: 0 8px 22px rgba(28, 22, 17, 0.16);
  transition: all 0.15s ease;
}
.vn-choice-btn:hover:not(:disabled) {
  border-color: var(--accent);
  background: #ffffff;
  transform: translateY(-2px);
}
.vn-choice-label {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 2px;
}
.vn-dialogue-card {
  position: relative;
  z-index: 2;
  padding: 24px 24px 18px;
  border-radius: 20px;
  background: rgba(255, 253, 248, 0.96);
  border: 1.5px solid var(--border-warm);
  box-shadow: var(--shadow-float);
  cursor: pointer;
}
.vn-speaker-tab {
  position: absolute;
  top: -15px;
  left: 20px;
  padding: 5px 16px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
  font-size: 13.5px;
  font-weight: 800;
  box-shadow: 0 4px 12px rgba(45, 36, 26, 0.18);
}
.vn-progress {
  position: absolute;
  top: 12px;
  right: 18px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ink-soft);
}
.vn-text {
  margin: 0;
  font-size: 15.5px;
  line-height: 1.7;
  color: var(--ink);
  min-height: 54px;
}
.vn-next-hint {
  margin-top: 8px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-text);
}
</style>
