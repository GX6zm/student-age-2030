<script setup lang="ts">
import { computed, ref } from 'vue'
import { SUBJECT_META, getSubjectComboMeta } from '../data/phases'
import { useGameStore } from '../store/useGameStore'
import type { ElectiveChoice, PrimaryChoice } from '../types/game'
import GameIcon from './GameIcon.vue'

const store = useGameStore()

const primary = ref<PrimaryChoice>('physics')
const electives = ref<ElectiveChoice[]>(['chemistry', 'biology'])

const electiveOptions: ElectiveChoice[] = [
  'chemistry',
  'biology',
  'politics',
  'geography'
]

function toggleElective(sub: ElectiveChoice): void {
  if (electives.value.includes(sub)) {
    electives.value = electives.value.filter((s) => s !== sub)
    return
  }
  if (electives.value.length >= 2) {
    electives.value = [electives.value[1], sub]
  } else {
    electives.value = [...electives.value, sub]
  }
}

const comboMeta = computed(() =>
  getSubjectComboMeta(primary.value, electives.value)
)

const recommendedHint = computed(() => {
  const phy = store.state.subjects.physics.mastery
  const his = store.state.subjects.history.mastery
  return phy >= his - 3
    ? `当前物理掌握度 (${phy.toFixed(0)}%) 具备竞争力，若考虑工科/AI/医学建议“物化”捆绑。`
    : `当前历史掌握度 (${his.toFixed(0)}%) 领先物理，可优先考虑“史政地”等偏文高赋分组合。`
})

function confirm(): void {
  store.submitSubjectSelection(primary.value, electives.value)
}
</script>

<template>
  <div class="modal-backdrop">
    <div class="modal-panel">
      <div class="modal-header">
        <h2>
          <GameIcon name="sparkle" :size="19" />
          新高考 3+1+2 正式选科
        </h2>
      </div>

      <p class="small muted">{{ recommendedHint }}</p>

      <div class="sec">
        <div class="sec-title">第一步：首选科目（二选一，按原始分计入总分）</div>
        <div class="pick-row">
          <button
            v-for="p in (['physics', 'history'] as PrimaryChoice[])"
            :key="p"
            type="button"
            :class="['pick-card', primary === p ? 'active' : '']"
            @click="primary = p"
          >
            <strong>{{ SUBJECT_META[p].name }}</strong>
            <span class="small muted">
              当前掌握度 {{ store.state.subjects[p].mastery.toFixed(0) }}%
            </span>
          </button>
        </div>
      </div>

      <div class="sec">
        <div class="sec-title">
          第二步：再选科目（四选二，按 30–100 等级赋分计入高考）
        </div>
        <div class="pick-row">
          <button
            v-for="el in electiveOptions"
            :key="el"
            type="button"
            :class="['pick-card', electives.includes(el) ? 'active' : '']"
            @click="toggleElective(el)"
          >
            <strong>{{ SUBJECT_META[el].name }}</strong>
            <span class="small muted">
              掌握度 {{ store.state.subjects[el].mastery.toFixed(0) }}%
            </span>
          </button>
        </div>
      </div>

      <div v-if="electives.length === 2" class="preview-box">
        <div class="preview-top">
          <strong>【{{ comboMeta.code }}】{{ comboMeta.nickname }}</strong>
          <span class="badge badge-accent">
            大学专业覆盖率 {{ comboMeta.coveragePct }}%
          </span>
          <span class="badge badge-warn">
            赋分竞争烈度：{{ comboMeta.competitionLevel }}
          </span>
        </div>
        <div class="small muted" style="margin-top: 6px">
          {{ comboMeta.advice }}
        </div>
      </div>

      <div style="margin-top: 18px; text-align: right">
        <button
          type="button"
          class="btn btn-primary"
          :disabled="electives.length !== 2"
          @click="confirm"
        >
          确认选科组合（锁定至高考）
          <GameIcon name="arrowRight" :size="15" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sec {
  margin-top: 14px;
}
.sec-title {
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 8px;
}
.pick-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
}
.pick-card {
  padding: 12px;
  border-radius: 14px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
}
.pick-card.active {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.preview-box {
  margin-top: 16px;
  padding: 14px;
  border-radius: 14px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
}
.preview-top {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
</style>
