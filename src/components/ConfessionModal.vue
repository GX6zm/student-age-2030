<script setup lang="ts">
import { computed, ref } from 'vue'
import { CLASSMATE_MAP } from '../data/characters'
import { getVindicateCost, getVindicateSuccessRate } from '../engine/studentAgeEngine'
import { useGameStore } from '../store/useGameStore'
import CharacterAvatar from './CharacterAvatar.vue'

const store = useGameStore()
const result = ref<{ done: boolean; success: boolean; message: string } | null>(null)

const targetId = computed(() => store.state.pendingConfessionId ?? 'lin_zhixia')
const mateDef = computed(() => CLASSMATE_MAP[targetId.value])
const mateState = computed(() => store.state.classmates[targetId.value])

const rate = computed(() => getVindicateSuccessRate(store.state, targetId.value))
const ratePct = computed(() => Math.round(rate.value * 100))
const cost = computed(() => getVindicateCost(rate.value))
const canAfford = computed(
  () =>
    store.state.vitals.mood >= cost.value.mood &&
    store.state.trust >= cost.value.trust
)
const isAvailable = computed(
  () => Boolean(mateDef.value?.canRomance) && !mateDef.value?.isPlaceholder
)

const attrLabel = computed(() => {
  const k = mateDef.value?.vindicateAttr
  return k === 'logic' ? '智力' : k === 'health' ? '体魄' : '情商'
})

function handleConfess(): void {
  if (!isAvailable.value) {
    result.value = {
      done: true,
      success: false,
      message: '该角色的专属剧情尚未完成，暂时无法表白。'
    }
    return
  }
  const res = store.submitConfession(targetId.value)
  result.value = {
    done: true,
    success: res.success,
    message: res.message
  }
}

function close(): void {
  store.closeConfession()
  result.value = null
}
</script>

<template>
  <div class="modal-backdrop">
    <div class="modal-panel confess-panel">
      <div class="tape-label modal-tape confess-tape">♥ 心意确认</div>
      <button type="button" class="icon-square confess-close" title="稍后再来" @click="close">
        ✕
      </button>

      <div class="confess-body">
        <header class="confess-head">
          <span class="confess-kicker">A LETTER OF HEART</span>
          <h2 class="confess-title">向 {{ mateDef?.name }} 正式表白</h2>
          <div class="confess-rule">
            <span class="confess-rule-line" />
            <span class="confess-rule-heart">♥</span>
            <span class="confess-rule-line" />
          </div>
          <span class="badge" :class="ratePct >= 70 ? 'badge-buff' : 'badge-warn'">
            {{ ratePct >= 70 ? '满怀期待 (≥70%)' : '鼓起勇气' }}
          </span>
        </header>

        <div class="confess-hero">
          <figure class="confess-photo">
            <span class="confess-photo-tape" />
            <div class="confess-photo-frame">
              <CharacterAvatar
                :character-id="targetId"
                :stage="store.currentStage"
                variant="standing"
                :size="200"
              />
            </div>
            <figcaption class="confess-photo-cap">
              <strong>{{ mateDef?.name }}</strong>
              <span>好感 {{ Math.round(mateState?.affinity ?? 0) }}</span>
            </figcaption>
          </figure>

          <div class="confess-info">
            <div class="rate-box">
              <div class="rate-top">
                <span class="label-cap">综合成功概率 · 上限 90%</span>
                <strong class="rate-num">{{ ratePct }}<small>%</small></strong>
              </div>
              <div class="progress-track rate-track">
                <div class="progress-fill rate-fill" :style="{ width: `${ratePct}%` }" />
              </div>
              <div class="rate-factors">
                影响因素：{{ attrLabel }} + 好感({{ Math.round(mateState?.affinity ?? 0) }})
                <span v-if="(mateState?.vindicateStoryBonus ?? 0) > 0">
                  + 剧情心动加成(+{{ Math.round((mateState?.vindicateStoryBonus ?? 0) * 100) }}%)
                </span>
              </div>
            </div>

            <div class="cost-box">
              <span class="label-cap">本次表白代价 · 成功率越高消耗越少</span>
              <div class="cost-chips">
                <span class="cost-chip">
                  心情 <b>{{ cost.mood }}</b>
                  <em>现有 {{ Math.round(store.state.vitals.mood) }}</em>
                </span>
                <span class="cost-chip">
                  信任 <b>{{ cost.trust }}</b>
                  <em>现有 {{ Math.round(store.state.trust) }}</em>
                </span>
              </div>
            </div>

            <div v-if="result" class="result-banner" :class="result.success ? 'win' : 'lose'">
              <span class="result-icon">{{ result.success ? '♥' : '…' }}</span>
              <span class="result-text">{{ result.message }}</span>
            </div>
            <div v-else-if="!isAvailable" class="result-banner lose">
              <span class="result-icon">…</span>
              <span class="result-text">该角色的专属剧情尚未完成，暂时无法表白。</span>
            </div>

            <div class="confess-actions">
              <template v-if="!result">
                <button type="button" class="btn" @click="close">暂且再等等</button>
                <button
                  type="button"
                  class="btn btn-primary confess-cta"
                  :disabled="!canAfford || !isAvailable"
                  @click="handleConfess"
                >
                  说出心意 ♥（{{ ratePct }}%）
                </button>
              </template>
              <button v-else type="button" class="btn btn-primary confess-cta" @click="close">
                确认返回
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.confess-panel {
  position: relative;
  width: min(840px, 100%);
  max-width: 840px;
  max-height: none;
  overflow: visible;
  padding: 32px 28px 24px;
  /* 表白保留自己的玫瑰纸面，不用全局木框位图 */
  border: 1.5px solid #cf9c94;
  border-image: none;
  background-color: #fdf3f2;
  background-image:
    repeating-linear-gradient(0deg, rgba(160, 110, 96, 0.035) 0 1px, transparent 1px 4px),
    radial-gradient(130% 110% at 16% 0%, #fffaf7 0%, #fdf0f2 46%, #f7dde5 100%);
  box-shadow:
    0 6px 0 rgba(150, 96, 86, 0.14),
    0 26px 52px rgba(60, 34, 30, 0.28),
    inset 0 0 0 3px rgba(255, 250, 246, 0.72),
    inset 0 0 0 6px rgba(207, 156, 148, 0.35);
}
.confess-panel::before {
  content: '♥';
  position: absolute;
  right: 18px;
  bottom: -28px;
  z-index: 0;
  font-family: var(--font-display);
  font-size: 168px;
  line-height: 1;
  color: rgba(206, 120, 144, 0.07);
  transform: rotate(10deg);
  pointer-events: none;
}
.confess-tape {
  background: linear-gradient(180deg, #fbe4e9, #f3c9d4 56%, #e3aabc);
  border-top-color: #fdf0f3;
  border-bottom-color: #cf93a3;
  color: #7a3d4d;
  letter-spacing: 0.08em;
}
.confess-close {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 6;
}
.confess-body {
  position: relative;
  z-index: 1;
  max-height: 76vh;
  overflow-y: auto;
  padding: 2px 2px 0;
}
.confess-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  margin-bottom: 16px;
  text-align: center;
}
.confess-kicker {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.42em;
  color: rgba(150, 84, 92, 0.55);
}
.confess-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(22px, 2.2vw, 28px);
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #7a3d4d;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.85);
}
.confess-rule {
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(320px, 70%);
  margin: 2px 0 3px;
}
.confess-rule-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(199, 137, 148, 0.55), transparent);
}
.confess-rule-heart {
  font-size: 11px;
  color: #c9788c;
  transform: translateY(-1px);
}
.confess-hero {
  display: flex;
  align-items: flex-start;
  gap: 22px;
}
.confess-photo {
  position: relative;
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin: 8px 6px 0 4px;
  padding: 10px 10px 8px;
  border-radius: 6px;
  background: #fffdf8;
  border: 1px solid rgba(185, 139, 87, 0.4);
  box-shadow:
    0 3px 0 rgba(120, 80, 50, 0.1),
    0 14px 26px rgba(80, 50, 35, 0.16);
  transform: rotate(-2deg);
  transition: transform 0.24s ease;
}
.confess-photo:hover {
  transform: rotate(-0.4deg) translateY(-2px);
}
.confess-photo-frame {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 160px;
  height: 210px;
  padding-bottom: 4px;
  border-radius: 3px;
  background:
    linear-gradient(180deg, rgba(255, 236, 238, 0.5), rgba(255, 245, 244, 0.2)),
    repeating-linear-gradient(0deg, rgba(205, 150, 160, 0.06) 0 1px, transparent 1px 14px),
    #fdf1f2;
}
.confess-photo-frame :deep(.sprite-standing) {
  max-width: 100%;
}
.confess-photo-tape {
  position: absolute;
  top: -11px;
  left: 50%;
  width: 78px;
  height: 22px;
  transform: translateX(-50%) rotate(-2.4deg);
  background: rgba(244, 214, 223, 0.92);
  border-left: 1px solid rgba(206, 154, 168, 0.35);
  border-right: 1px solid rgba(206, 154, 168, 0.35);
  box-shadow: 0 1px 3px rgba(120, 70, 80, 0.18);
}
.confess-photo-cap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  font-size: 11px;
  color: var(--ink-soft);
}
.confess-photo-cap strong {
  font-family: var(--font-display);
  font-size: 14px;
  letter-spacing: 0.08em;
  color: #7a3d4d;
}
.confess-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.rate-box {
  padding: 13px 15px;
  border-radius: 13px;
  border: 1px solid rgba(199, 137, 148, 0.5);
  background: linear-gradient(180deg, rgba(255, 252, 250, 0.94), rgba(252, 238, 240, 0.9));
  box-shadow: inset 0 0 0 3px rgba(255, 249, 247, 0.6);
}
.rate-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}
.rate-num {
  font-family: var(--font-display);
  font-size: 34px;
  font-weight: 700;
  line-height: 1;
  color: #b23a5b;
  font-variant-numeric: tabular-nums;
}
.rate-num small {
  font-size: 16px;
  margin-left: 1px;
}
.rate-track {
  margin-top: 7px;
  background: rgba(199, 137, 148, 0.2);
}
.rate-fill {
  background: linear-gradient(90deg, #f0a8b8, #d9688a);
}
.rate-factors {
  margin-top: 6px;
  font-size: 11px;
  line-height: 1.55;
  color: var(--ink-soft);
}
.cost-box {
  padding: 11px 14px;
  border-radius: 13px;
  border: 1px dashed rgba(185, 139, 87, 0.55);
  background: rgba(255, 252, 246, 0.66);
}
.cost-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;
}
.cost-chip {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(185, 139, 87, 0.45);
  background: rgba(255, 253, 246, 0.9);
  font-size: 11.5px;
  color: var(--ink);
}
.cost-chip b {
  color: #96322c;
  font-variant-numeric: tabular-nums;
}
.cost-chip em {
  font-style: normal;
  font-size: 10.5px;
  color: var(--ink-faint);
}
.result-banner {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 11px 13px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.6;
}
.result-icon {
  flex: 0 0 auto;
  font-size: 14px;
  line-height: 1.5;
}
.result-banner.win {
  color: #9f1239;
  border: 1.5px solid rgba(232, 143, 164, 0.85);
  background: linear-gradient(180deg, #fff1f3, #ffe4e6);
  box-shadow: inset 0 0 0 3px rgba(255, 250, 250, 0.6);
}
.result-banner.lose {
  color: var(--ink-soft);
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
}
.confess-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 2px;
}
.confess-cta {
  padding: 8px 22px;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.03em;
  color: #fff8f3;
  border: 1.5px solid #b95d76;
  background: linear-gradient(180deg, #e695aa, #cf6a85);
  box-shadow:
    0 2px 0 #a9556c,
    0 8px 18px rgba(164, 74, 99, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.35);
  text-shadow: 0 1px 0 rgba(120, 47, 66, 0.35);
  transition:
    background 0.18s ease,
    transform 0.16s ease,
    box-shadow 0.18s ease;
}
.confess-cta:hover:not(:disabled) {
  background: linear-gradient(180deg, #eea3b6, #d67490);
  transform: translateY(-1px);
  box-shadow:
    0 3px 0 #a9556c,
    0 12px 22px rgba(164, 74, 99, 0.32),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
}
.confess-cta:active:not(:disabled) {
  transform: translateY(0);
}
.confess-cta:disabled {
  opacity: 0.5;
  filter: saturate(0.65);
}
@media (max-width: 720px) {
  .confess-panel {
    padding: 28px 16px 18px;
  }
  .confess-hero {
    flex-direction: column;
    align-items: center;
  }
  .confess-info {
    width: 100%;
  }
  .confess-photo {
    margin-bottom: 4px;
  }
  .confess-actions {
    flex-wrap: wrap;
    justify-content: center;
  }
  .confess-body {
    max-height: 72vh;
  }
}
</style>
