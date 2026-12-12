<script setup lang="ts">
import { computed, ref } from 'vue'
import { NEGOTIATION_TARGETS, type NegotiationTargetDef } from '../data/studentAgeRules'
import {
  SUIT_META,
  createNegotiationBattle,
  getNegotiationTargetCost,
  playNegotiationCard,
  playNegotiationSkill,
  type NegotiationState
} from '../engine/negotiationEngine'
import { useGameStore } from '../store/useGameStore'
import CharacterAvatar from './CharacterAvatar.vue'

const store = useGameStore()
const battle = ref<NegotiationState | null>(null)
const outcomeSummary = ref<string | null>(null)

function getCurrentLv(id: NegotiationTargetDef['id']): number {
  const nl = store.state.negotiationLevels
  if (id === 'allowance') return nl.allowance
  if (id === 'sleep') return nl.sleep
  if (id === 'praise') return nl.praise
  return nl.gearSubsidy ? 1 : 0
}

function startBattle(target: NegotiationTargetDef): void {
  const cost = getNegotiationTargetCost(store.state, target.id)
  if (store.state.trust < cost) {
    return
  }
  outcomeSummary.value = null
  battle.value = createNegotiationBattle(store.state, target.id)
}

function chooseCard(cardId: string): void {
  if (!battle.value || battle.value.finished) return
  playNegotiationCard(battle.value, store.state, cardId)
  if (battle.value.finished) {
    outcomeSummary.value = store.finishNegotiation(
      battle.value.targetId,
      battle.value.won,
      battle.value.trustCost
    )
  }
}

function useSkill(skill: 'double' | 'shield' | 'boost'): void {
  if (!battle.value || battle.value.finished) return
  playNegotiationSkill(battle.value, store.state, skill)
}

const currentTargetName = computed(
  () => NEGOTIATION_TARGETS.find((t) => t.id === battle.value?.targetId)?.name ?? ''
)

/** 仅用于比分进度条展示 */
const scorePercent = computed(() => {
  if (!battle.value) return 50
  const total = battle.value.playerScore + battle.value.parentScore
  if (total <= 0) return 50
  return Math.round((battle.value.playerScore / total) * 100)
})
</script>

<template>
  <div class="modal-backdrop" @click.self="store.activeDrawer = null">
    <div class="modal-panel wide neg-panel">
      <div class="tape-label modal-tape">家庭议事</div>
      <button
        type="button"
        class="icon-square neg-close"
        title="关闭"
        aria-label="关闭家庭议事"
        @click="store.activeDrawer = null"
      >
        ✕
      </button>

      <div class="modal-header neg-head">
        <h2>家庭议事 · 与爸妈理性交涉</h2>
        <div class="neg-head-side">
          <span class="res-chip neg-res">
            <span class="res-k">信任</span>
            <b>{{ Math.round(store.state.trust) }}</b>
          </span>
          <span class="res-chip neg-res">
            <span class="res-k">策略点</span>
            <b>{{ Math.floor(store.state.strategyPoints) }}</b>
          </span>
        </div>
      </div>

      <div class="neg-body">
        <!-- 选择议题界面 -->
        <div v-if="!battle" class="neg-select">
          <div class="neg-intro">
            <div class="neg-host">
              <span class="host-cap">议事对象</span>
              <div class="host-portrait">
                <CharacterAvatar
                  character-id="mom"
                  :stage="store.currentStage"
                  variant="standing"
                  :size="172"
                />
                <span class="host-plate">妈妈 · 家庭代表</span>
              </div>
              <div class="host-note small muted">客厅 · 茶几上的家庭会议</div>
            </div>

            <div class="neg-main">
              <div class="vn-box neg-brief">
                <div class="vn-name-tab">交涉规则</div>
                <p class="vn-text brief-text">
                  用平时积累的<strong>「信任」</strong>发起 3 轮卡牌博弈。三角形克制：
                  <strong>讲逻辑(智力) &gt; 动之以情(情商) &gt; 展自律(体魄) &gt; 讲逻辑</strong>。
                </p>
                <div class="vn-hint">— 每一次交涉，都是一场家庭小会议</div>
              </div>

              <div
                v-if="(store.state.negotiationLoseStreak ?? 0) > 0"
                class="badge badge-buff neg-streak"
              >
                连败保护生效中：当前所有议事消耗信任减半！
              </div>

              <div class="targets-grid">
                <div v-for="t in NEGOTIATION_TARGETS" :key="t.id" class="target-card">
                  <div class="t-head">
                    <strong>{{ t.name }}</strong>
                    <span class="badge badge-accent">
                      Lv.{{ getCurrentLv(t.id) }}/{{ t.maxLevel }}
                    </span>
                  </div>
                  <div class="t-desc small muted">{{ t.desc }}</div>
                  <div class="t-reward small">{{ t.rewardHint }}</div>
                  <div class="t-foot">
                    <button
                      type="button"
                      class="btn btn-primary t-btn"
                      :disabled="
                        getCurrentLv(t.id) >= t.maxLevel ||
                        store.state.trust < getNegotiationTargetCost(store.state, t.id)
                      "
                      @click="startBattle(t)"
                    >
                      {{
                        getCurrentLv(t.id) >= t.maxLevel
                          ? '已达满级'
                          : `发起交涉（耗 ${getNegotiationTargetCost(store.state, t.id)} 信任）`
                      }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 3 轮对战桌面 -->
        <div v-else class="battle-board">
          <div class="score-strip">
            <div class="score-line">
              <span class="score-topic">
                议题 · <strong>{{ currentTargetName }}</strong>
              </span>
              <span class="badge badge-accent">第 {{ battle.round }} / 3 轮</span>
              <span class="score-num">
                我 <b>{{ battle.playerScore }}</b>
                <span class="score-colon">:</span>
                <b>{{ battle.parentScore }}</b> 爸妈
              </span>
            </div>
            <div class="progress-track score-track">
              <div class="progress-fill score-fill" :style="{ width: `${scorePercent}%` }" />
            </div>
          </div>

          <div class="arena">
            <div class="opponent-side">
              <div class="opponent-avatar">
                <CharacterAvatar
                  character-id="mom"
                  :stage="store.currentStage"
                  :size="70"
                  rounded="circle"
                />
              </div>
              <div class="p-card">
                <div class="label-cap">对方出招倾向</div>
                <strong class="p-suit">{{ SUIT_META[battle.parentPreview.suit].name }}</strong>
                <span class="pow">气场 {{ battle.parentPreview.power }}</span>
                <span class="small muted p-hint">
                  {{ SUIT_META[battle.parentPreview.suit].hint }}
                </span>
              </div>
            </div>

            <div v-if="!battle.finished" class="skills-bar">
              <span class="label-cap">策略战术</span>
              <button type="button" class="skill-chip" @click="useSkill('double')">
                <span class="skill-name">以退为进</span>
                <span class="skill-note">12点 · 胜场×2</span>
              </button>
              <button type="button" class="skill-chip" @click="useSkill('shield')">
                <span class="skill-name">倾听缓冲</span>
                <span class="skill-note">10点 · 免失分</span>
              </button>
              <button type="button" class="skill-chip" @click="useSkill('boost')">
                <span class="skill-name">气势如虹</span>
                <span class="skill-note">14点 · 全牌+2</span>
              </button>
            </div>

            <div v-if="!battle.finished" class="hand-row">
              <button
                v-for="c in battle.playerHand"
                :key="c.id"
                type="button"
                class="hand-card"
                :style="{ borderTopColor: SUIT_META[c.suit].color }"
                @click="chooseCard(c.id)"
              >
                <span class="hand-suit">{{ SUIT_META[c.suit].name }}</span>
                <strong class="hand-label">{{ c.label }}</strong>
                <span class="pow">说服力 {{ c.power }}</span>
                <span class="small muted hand-hint">{{ SUIT_META[c.suit].hint }}</span>
              </button>
            </div>

            <div v-else class="outcome-box">
              <span class="tape-label outcome-tape">交涉结果</span>
              <strong class="outcome-text">{{ outcomeSummary }}</strong>
              <div class="outcome-actions">
                <button type="button" class="btn" @click="battle = null">
                  返回议题列表
                </button>
                <button
                  type="button"
                  class="btn btn-primary"
                  @click="store.activeDrawer = null"
                >
                  确认关闭
                </button>
              </div>
            </div>

            <div class="battle-log">
              <div class="label-cap">交涉记录</div>
              <div v-for="(l, i) in battle.log.slice(0, 4)" :key="i" class="small log-line">
                • {{ l }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.neg-panel {
  display: flex;
  flex-direction: column;
  overflow: visible;
}

.neg-close {
  position: absolute;
  top: 13px;
  right: 13px;
  z-index: 4;
}

.neg-head {
  padding-right: 36px;
}

.neg-head-side {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.neg-res {
  padding: 3px 10px;
  font-size: 12px;
}

.neg-res b {
  font-size: 14px;
  color: #52381c;
}

.neg-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 2px 4px 2px 2px;
}

/* ---------- 议题选择 ---------- */
.neg-intro {
  display: flex;
  gap: 18px;
  align-items: flex-start;
}

.neg-host {
  flex-shrink: 0;
  width: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.host-cap {
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.16em;
  color: var(--ink-faint);
  text-transform: uppercase;
}

.host-portrait {
  position: relative;
  width: 100%;
  min-height: 196px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  border-radius: 14px;
  border: 1.5px solid var(--border-warm);
  background:
    radial-gradient(120% 90% at 50% 10%, rgba(255, 253, 246, 0.96), rgba(246, 232, 203, 0.7) 72%, rgba(232, 213, 178, 0.58));
  box-shadow: var(--shadow-card);
  overflow: hidden;
}

.host-portrait::after {
  content: '';
  position: absolute;
  inset: 5px;
  border: 1px dashed rgba(185, 139, 87, 0.4);
  border-radius: 10px;
  pointer-events: none;
}

.host-plate {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%) rotate(-1.2deg);
  padding: 2px 12px;
  border-radius: 999px;
  border: 1.5px solid var(--wood);
  background: linear-gradient(180deg, #fffdf5, #f3e3c4);
  font-family: var(--font-display);
  font-size: 12.5px;
  font-weight: 800;
  color: #5a3f22;
  box-shadow: 0 2px 6px rgba(90, 60, 30, 0.2);
  white-space: nowrap;
}

.host-note {
  font-size: 10.5px;
  text-align: center;
  line-height: 1.5;
}

.neg-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.neg-brief {
  cursor: default;
  padding: 17px 20px 11px;
}

.brief-text {
  font-size: 14px;
  line-height: 1.7;
  min-height: 40px;
}

.neg-streak {
  align-self: flex-start;
}

.targets-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.target-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px 12px;
  border-radius: 12px;
  border: 1.5px solid var(--border-warm);
  background: linear-gradient(180deg, #fffdf6 0%, #fbf1db 70%, #f5e6c6 100%);
  box-shadow: var(--shadow-card);
}

.t-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.t-head strong {
  font-family: var(--font-display);
  font-size: 16px;
  color: #4a3016;
}

.t-desc {
  line-height: 1.5;
}

.t-reward {
  font-size: 11px;
  font-weight: 700;
  line-height: 1.45;
  color: #2e6f56;
}

.t-foot {
  margin-top: auto;
  padding-top: 8px;
}

.t-btn {
  width: 100%;
  padding: 5px 10px;
  font-size: 12px;
}

/* ---------- 对战桌面 ---------- */
.score-strip {
  padding: 9px 13px 11px;
  margin-bottom: 12px;
  border-radius: 12px;
  border: 1.5px solid var(--border-warm);
  background: linear-gradient(180deg, #fffdf6, #f9edd7);
  box-shadow: var(--shadow-card);
}

.score-line {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 7px;
}

.score-topic {
  font-size: 12.5px;
  color: var(--ink-soft);
  font-weight: 700;
}

.score-topic strong {
  font-family: var(--font-display);
  font-size: 15.5px;
  color: #4a3016;
}

.score-num {
  margin-left: auto;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-soft);
}

.score-num b {
  font-family: var(--font-display);
  font-size: 19px;
  color: var(--accent-text);
}

.score-colon {
  margin: 0 3px;
  color: var(--ink-faint);
}

.score-track {
  height: 8px;
}

.score-fill {
  background: linear-gradient(90deg, var(--tan-deep), var(--accent));
}

.arena {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.opponent-side {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}

.opponent-avatar {
  padding: 3px;
  border-radius: 999px;
  background: linear-gradient(180deg, #fffdf6, #f3e3c4);
  border: 1.5px solid var(--wood);
  box-shadow: var(--shadow-card);
}

.p-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 18px 9px;
  border-radius: 12px;
  border: 1.5px solid var(--border-warm);
  background: linear-gradient(180deg, #fffdf6, #f8ecd5);
  box-shadow: var(--shadow-card);
}

.p-suit {
  font-family: var(--font-display);
  font-size: 18px;
  color: #52381c;
}

.p-hint {
  font-size: 10.5px;
}

.pow {
  font-size: 15px;
  font-weight: 800;
  color: var(--accent-text);
}

.skills-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 7px;
}

.skill-chip {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  padding: 4px 11px;
  border-radius: 999px;
  border: 1.5px solid var(--border-ink);
  background: linear-gradient(180deg, #fffdf6, #f5e6c6);
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.18);
  color: var(--ink);
  transition: transform 0.12s ease, border-color 0.12s ease;
}

.skill-chip:hover {
  transform: translateY(-1px);
  border-color: var(--wood-dark);
}

.skill-name {
  font-size: 12px;
  font-weight: 800;
}

.skill-note {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--accent-text);
}

.hand-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.hand-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  text-align: center;
  padding: 10px 10px 11px;
  border-radius: 11px;
  border: 1.5px solid var(--border-warm);
  border-top-width: 6px;
  border-top-style: solid;
  background: linear-gradient(180deg, #fffdf6 0%, #fbf1db 75%, #f4e4c3 100%);
  box-shadow: var(--shadow-card);
  transition: transform 0.13s ease, box-shadow 0.13s ease;
}

.hand-card:hover {
  transform: translateY(-4px) rotate(-0.5deg);
  box-shadow: var(--shadow-float);
}

.hand-suit {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.14em;
  color: var(--ink-faint);
  text-transform: uppercase;
}

.hand-label {
  font-family: var(--font-display);
  font-size: 16px;
  color: #4a3016;
}

.hand-hint {
  font-size: 10.5px;
  line-height: 1.4;
}

.outcome-box {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 20px 18px 14px;
  border-radius: 13px;
  border: 1.5px solid var(--accent);
  background: linear-gradient(180deg, #fffdf6, var(--accent-soft));
  box-shadow: var(--shadow-card);
}

.outcome-tape {
  position: absolute;
  top: -12px;
  left: 20px;
  font-size: 13px;
  padding: 3px 16px;
}

.outcome-text {
  font-size: 14px;
  line-height: 1.6;
  text-align: center;
  color: #52381c;
  max-width: 80%;
}

.outcome-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  width: 100%;
}

.battle-log {
  padding: 8px 13px 9px;
  border-radius: 10px;
  border: 1.5px dashed var(--border-warm);
  background: rgba(255, 253, 246, 0.68);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.log-line {
  color: var(--ink-soft);
  line-height: 1.5;
}

@media (max-width: 860px) {
  .neg-intro {
    flex-direction: column;
  }

  .neg-host {
    width: 100%;
  }

  .targets-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
