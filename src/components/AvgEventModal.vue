<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { CLASSMATE_MAP } from '../data/characters'
import { formatText } from '../data/dialogues'
import { evaluateCondition } from '../engine/conditionEval'
import { useGameStore } from '../store/useGameStore'
import type { EventChoice } from '../types/game'
import { resolveSceneLabel } from '../ui/sceneLabel'
import CharacterAvatar from './CharacterAvatar.vue'
import GameIcon from './GameIcon.vue'

const store = useGameStore()

const event = computed(() => store.pendingEvent)
const lineIndex = ref(0)
const displayedText = ref('')
const typingDone = ref(false)
let timer: ReturnType<typeof setInterval> | null = null

const currentLine = computed(() => event.value?.lines[lineIndex.value] ?? null)

/** 逐条分场：台词带 scene 时切换场景标签，否则沿用事件默认场景 */
const currentScene = computed(() =>
  resolveSceneLabel(event.value, event.value?.lines, lineIndex.value)
)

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
  <div v-if="event" class="vn-backdrop" @click="advanceDialogue">
    <div class="vn-stage">
      <header class="vn-head">
        <span v-if="event.routeChapter" class="tape-label vn-route-tape">
          专属个人线 · 第 {{ event.routeChapter }}/5 幕
        </span>
        <h2 class="vn-event-title">{{ event.title }}</h2>
        <div class="vn-scene-line">
          <span class="vn-scene-chip">
            <GameIcon name="sparkle" :size="12" />
            {{ currentScene }}
          </span>
        </div>
      </header>

      <div class="vn-progress-chip">
        <span class="vn-progress-label">剧情</span>
        {{ lineIndex + 1 }} / {{ event.lines.length }}
      </div>

      <div class="vn-center">
        <div class="vn-portrait-wrap">
          <span class="vn-portrait-glow" />
          <CharacterAvatar
            :character-id="speakerAvatar.characterId"
            :appearance="speakerAvatar.appearance"
            :gender="speakerAvatar.gender"
            :stage="store.currentStage"
            :mood="currentLine?.mood ?? 'normal'"
            variant="standing"
            :size="360"
          />
          <span class="vn-ground-shadow" />
        </div>

        <div v-if="isAtChoices" class="choice-stack vn-choice-stack" @click.stop>
          <button
            v-for="(ch, idx) in event.choices"
            :key="ch.id"
            type="button"
            class="choice-chip vn-choice"
            :disabled="!evaluateCondition(store.state, ch.condition)"
            @click="pickChoice(ch)"
          >
            <span class="vn-choice-no">{{ idx + 1 }}</span>
            <span class="vn-choice-body">
              <span class="vn-choice-label">{{ formatText(ch.label, store.state) }}</span>
              <span v-if="ch.hint" class="vn-choice-hint">{{ ch.hint }}</span>
            </span>
            <span class="vn-choice-mark">
              <GameIcon name="arrowRight" :size="13" />
            </span>
          </button>
        </div>
      </div>

      <div v-if="currentLine" class="vn-dialogue-zone">
        <div class="vn-box">
          <div
            class="vn-name-tab"
            :class="{ 'is-narrator': currentLine.speakerName === '旁白' }"
          >
            {{ currentLine.speakerName }}
          </div>
          <span class="vn-line-count">{{ lineIndex + 1 }} / {{ event.lines.length }}</span>
          <p class="vn-text">{{ displayedText }}</p>
          <div class="vn-hint">
            <template v-if="!isAtChoices">
              <span class="vn-hint-text">点击继续</span>
              <span class="vn-hint-dot">·</span>
              <kbd class="vn-key">空格</kbd>
            </template>
            <template v-else>
              <span class="vn-hint-text">点选你的回应</span>
              <span class="vn-hint-dot">·</span>
              <kbd class="vn-key">1 - {{ event.choices.length }}</kbd>
            </template>
          </div>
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
  overflow: hidden;
  background:
    radial-gradient(120% 92% at 50% 34%, rgba(26, 17, 9, 0.22) 0%, rgba(17, 11, 6, 0.62) 100%),
    linear-gradient(180deg, rgba(20, 13, 7, 0.74) 0%, rgba(20, 14, 8, 0.28) 32%, rgba(12, 8, 4, 0.74) 100%);
  /* 场景里也有同一角色立绘，重度模糊把它化成色块，避免"重影" */
  backdrop-filter: blur(14px) saturate(0.92) brightness(0.7);
  animation: vnFadeIn 0.22s ease-out both;
}
.vn-stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 20px 0;
}
.vn-head {
  position: relative;
  z-index: 3;
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
  animation: fadeUp 0.24s ease-out both;
}
.vn-route-tape {
  padding: 4px 18px;
  font-size: 13px;
}
.vn-event-title {
  margin: 2px 0 0;
  font-family: var(--font-display);
  font-size: clamp(21px, 2.1vw, 27px);
  font-weight: 700;
  letter-spacing: 0.12em;
  text-indent: 0.12em;
  color: #fff8ea;
  text-shadow:
    0 2px 0 rgba(50, 32, 16, 0.55),
    0 8px 22px rgba(16, 10, 5, 0.7);
}
.vn-scene-line {
  display: flex;
  align-items: center;
  gap: 10px;
}
.vn-scene-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 244, 222, 0.26);
  background: rgba(40, 27, 14, 0.42);
  color: #f9eeda;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  backdrop-filter: blur(8px);
  box-shadow: 0 2px 10px rgba(20, 12, 6, 0.3);
}
.vn-progress-chip {
  position: absolute;
  top: 18px;
  right: 22px;
  z-index: 4;
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 244, 222, 0.22);
  background: rgba(40, 27, 14, 0.42);
  color: rgba(255, 248, 236, 0.92);
  font-size: 11.5px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  backdrop-filter: blur(8px);
}
.vn-progress-label {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.18em;
  color: rgba(255, 238, 208, 0.6);
}
.vn-center {
  position: relative;
  z-index: 2;
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 14px;
}
.vn-portrait-wrap {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 0 30px;
  animation: vnPortraitIn 0.28s ease-out both;
}
.vn-portrait-glow {
  position: absolute;
  left: 50%;
  bottom: -60px;
  width: 420px;
  height: 420px;
  transform: translateX(-50%);
  pointer-events: none;
  background: radial-gradient(
    50% 50% at 50% 62%,
    rgba(255, 240, 205, 0.3) 0%,
    rgba(255, 225, 170, 0.1) 46%,
    rgba(255, 220, 160, 0) 72%
  );
  filter: blur(6px);
}
.vn-ground-shadow {
  position: absolute;
  left: 50%;
  bottom: -20px;
  width: min(420px, 96%);
  height: 44px;
  transform: translateX(-50%);
  border-radius: 50%;
  pointer-events: none;
  background: radial-gradient(
    closest-side,
    rgba(8, 5, 2, 0.64) 0%,
    rgba(8, 5, 2, 0.3) 55%,
    rgba(8, 5, 2, 0) 100%
  );
  filter: blur(3px);
}
.vn-choice-stack {
  position: relative;
  z-index: 4;
  width: min(680px, 92%);
  gap: 9px;
  padding: 2px 0;
  animation: fadeUp 0.22s ease-out both;
}
.vn-choice {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 11px 16px 11px 13px;
  border-radius: 13px;
  border: 1.5px solid rgba(185, 139, 87, 0.72);
  background: linear-gradient(180deg, rgba(255, 254, 248, 0.97), rgba(248, 238, 218, 0.97));
  backdrop-filter: blur(6px);
  box-shadow:
    0 2px 0 rgba(96, 66, 36, 0.14),
    0 10px 22px rgba(20, 12, 6, 0.24);
}
.vn-choice:hover:not(:disabled) {
  transform: translateY(-2px);
  border-color: var(--tan-deep);
  box-shadow:
    0 4px 0 rgba(96, 66, 36, 0.14),
    0 16px 30px rgba(20, 12, 6, 0.3);
}
.vn-choice-no {
  flex: 0 0 auto;
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  border: 1px solid rgba(185, 139, 87, 0.7);
  background: linear-gradient(180deg, #faebc6, #ecd096);
  color: #6a4a25;
  font-size: 12px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7);
}
.vn-choice-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  text-align: left;
}
.vn-choice-label {
  font-size: 13.5px;
  font-weight: 700;
  line-height: 1.5;
  color: var(--ink);
}
.vn-choice-hint {
  font-size: 11px;
  line-height: 1.45;
  color: var(--ink-soft);
}
.vn-choice-mark {
  flex: 0 0 auto;
  display: inline-flex;
  color: var(--ink-faint);
  transition:
    transform 0.16s ease,
    color 0.16s ease;
}
.vn-choice:hover:not(:disabled) .vn-choice-mark {
  transform: translateX(3px);
  color: var(--tan-deep);
}
.vn-dialogue-zone {
  position: relative;
  z-index: 3;
  flex: 0 0 auto;
  width: min(920px, 92vw);
  padding: 20px 0 16px;
  animation: vnBoxIn 0.26s ease-out both;
}
.vn-box {
  min-height: 132px;
  display: flex;
  flex-direction: column;
  padding: 22px 26px 14px;
  border-radius: 18px;
  border: 1.5px solid rgba(185, 139, 87, 0.62);
  background: linear-gradient(180deg, rgba(255, 254, 249, 0.95), rgba(251, 244, 230, 0.93));
  backdrop-filter: blur(10px) saturate(1.02);
  box-shadow:
    0 6px 0 rgba(90, 60, 30, 0.14),
    0 26px 54px rgba(16, 10, 5, 0.42),
    inset 0 0 0 3px rgba(255, 253, 246, 0.5);
}
.vn-name-tab {
  top: -15px;
  font-size: 14.5px;
  letter-spacing: 0.08em;
  white-space: nowrap;
}
.vn-name-tab.is-narrator {
  border-color: rgba(139, 117, 91, 0.55);
  background: linear-gradient(180deg, #f8f3e8, #e9dfd0);
  color: #6e6152;
}
.vn-line-count {
  position: absolute;
  top: 12px;
  right: 18px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  font-variant-numeric: tabular-nums;
  color: var(--ink-faint);
}
.vn-text {
  margin: 0;
  min-height: 56px;
  max-height: 34vh;
  overflow-y: auto;
  padding-right: 6px;
  font-size: 16px;
  line-height: 1.78;
  color: var(--ink);
}
.vn-hint {
  margin-top: auto;
  padding-top: 8px;
  font-size: 10.5px;
  letter-spacing: 0.04em;
}
.vn-hint-text {
  color: var(--ink-faint);
}
.vn-hint-dot {
  color: rgba(164, 138, 103, 0.7);
}
.vn-key {
  padding: 1px 6px;
  border: 1px solid rgba(185, 139, 87, 0.5);
  border-bottom-width: 2px;
  border-radius: 5px;
  background: rgba(255, 253, 246, 0.9);
  color: #7c6547;
  font-family: inherit;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.4;
}
@keyframes vnFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes vnPortraitIn {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@keyframes vnBoxIn {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@media (max-width: 720px) {
  .vn-stage {
    padding: 12px 10px 0;
  }
  .vn-event-title {
    font-size: 20px;
  }
  .vn-progress-chip {
    top: 10px;
    right: 10px;
  }
  .vn-dialogue-zone {
    width: 94vw;
  }
  .vn-box {
    padding: 20px 18px 12px;
  }
  .vn-text {
    font-size: 15px;
  }
  .vn-choice-stack {
    width: 100%;
  }
}
@media (max-height: 820px) {
  .vn-portrait-wrap :deep(.sprite-standing) {
    height: 240px !important;
  }
  .vn-box {
    min-height: 116px;
  }
}
</style>
