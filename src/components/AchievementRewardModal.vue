<script setup lang="ts">
import { computed, ref } from 'vue'
import { ACH_INCENTIVES, WORLDVIEWS } from '../data/studentAgeRules'
import { useGameStore } from '../store/useGameStore'
import type { CoreAttrId } from '../types/game'

const store = useGameStore()
const limitTarget = ref<CoreAttrId>('logic')

const mode = computed(() =>
  store.state.pendingAchChoices && store.state.pendingAchChoices.length > 0
    ? 'ach'
    : 'worldview'
)

const achOptions = computed(() =>
  (store.state.pendingAchChoices ?? [])
    .map((id) => ACH_INCENTIVES.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a))
)
</script>

<template>
  <div class="modal-backdrop">
    <div class="modal-panel wide cert-panel">
      <div class="tape-label modal-tape cert-tape">
        {{ mode === 'ach' ? '★ 荣誉证书' : '✦ 信条证书' }}
      </div>

      <span class="cert-corner tl" />
      <span class="cert-corner tr" />
      <span class="cert-corner bl" />
      <span class="cert-corner br" />

      <div class="cert-body">
        <header class="cert-head">
          <span class="cert-eyebrow">CERTIFICATE OF GROWTH</span>
          <div class="cert-title-row">
            <span class="cert-orn">✦</span>
            <h2 class="cert-title">
              <template v-if="mode === 'ach'">成就晋升 · {{ store.achTitle }}</template>
              <template v-else>确立个人人生观</template>
            </h2>
            <span class="cert-orn">✦</span>
          </div>
          <span class="cert-sub">
            {{
              mode === 'ach'
                ? '三选一成长激励 · 永久生效'
                : '高中核心质变 · 随阅历同步升至 Lv.10'
            }}
          </span>
          <span class="cert-rule" />
        </header>

        <template v-if="mode === 'ach'">
          <div class="cert-toolbar">
            <p class="cert-note">
              选择一项永久流派特质。选择「沉思」满 3 次后将解锁「突破极限」（打破 Lv10
              上限冲击 1600 L级）！
            </p>
            <button
              type="button"
              class="btn cert-refresh"
              :disabled="store.state.vitals.mood < 12"
              @click="store.refreshAch()"
            >
              刷新选项 · -12 心情（现有 {{ Math.round(store.state.vitals.mood) }}）
            </button>
          </div>

          <div class="cert-cards cert-cards-3">
            <div v-for="(item, idx) in achOptions" :key="item.id" class="cert-card">
              <span class="cert-seal">{{ ['壹', '贰', '叁'][idx] ?? idx + 1 }}</span>
              <div class="cert-card-head">
                <span class="cert-card-badge">★</span>
                <strong class="cert-card-name">{{ item.name }}</strong>
              </div>
              <p class="cert-card-desc">{{ item.desc }}</p>

              <div v-if="item.id === 'inc_limit_break'" class="limit-picker">
                <span class="label-cap">选择突破方向</span>
                <div class="limit-btns">
                  <button
                    v-for="st in ([{ id: 'logic', label: '智力' }, { id: 'eq', label: '情商' }, { id: 'health', label: '体魄' }] as const)"
                    :key="st.id"
                    type="button"
                    class="btn limit-btn"
                    :class="limitTarget === st.id ? 'btn-primary' : ''"
                    @click="limitTarget = st.id"
                  >
                    {{ st.label }}
                  </button>
                </div>
              </div>

              <button
                type="button"
                class="btn btn-primary cert-card-btn"
                @click="store.pickAchIncentive(item.id, limitTarget)"
              >
                选定该项激励
              </button>
            </div>
          </div>
        </template>

        <template v-else>
          <p class="cert-note cert-note-center">
            随着高中视野与阅历展开，选定你今后前行的核心信条（随阅历同步升至 Lv.10）：
          </p>

          <div class="cert-cards cert-cards-2">
            <div v-for="(w, idx) in WORLDVIEWS" :key="w.id" class="cert-card worldview-card">
              <span class="cert-seal">{{ ['壹', '贰'][idx] ?? idx + 1 }}</span>
              <div class="cert-card-head">
                <strong class="cert-card-name">{{ w.name }}</strong>
                <span class="badge badge-accent">{{ w.subtitle }}</span>
              </div>
              <p class="cert-card-desc">{{ w.basePerk }}</p>
              <p class="cert-card-desc cert-card-desc-muted">{{ w.lvUpPerk }}</p>
              <button
                type="button"
                class="btn btn-primary cert-card-btn"
                @click="store.pickWorldview(w.id)"
              >
                确立【{{ w.name }}】
              </button>
            </div>
          </div>
        </template>

        <footer class="cert-foot">
          <div class="cert-foot-chips">
            <span class="cert-chip">
              ✦ {{ mode === 'ach' ? '三选一 · 永久生效' : '一生只确立一次' }}
            </span>
            <span class="cert-chip">
              ✦ {{ mode === 'ach' ? '可刷新选项' : '随阅历成长' }}
            </span>
            <span class="cert-chip">✦ 学生时代 2030</span>
          </div>
          <span class="cert-stamp">成长<br />见证</span>
        </footer>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cert-panel {
  position: relative;
  width: min(940px, 100%);
  max-width: 940px;
  max-height: none;
  overflow: visible;
  padding: 34px 30px 24px;
  border: 2px solid #c9a24f;
  background-color: var(--paper);
  background-image:
    repeating-linear-gradient(0deg, rgba(150, 112, 66, 0.035) 0 1px, transparent 1px 4px),
    radial-gradient(130% 100% at 18% 0%, #fffdf7 0%, #fbf3e3 52%, #f4e5c6 100%);
  box-shadow:
    0 4px 0 rgba(110, 78, 44, 0.2),
    0 26px 52px rgba(40, 28, 16, 0.3),
    inset 0 0 0 4px rgba(255, 252, 242, 0.8),
    inset 0 0 0 7px rgba(201, 162, 79, 0.45);
}
.cert-panel::before {
  content: '';
  position: absolute;
  inset: 10px;
  z-index: 0;
  border: 1.5px solid rgba(201, 162, 79, 0.55);
  border-radius: 13px;
  pointer-events: none;
}
.cert-panel::after {
  content: '';
  position: absolute;
  inset: 14px;
  z-index: 0;
  border: 1px dashed rgba(201, 162, 79, 0.32);
  border-radius: 10px;
  pointer-events: none;
}
.cert-tape {
  background: linear-gradient(180deg, #f7e3b5, #ecca86 55%, #dbb463);
  border-top-color: #fdf3da;
  border-bottom-color: #c39a4d;
  color: #6b4a1c;
  letter-spacing: 0.08em;
}
.cert-corner {
  position: absolute;
  z-index: 3;
  width: 24px;
  height: 24px;
  border: 0 solid rgba(169, 125, 48, 0.7);
  pointer-events: none;
}
.cert-corner.tl {
  top: 6px;
  left: 6px;
  border-top-width: 2.5px;
  border-left-width: 2.5px;
  border-top-left-radius: 7px;
}
.cert-corner.tr {
  top: 6px;
  right: 6px;
  border-top-width: 2.5px;
  border-right-width: 2.5px;
  border-top-right-radius: 7px;
}
.cert-corner.bl {
  bottom: 6px;
  left: 6px;
  border-bottom-width: 2.5px;
  border-left-width: 2.5px;
  border-bottom-left-radius: 7px;
}
.cert-corner.br {
  right: 6px;
  bottom: 6px;
  border-right-width: 2.5px;
  border-bottom-width: 2.5px;
  border-bottom-right-radius: 7px;
}
.cert-body {
  position: relative;
  z-index: 1;
  max-height: 76vh;
  overflow-y: auto;
  padding: 2px 4px;
}
.cert-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  margin-bottom: 14px;
  text-align: center;
}
.cert-eyebrow {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.46em;
  text-indent: 0.46em;
  color: rgba(139, 94, 52, 0.5);
}
.cert-title-row {
  display: flex;
  align-items: center;
  gap: 14px;
}
.cert-orn {
  color: #c9a24f;
  font-size: 12px;
  opacity: 0.9;
}
.cert-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(22px, 2.2vw, 28px);
  font-weight: 700;
  letter-spacing: 0.1em;
  text-indent: 0.1em;
  color: #5a3f1c;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.9);
}
.cert-sub {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--ink-soft);
}
.cert-rule {
  width: min(440px, 72%);
  height: 6px;
  margin-top: 3px;
  border-top: 1.5px solid rgba(201, 162, 79, 0.7);
  border-bottom: 1px solid rgba(201, 162, 79, 0.32);
}
.cert-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 13px;
}
.cert-note {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ink-soft);
}
.cert-note::before {
  content: '※ ';
  color: rgba(169, 125, 48, 0.75);
}
.cert-note-center {
  margin: 0 0 13px;
  text-align: center;
}
.cert-refresh {
  flex: 0 0 auto;
  padding: 6px 13px;
  font-size: 11.5px;
  white-space: nowrap;
}
.cert-cards {
  display: grid;
  gap: 14px;
  align-items: stretch;
}
.cert-cards-3 {
  grid-template-columns: repeat(3, 1fr);
}
.cert-cards-2 {
  grid-template-columns: repeat(2, 1fr);
}
.cert-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px 15px 14px;
  border-radius: 12px;
  border: 1.5px solid rgba(185, 139, 87, 0.5);
  background: linear-gradient(180deg, #fffdf6, #f8efdb);
  box-shadow:
    0 2px 0 rgba(122, 88, 52, 0.1),
    0 10px 20px rgba(58, 40, 24, 0.08);
  transition:
    transform 0.16s ease,
    border-color 0.16s ease,
    box-shadow 0.16s ease;
}
.cert-card::before {
  content: '';
  position: absolute;
  inset: 4px;
  border: 1px solid rgba(201, 162, 79, 0.22);
  border-radius: 8px;
  pointer-events: none;
}
.cert-card:hover {
  transform: translateY(-3px);
  border-color: rgba(169, 125, 48, 0.85);
  box-shadow:
    0 4px 0 rgba(122, 88, 52, 0.1),
    0 18px 30px rgba(58, 40, 24, 0.14);
}
.cert-seal {
  position: absolute;
  top: -11px;
  right: 12px;
  z-index: 2;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1.5px solid #a3763c;
  background: radial-gradient(circle at 35% 30%, #f9e5ae, #ddb164 68%, #bd8b36 100%);
  color: #6a4a1c;
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 700;
  box-shadow:
    0 2px 6px rgba(90, 60, 30, 0.25),
    inset 0 1px 0 rgba(255, 255, 255, 0.65);
}
.cert-card-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
}
.cert-card-badge {
  color: #c9a24f;
  font-size: 12px;
  line-height: 1;
}
.cert-card-name {
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #5a3f1c;
}
.cert-card-desc {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.65;
  color: var(--ink-soft);
}
.cert-card-desc-muted {
  opacity: 0.82;
}
.limit-picker {
  margin-top: 2px;
  padding-top: 8px;
  border-top: 1px dashed rgba(185, 139, 87, 0.45);
}
.limit-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 5px;
}
.limit-btn {
  padding: 3px 9px;
  font-size: 11px;
}
.cert-card-btn {
  margin-top: auto;
  align-self: stretch;
  padding: 7px 12px;
  font-size: 12.5px;
  font-weight: 800;
}
.cert-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1.5px dashed rgba(201, 162, 79, 0.5);
}
.cert-foot-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.cert-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 11px;
  border-radius: 999px;
  border: 1px solid rgba(201, 162, 79, 0.45);
  background: rgba(255, 251, 238, 0.75);
  color: #7a5a2c;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.07em;
}
.cert-stamp {
  flex: 0 0 auto;
  width: 46px;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px dashed rgba(184, 69, 63, 0.45);
  border-radius: 50%;
  color: rgba(184, 69, 63, 0.62);
  font-family: var(--font-display);
  font-size: 10px;
  line-height: 1.15;
  text-align: center;
  transform: rotate(-8deg);
}
@media (max-width: 860px) {
  .cert-panel {
    padding: 30px 18px 18px;
  }
  .cert-cards-3 {
    grid-template-columns: 1fr;
  }
  .cert-cards-2 {
    grid-template-columns: 1fr;
  }
  .cert-toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  .cert-refresh {
    align-self: flex-start;
  }
}
@media (max-width: 560px) {
  .cert-panel {
    padding: 26px 12px 14px;
  }
  .cert-body {
    max-height: 72vh;
  }
  .cert-foot {
    align-items: flex-start;
  }
}
</style>
