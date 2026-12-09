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

const attrLabel = computed(() => {
  const k = mateDef.value?.vindicateAttr
  return k === 'logic' ? '智力' : k === 'health' ? '体魄' : '情商'
})

function handleConfess(): void {
  const res = store.submitConfession(targetId.value)
  result.value = {
    done: true,
    success: res.success,
    message: res.message
  }
}

function close(): void {
  store.state.pendingConfessionId = null
  result.value = null
}
</script>

<template>
  <div class="modal-backdrop">
    <div class="modal-panel">
      <div class="modal-header">
        <h2>♥ 向 {{ mateDef?.name }} 正式表白</h2>
        <span class="badge" :class="ratePct >= 70 ? 'badge-buff' : 'badge-warn'">
          {{ ratePct >= 70 ? '满怀期待 (≥70%)' : '鼓起勇气' }}
        </span>
      </div>

      <div class="confess-hero">
        <CharacterAvatar :character-id="targetId" :stage="store.currentStage" variant="standing" :size="200" />
        <div class="confess-info">
          <div class="rate-box notebook-card">
            <span class="small muted">综合成功概率（上限 90%）</span>
            <strong class="rate-num">{{ ratePct }}%</strong>
            <div class="small muted">
              影响因素：{{ attrLabel }} + 好感({{ Math.round(mateState?.affinity ?? 0) }})
              <span v-if="(mateState?.vindicateStoryBonus ?? 0) > 0">
                + 剧情心动加成(+{{ Math.round((mateState?.vindicateStoryBonus ?? 0) * 100) }}%)
              </span>
            </div>
          </div>

          <div class="cost-box">
            <div class="small">
              本次表白代价（成功率越高消耗越少）：
            </div>
            <div style="display: flex; gap: 10px; margin-top: 5px">
              <span class="badge badge-accent">消耗心情 {{ cost.mood }}（现有 {{ Math.round(store.state.vitals.mood) }}）</span>
              <span class="badge badge-accent">消耗信任 {{ cost.trust }}（现有 {{ Math.round(store.state.trust) }}）</span>
            </div>
          </div>

          <div v-if="result" class="result-banner" :class="result.success ? 'win' : 'lose'">
            {{ result.message }}
          </div>

          <div class="confess-actions">
            <template v-if="!result">
              <button type="button" class="btn" @click="close">
                暂且再等等
              </button>
              <button
                type="button"
                class="btn btn-primary"
                :disabled="!canAfford"
                @click="handleConfess"
              >
                说出心意 ♥（{{ ratePct }}%）
              </button>
            </template>
            <button v-else type="button" class="btn btn-primary" @click="close">
              确认返回
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.confess-hero {
  display: flex;
  gap: 20px;
  align-items: center;
}
@media (max-width: 640px) {
  .confess-hero {
    flex-direction: column;
  }
}
.confess-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.rate-box {
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.rate-num {
  font-size: 32px;
  color: #be123c;
}
.cost-box {
  padding: 10px 12px;
  border-radius: 11px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
}
.result-banner {
  padding: 10px 12px;
  border-radius: 11px;
  font-weight: 700;
  font-size: 13px;
}
.result-banner.win {
  background: #ffe4e6;
  color: #9f1239;
  border: 1.5px solid #fb7185;
}
.result-banner.lose {
  background: var(--paper-soft);
  border: 1.5px solid var(--border-warm);
}
.confess-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
