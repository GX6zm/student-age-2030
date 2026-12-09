<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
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
  if (spId === 'mom' || spId === 'dad' || spId === 'teacher') {
    return { characterId: spId, appearance: undefined, gender: undefined }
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
    i += 4
    displayedText.value = full.slice(0, i)
    if (i >= full.length) {
      displayedText.value = full
      typingDone.value = true
      if (timer) clearInterval(timer)
    }
  }, 26)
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
  if (!evaluateCondition(store.state, choice.condition)) return
  store.chooseEventOption(choice)
}

function onKeyDown(e: KeyboardEvent): void {
  if (!event.value) return
  if (e.code === 'Space' || e.code === 'Enter') {
    if (!isAtChoices.value) {
      e.preventDefault()
      advanceDialogue()
    }
  } else if (isAtChoices.value && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
    const idx = Number(e.code.replace('Digit', '')) - 1
    const ch = event.value.choices[idx]
    if (ch && evaluateCondition(store.state, ch.condition)) {
      e.preventDefault()
      pickChoice(ch)
    }
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') window.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  if (typeof window !== 'undefined') window.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <div v-if="event" class="vn-backdrop">
    <div class="vn-stage">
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

      <div class="vn-center">
        <div class="vn-portrait-wrap">
          <CharacterAvatar
            :character-id="speakerAvatar.characterId"
            :appearance="speakerAvatar.appearance"
            :gender="speakerAvatar.gender"
            :stage="store.currentStage"
            :mood="currentLine?.mood ?? 'normal'"
            variant="standing"
            :size="295"
          />
        </div>

        <div v-if="isAtChoices" class="vn-choices">
          <button
            v-for="(ch, idx) in event.choices"
            :key="ch.id"
            type="button"
            class="vn-choice-btn"
            :disabled="!evaluateCondition(store.state, ch.condition)"
            @click="pickChoice(ch)"
          >
            <div class="vn-choice-label">[{{ idx + 1 }}] {{ formatText(ch.label, store.state) }}</div>
            <div v-if="ch.hint" class="small muted">{{ ch.hint }}</div>
          </button>
        </div>
      </div>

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
          <span>点击对话框或按空格继续</span>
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
  gap: 14px;
  animation: modalIn 0.2s ease-out;
}
.vn-top-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.vn-scene-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 13px;
  border-radius: 999px;
  background: #fcf8f0;
  border: 1.5px solid #8c735b;
  color: var(--accent-text);
  font-size: 12.5px;
  font-weight: 700;
}
.vn-route-pill {
  display: inline-flex;
  align-items: center;
  padding: 5px 13px;
  border-radius: 999px;
  background: linear-gradient(135deg, #d45b7a 0%, #d97236 100%);
  color: #fff;
  font-size: 12.5px;
  font-weight: 800;
}
.vn-title-pill {
  padding: 5px 14px;
  border-radius: 999px;
  background: #2c241e;
  color: #fcf8f0;
  font-size: 13px;
  font-weight: 700;
}
.vn-center {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.vn-portrait-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: -22px;
  z-index: 1;
}
.vn-choices {
  position: relative;
  z-index: 3;
  width: 100%;
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.vn-choice-btn {
  text-align: left;
  padding: 11px 15px;
  border-radius: 13px;
  border: 1.5px solid var(--border-ink);
  background: var(--paper);
  box-shadow: var(--shadow-card);
}
.vn-choice-btn:hover:not(:disabled) {
  border-color: var(--accent);
  background: #ffffff;
  transform: translateY(-2px);
}
.vn-choice-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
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
  padding: 22px 24px 16px;
  border-radius: 18px;
  background: var(--paper);
  border: 2px solid var(--border-ink);
  box-shadow: var(--shadow-float);
  cursor: pointer;
}
.vn-speaker-tab {
  position: absolute;
  top: -15px;
  left: 20px;
  padding: 4px 15px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
  font-size: 13.5px;
  font-weight: 800;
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
  min-height: 52px;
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
