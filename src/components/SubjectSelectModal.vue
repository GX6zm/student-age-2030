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
    <div class="modal-panel select-panel">
      <div class="tape-label modal-tape">选科登记</div>

      <div class="select-sheet">
        <header class="select-head">
          <div class="select-head-copy">
            <span class="label-cap">新高考 · 3 + 1 + 2 选科登记表</span>
            <h2>
              <GameIcon name="sparkle" :size="19" />
              正式选科登记
            </h2>
            <p class="select-sub">
              {{ store.state.playerName }} · {{ store.schoolName }} · 高一选科分班
            </p>
          </div>
          <span class="select-stamp" aria-hidden="true">分班</span>
        </header>

        <div class="advisor-note">
          <GameIcon name="chat" :size="15" />
          <p>{{ recommendedHint }}</p>
        </div>

        <section class="sec">
          <div class="sec-head">
            <span class="step-mark">壹</span>
            <div class="sec-titles">
              <div class="sec-title">首选科目</div>
              <div class="small muted">二选一 · 按原始分计入总分</div>
            </div>
            <span class="badge badge-warn sec-badge">2 选 1</span>
          </div>
          <div class="pick-row primary-row">
            <button
              v-for="p in (['physics', 'history'] as PrimaryChoice[])"
              :key="p"
              type="button"
              :class="['pick-card', primary === p ? 'active' : '']"
              @click="primary = p"
            >
              <span class="pick-check">
                <GameIcon name="check" :size="12" />
              </span>
              <span class="pick-title">
                <span
                  class="subject-dot"
                  :style="{ background: SUBJECT_META[p].color }"
                />
                <strong>{{ SUBJECT_META[p].name }}</strong>
                <span class="pick-tag">首选</span>
              </span>
              <span class="pick-desc small muted">
                {{
                  p === 'physics'
                    ? '工科 / AI / 医学方向的基础门槛'
                    : '人文 / 法学 / 语言方向更稳的底盘'
                }}
              </span>
              <span class="pick-bar-row">
                <span class="progress-track">
                  <span
                    class="progress-fill"
                    :style="{
                      width: `${Math.min(100, store.state.subjects[p].mastery)}%`,
                      background: SUBJECT_META[p].color
                    }"
                  />
                </span>
                <span class="pick-meta">
                  {{ store.state.subjects[p].mastery.toFixed(0) }}%
                </span>
              </span>
            </button>
          </div>
        </section>

        <section class="sec">
          <div class="sec-head">
            <span class="step-mark">贰</span>
            <div class="sec-titles">
              <div class="sec-title">再选科目</div>
              <div class="small muted">四选二 · 按 30–100 等级赋分计入高考</div>
            </div>
            <span class="badge badge-warn sec-badge">4 选 2</span>
          </div>
          <div class="pick-row elective-row">
            <button
              v-for="el in electiveOptions"
              :key="el"
              type="button"
              :class="['pick-card', electives.includes(el) ? 'active' : '']"
              @click="toggleElective(el)"
            >
              <span class="pick-check">
                <GameIcon name="check" :size="12" />
              </span>
              <span class="pick-title">
                <span
                  class="subject-dot"
                  :style="{ background: SUBJECT_META[el].color }"
                />
                <strong>{{ SUBJECT_META[el].name }}</strong>
              </span>
              <span class="pick-bar-row">
                <span class="progress-track">
                  <span
                    class="progress-fill"
                    :style="{
                      width: `${Math.min(100, store.state.subjects[el].mastery)}%`,
                      background: SUBJECT_META[el].color
                    }"
                  />
                </span>
                <span class="pick-meta">
                  {{ store.state.subjects[el].mastery.toFixed(0) }}%
                </span>
              </span>
            </button>
          </div>
        </section>

        <div v-if="electives.length === 2" class="preview-box">
          <span class="preview-seal">组合档案</span>
          <div class="preview-top">
            <span class="combo-code">{{ comboMeta.code }}</span>
            <strong class="combo-name">{{ comboMeta.nickname }}</strong>
            <span class="badge badge-accent">
              专业覆盖率 {{ comboMeta.coveragePct }}%
            </span>
            <span class="badge badge-warn">
              赋分竞争：{{ comboMeta.competitionLevel }}
            </span>
          </div>
          <div class="preview-advice">
            <GameIcon name="book" :size="13" />
            <span>{{ comboMeta.advice }}</span>
          </div>
        </div>

        <footer class="select-footer">
          <span class="small muted">确认后组合将锁定至高考，请谨慎填写。</span>
          <button
            type="button"
            class="btn btn-primary"
            :disabled="electives.length !== 2"
            @click="confirm"
          >
            确认选科组合（锁定至高考）
            <GameIcon name="arrowRight" :size="15" />
          </button>
        </footer>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ============ 弹窗外壳 ============ */
.select-panel {
  max-width: 760px;
  display: flex;
  flex-direction: column;
  overflow: visible;
  padding: 22px 22px 18px;
}

.select-sheet {
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 4px 4px 2px;
}

/* ============ 档案抬头 ============ */
.select-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 12px;
}

.select-head-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.select-head h2 {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-display);
  font-size: 24px;
  letter-spacing: 0.04em;
  color: #52381c;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.8);
}

.select-sub {
  margin: 0;
  font-size: 12px;
  color: var(--ink-soft);
}

.select-stamp {
  flex-shrink: 0;
  width: 62px;
  height: 62px;
  display: grid;
  place-items: center;
  border: 2px solid rgba(150, 50, 44, 0.72);
  border-radius: 50%;
  color: #96322c;
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.06em;
  transform: rotate(-9deg);
  opacity: 0.88;
  box-shadow: inset 0 0 0 3px rgba(150, 50, 44, 0.14);
}

.advisor-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 12px;
  border: 1.5px dashed var(--border-warm);
  border-radius: 11px;
  background: linear-gradient(180deg, rgba(255, 253, 246, 0.92), rgba(248, 237, 214, 0.86));
  color: var(--ink);
}

.advisor-note p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.6;
}

/* ============ 分组 ============ */
.sec {
  margin-top: 14px;
}

.sec-head {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 9px;
}

.step-mark {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  border: 1.5px solid var(--wood);
  background: linear-gradient(180deg, #fffdf5, #f0d9ae);
  font-family: var(--font-display);
  font-size: 13px;
  font-weight: 700;
  color: #6a4a25;
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.16);
}

.sec-titles {
  display: flex;
  flex-direction: column;
  gap: 1px;
  flex: 1;
  min-width: 0;
}

.sec-title {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 700;
  color: #52381c;
  letter-spacing: 0.03em;
}

.sec-badge {
  flex-shrink: 0;
}

/* ============ 选择卡 ============ */
.pick-row {
  display: grid;
  gap: 9px;
}

.primary-row {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.elective-row {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.pick-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
  padding: 11px 12px 10px;
  text-align: left;
  border: 1.5px solid var(--border-warm);
  border-radius: 13px;
  background: linear-gradient(180deg, #fffdf6, #f7ecd9);
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.12);
  color: var(--ink);
  transition: transform 0.13s ease, box-shadow 0.13s ease, border-color 0.13s ease;
}

.pick-card:hover {
  transform: translateY(-2px);
  border-color: var(--tan-deep);
  box-shadow: 0 4px 0 rgba(122, 88, 52, 0.16), 0 12px 22px rgba(58, 40, 24, 0.16);
}

.pick-card.active {
  border-color: var(--accent);
  background: linear-gradient(180deg, var(--accent-soft), #fbf4e0);
  box-shadow:
    0 0 0 1px var(--accent),
    0 3px 0 rgba(122, 88, 52, 0.18),
    0 12px 22px rgba(58, 40, 24, 0.16);
}

/* 左上角打勾角标 */
.pick-check {
  position: absolute;
  top: -1.5px;
  left: -1.5px;
  width: 27px;
  height: 27px;
  display: none;
  place-items: center;
  border-radius: 12px 0 12px 0;
  background: var(--accent);
  color: #fffdf6;
  box-shadow: 0 2px 5px rgba(58, 40, 24, 0.24);
}

.pick-card.active .pick-check {
  display: grid;
}

.pick-title {
  display: flex;
  align-items: center;
  gap: 7px;
  padding-left: 2px;
  min-height: 20px;
}

.pick-card.active .pick-title {
  padding-left: 22px;
}

.subject-dot {
  flex-shrink: 0;
  width: 9px;
  height: 9px;
  border-radius: 3px;
  box-shadow: inset 0 0 0 1px rgba(80, 58, 35, 0.22);
}

.pick-title strong {
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: #4a331d;
}

.pick-tag {
  margin-left: auto;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--ink-faint);
}

.pick-desc {
  line-height: 1.5;
}

.pick-bar-row {
  display: flex;
  align-items: center;
  gap: 7px;
}

.pick-bar-row .progress-track {
  height: 6px;
  flex: 1;
  min-width: 0;
}

.pick-bar-row .progress-fill {
  display: block;
}

.pick-meta {
  font-size: 11.5px;
  font-weight: 800;
  color: #52381c;
  font-variant-numeric: tabular-nums;
  min-width: 34px;
  text-align: right;
}

/* ============ 组合档案预览 ============ */
.preview-box {
  position: relative;
  margin-top: 15px;
  padding: 13px 15px 12px;
  border: 1.5px solid var(--border-warm);
  border-radius: 14px;
  background:
    linear-gradient(180deg, rgba(255, 253, 246, 0.96), rgba(247, 236, 216, 0.9));
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.12);
}

.preview-seal {
  position: absolute;
  top: -10px;
  left: 16px;
  padding: 2px 12px;
  border: 1px solid rgba(150, 50, 44, 0.55);
  border-radius: 999px;
  background: #fbe9e7;
  color: #96322c;
  font-family: var(--font-display);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  transform: rotate(-2deg);
}

.preview-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
  margin-top: 4px;
}

.combo-code {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #52381c;
}

.combo-name {
  font-size: 14px;
  color: var(--ink);
}

.preview-advice {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--border-warm);
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--ink-soft);
}

/* ============ 底部 ============ */
.select-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
  padding-top: 13px;
  border-top: 1.5px dashed var(--border-warm);
}

@media (max-width: 720px) {
  .select-panel {
    padding: 20px 16px 14px;
  }

  .primary-row,
  .elective-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .select-footer {
    flex-direction: column;
    align-items: stretch;
    text-align: right;
  }
}
</style>
