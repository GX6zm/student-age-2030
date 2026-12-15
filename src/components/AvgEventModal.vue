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
const dialogueHidden = ref(false)
const showLog = ref(false)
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

/** 对话日志：展示当前事件中已经读到（含当前句）的全部台词 */
const readLines = computed(() => {
  if (!event.value) return []
  return event.value.lines.slice(0, lineIndex.value + 1).map((line, i) => ({
    key: i,
    speakerName: line.speakerName,
    narrator: line.speakerName === '旁白',
    text: formatText(line.text, store.state)
  }))
})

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
  dialogueHidden.value = false
  showLog.value = false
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
  if (e.code === 'Escape' && showLog.value) {
    e.preventDefault()
    showLog.value = false
    return
  }
  if (e.code === 'KeyL') {
    e.preventDefault()
    showLog.value = !showLog.value
    return
  }
  if (showLog.value) return
  if (e.code === 'KeyH') {
    e.preventDefault()
    dialogueHidden.value = !dialogueHidden.value
    return
  }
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

      <div class="vn-quickbar" @click.stop>
        <button
          type="button"
          class="vn-quick-btn"
          :class="{ active: dialogueHidden }"
          :title="dialogueHidden ? '显示对话 (H)' : '隐藏对话 (H)'"
          @click="dialogueHidden = !dialogueHidden"
        >
          <GameIcon :name="dialogueHidden ? 'eyeOff' : 'eye'" :size="13" />
          {{ dialogueHidden ? '显示对话' : '隐藏对话' }}
        </button>
        <button
          type="button"
          class="vn-quick-btn"
          :class="{ active: showLog }"
          title="对话日志 (L)"
          @click="showLog = true"
        >
          <GameIcon name="book" :size="13" />
          日志
        </button>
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

      <div v-if="currentLine && !dialogueHidden" class="vn-dialogue-zone">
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

      <button
        v-if="dialogueHidden && currentLine && !isAtChoices"
        type="button"
        class="vn-hidden-hint"
        @click.stop="dialogueHidden = false"
      >
        <GameIcon name="eyeOff" :size="14" />
        对话已隐藏 · 点击画面继续 · <kbd class="vn-key">H</kbd> 显示
      </button>
    </div>

    <div v-if="showLog" class="vn-log-mask" @click.self="showLog = false">
      <section class="vn-log-panel" role="dialog" aria-modal="true" aria-label="对话日志" @click.stop>
        <header class="vn-log-head">
          <div class="vn-log-title-wrap">
            <h3 class="vn-log-title">
              <GameIcon name="book" :size="17" />
              对话日志
            </h3>
            <span class="vn-log-sub">{{ event.title }}</span>
          </div>
          <button type="button" class="vn-log-close" title="关闭日志 (Esc)" @click="showLog = false">
            ✕
          </button>
        </header>
        <div class="vn-log-list">
          <div
            v-for="row in readLines"
            :key="row.key"
            class="vn-log-row"
            :class="{ narrator: row.narrator }"
          >
            <span class="vn-log-speaker">{{ row.speakerName }}</span>
            <p class="vn-log-text">{{ row.text }}</p>
          </div>
        </div>
        <footer class="vn-log-foot">
          已读 {{ readLines.length }} / {{ event.lines.length }} 句 · 点击空白处或按 Esc 关闭
        </footer>
      </section>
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
    radial-gradient(120% 92% at 50% 34%, rgba(26, 17, 9, 0.1) 0%, rgba(17, 11, 6, 0.46) 100%),
    linear-gradient(180deg, rgba(20, 13, 7, 0.56) 0%, rgba(20, 14, 8, 0.16) 30%, rgba(12, 8, 4, 0.58) 100%);
  /* 保留场景轮廓，仅做轻度压暗；避免把背景糊成纯色块 */
  backdrop-filter: blur(5px) saturate(0.96) brightness(0.8);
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
  z-index: 6;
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

/* 快捷条：隐藏对话 / 日志 */
.vn-quickbar {
  position: absolute;
  top: 54px;
  right: 22px;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 7px;
  animation: fadeUp 0.26s ease-out both;
}
.vn-quick-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1.5px solid rgba(120, 86, 50, 0.55);
  background: linear-gradient(180deg, rgba(255, 252, 243, 0.96), rgba(248, 238, 218, 0.94));
  color: #5a3c20;
  font-family: inherit;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.02em;
  cursor: pointer;
  box-shadow:
    0 2px 0 rgba(120, 86, 50, 0.22),
    0 8px 20px rgba(16, 10, 5, 0.28);
  transition:
    transform 0.15s ease,
    background 0.15s ease,
    color 0.15s ease;
}
.vn-quick-btn:hover {
  transform: translateY(-1px);
  background: #fffdf7;
}
.vn-quick-btn.active {
  background: linear-gradient(180deg, #4b3724, #362619);
  border-color: #7a5836;
  color: #fdf4e0;
}
.vn-hidden-hint {
  position: relative;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0 auto 26px;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid rgba(255, 244, 222, 0.24);
  background: rgba(40, 27, 14, 0.5);
  color: #f9eeda;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  cursor: pointer;
  backdrop-filter: blur(8px);
}
.vn-hidden-hint:hover {
  background: rgba(40, 27, 14, 0.68);
}

/* 对话日志弹层 */
.vn-log-mask {
  position: absolute;
  inset: 0;
  z-index: 12;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(18, 12, 6, 0.56);
  backdrop-filter: blur(4px);
  animation: vnFadeIn 0.16s ease-out both;
}
.vn-log-panel {
  width: min(640px, 94vw);
  max-height: min(76vh, 660px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 16px;
  border: 1.5px solid rgba(185, 139, 87, 0.72);
  background:
    url('../assets/ui/paper-grain.png') 0 0 / 380px repeat,
    linear-gradient(180deg, #fffdf7, #f7efdf);
  box-shadow:
    0 5px 0 rgba(90, 60, 30, 0.18),
    0 28px 60px rgba(10, 6, 3, 0.5);
  animation: fadeUp 0.2s ease-out both;
}
.vn-log-head {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px 11px;
  border-bottom: 1.5px dashed var(--border-warm);
}
.vn-log-title-wrap {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.vn-log-title {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 7px;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #52381c;
}
.vn-log-sub {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11.5px;
  color: var(--ink-soft);
}
.vn-log-close {
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  border: 1.5px solid rgba(120, 86, 50, 0.45);
  background: rgba(255, 252, 243, 0.9);
  color: #6b5134;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
}
.vn-log-close:hover {
  background: #fff;
  color: #3f2c18;
}
.vn-log-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 13px 18px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.vn-log-row {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 8px 11px;
  border-radius: 9px;
  border-left: 3px solid rgba(185, 139, 87, 0.55);
  background: rgba(255, 255, 252, 0.72);
}
.vn-log-row.narrator {
  border-left-color: rgba(139, 117, 91, 0.4);
  background: rgba(247, 241, 229, 0.7);
}
.vn-log-speaker {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #9a6a2c;
}
.vn-log-row.narrator .vn-log-speaker {
  color: #7d6d58;
}
.vn-log-text {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.72;
  color: #40332a;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.vn-log-foot {
  flex: 0 0 auto;
  padding: 9px 18px 12px;
  border-top: 1px dashed rgba(185, 139, 87, 0.32);
  text-align: center;
  font-size: 10.5px;
  letter-spacing: 0.03em;
  color: var(--ink-faint);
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
  .vn-quickbar {
    top: 44px;
    right: 10px;
    gap: 5px;
  }
  .vn-quick-btn {
    padding: 5px 9px;
    font-size: 11px;
  }
  .vn-log-mask {
    padding: 12px;
  }
  .vn-log-panel {
    max-height: 82vh;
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
