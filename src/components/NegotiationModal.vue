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
</script>

<template>
  <div class="modal-backdrop" @click.self="store.activeDrawer = null">
    <div class="modal-panel wide">
      <div class="modal-header">
        <h2>家庭议事 · 与爸妈理性交涉</h2>
        <div style="display: flex; align-items: center; gap: 10px">
          <span class="badge badge-accent">信任 {{ Math.round(store.state.trust) }}</span>
          <span class="badge badge-buff">策略点 {{ Math.floor(store.state.strategyPoints) }}</span>
          <button type="button" class="btn" @click="store.activeDrawer = null">离开</button>
        </div>
      </div>

      <!-- 选择议题界面 -->
      <div v-if="!battle" class="neg-select-wrap">
        <div class="neg-intro">
          <CharacterAvatar character-id="mom" :stage="store.currentStage" variant="standing" :size="185" />
          <div style="flex: 1">
            <p class="small" style="margin-top: 0">
              用平时积累的<strong>「信任」</strong>发起 3 轮卡牌博弈。三角形克制：
              <strong>讲逻辑(智力) &gt; 动之以情(情商) &gt; 展自律(体魄) &gt; 讲逻辑</strong>。
            </p>
            <div v-if="(store.state.negotiationLoseStreak ?? 0) > 0" class="badge badge-buff">
              连败保护生效中：当前所有议事消耗信任减半！
            </div>

            <div class="targets-grid" style="margin-top: 10px">
              <div v-for="t in NEGOTIATION_TARGETS" :key="t.id" class="target-card">
                <div class="t-head">
                  <strong>{{ t.name }}</strong>
                  <span class="badge badge-accent">Lv.{{ getCurrentLv(t.id) }}/{{ t.maxLevel }}</span>
                </div>
                <div class="small muted" style="margin: 4px 0">{{ t.desc }}</div>
                <div class="small" style="font-weight: 700; color: #2e6f56">{{ t.rewardHint }}</div>
                <div style="margin-top: 8px; text-align: right">
                  <button
                    type="button"
                    class="btn btn-primary"
                    :disabled="getCurrentLv(t.id) >= t.maxLevel || store.state.trust < getNegotiationTargetCost(store.state, t.id)"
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
        <div class="score-bar">
          <strong>议题：{{ currentTargetName }}</strong>
          <span>第 {{ battle.round }} / 3 轮</span>
          <strong>比分：我 {{ battle.playerScore }} : {{ battle.parentScore }} 爸妈</strong>
        </div>

        <div class="arena">
          <div class="opponent-side">
            <CharacterAvatar character-id="mom" :stage="store.currentStage" :size="76" rounded="circle" />
            <div class="p-card notebook-card">
              <div class="small muted">对方出招倾向</div>
              <strong>{{ SUIT_META[battle.parentPreview.suit].name }}</strong>
              <span class="pow">气场 {{ battle.parentPreview.power }}</span>
            </div>
          </div>

          <div v-if="!battle.finished" class="skills-bar">
            <span class="small muted">策略战术：</span>
            <button type="button" class="btn" style="font-size: 11.5px; padding: 4px 8px" @click="useSkill('double')">
              以退为进(12点·胜场×2)
            </button>
            <button type="button" class="btn" style="font-size: 11.5px; padding: 4px 8px" @click="useSkill('shield')">
              倾听缓冲(10点·免失分)
            </button>
            <button type="button" class="btn" style="font-size: 11.5px; padding: 4px 8px" @click="useSkill('boost')">
              气势如虹(14点·全牌+2)
            </button>
          </div>

          <div v-if="!battle.finished" class="hand-row">
            <button
              v-for="c in battle.playerHand"
              :key="c.id"
              type="button"
              class="hand-card notebook-card"
              :style="{ borderTopColor: SUIT_META[c.suit].color }"
              @click="chooseCard(c.id)"
            >
              <strong>{{ c.label }}</strong>
              <span class="small">{{ SUIT_META[c.suit].name }}</span>
              <span class="pow">说服力 {{ c.power }}</span>
              <span class="small muted">{{ SUIT_META[c.suit].hint }}</span>
            </button>
          </div>

          <div v-else class="outcome-box">
            <strong>{{ outcomeSummary }}</strong>
            <div style="margin-top: 10px; display: flex; justify-content: flex-end; gap: 8px">
              <button type="button" class="btn" @click="battle = null">返回议题列表</button>
              <button type="button" class="btn btn-primary" @click="store.activeDrawer = null">确认关闭</button>
            </div>
          </div>

          <div class="battle-log">
            <div v-for="(l, i) in battle.log.slice(0, 4)" :key="i" class="small">• {{ l }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.neg-intro {
  display: flex;
  gap: 18px;
  align-items: flex-start;
}
@media (max-width: 720px) {
  .neg-intro {
    flex-direction: column;
  }
}
.targets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 9px;
}
.target-card {
  padding: 11px 12px;
  border-radius: 12px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
}
.t-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.score-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
  margin-bottom: 12px;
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
.p-card {
  padding: 10px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}
.pow {
  font-size: 16px;
  font-weight: 800;
  color: var(--accent-text);
}
.skills-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.hand-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.hand-card {
  padding: 12px;
  border-top-width: 5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  text-align: center;
}
.hand-card:hover {
  transform: translateY(-3px);
}
.outcome-box {
  padding: 14px;
  border-radius: 12px;
  background: var(--accent-soft);
  border: 1.5px solid var(--accent);
}
.battle-log {
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
}
</style>
