<script setup lang="ts">
import { computed } from 'vue'
import { STRATEGY_CARDS } from '../data/strategies'
import { isStrategyUnlocked } from '../engine/turnEngine'
import { useGameStore } from '../store/useGameStore'
import type { StrategyCard } from '../types/game'
import GameIcon from './GameIcon.vue'

const store = useGameStore()

const archetypeLabels: Record<string, string> = {
  solid: '扎实传统流',
  digital: '数字自学流',
  ai: 'AI 辅助流',
  sprint: '高压冲刺流',
  social: '同伴互助流'
}

const visibleCards = computed(() =>
  STRATEGY_CARDS.filter(
    (card) => !(store.currentStage === 'elementary' && card.archetype === 'ai')
  )
)

function getLockLabel(card: StrategyCard): string {
  if (card.requiresFlag === 'gear_tablet_pen') return '需购平板'
  if (card.requiresAnyAffinity) return `同学好感≥${card.requiresAnyAffinity}`
  if (card.minStage === 'middle') return '初中解锁'
  if (card.minStage === 'high') return '高中解锁'
  return '未解锁'
}
</script>

<template>
  <div class="modal-backdrop" @click.self="store.activeDrawer = null">
    <div class="modal-panel wide">
      <div class="modal-header">
        <h2>
          <GameIcon name="cards" :size="19" />
          学习策略（{{ store.state.equippedStrategies.length }}/{{ store.strategySlotLimit }}）
        </h2>
        <button type="button" class="btn" @click="store.activeDrawer = null">
          完成
        </button>
      </div>

      <p class="small muted">
        {{
          store.currentStage === 'elementary'
            ? '装配策略卡调整学习效率与日常作息。小学 2 槽，升入初高中后逐步扩容。'
            : '策略卡直接影响学习效率、精力消耗与水分风险。初中 3 槽，高中 4 槽。'
        }}
      </p>

      <div class="cards-grid">
        <div
          v-for="card in visibleCards"
          :key="card.id"
          :class="[
            'strat-box',
            store.state.equippedStrategies.includes(card.id) ? 'equipped' : '',
            !isStrategyUnlocked(store.state, card.id) ? 'locked' : ''
          ]"
        >
          <div class="strat-top">
            <div>
              <strong>{{ card.name }}</strong>
              <span class="badge badge-accent" style="margin-left: 6px">
                {{ archetypeLabels[card.archetype] }}
              </span>
            </div>
            <button
              type="button"
              class="btn"
              :class="
                store.state.equippedStrategies.includes(card.id)
                  ? 'btn-primary'
                  : ''
              "
              :disabled="!isStrategyUnlocked(store.state, card.id)"
              @click="store.toggleStrategy(card.id)"
            >
              {{
                !isStrategyUnlocked(store.state, card.id)
                  ? getLockLabel(card)
                  : store.state.equippedStrategies.includes(card.id)
                    ? '已装配'
                    : '装配'
              }}
            </button>
          </div>
          <div class="small muted" style="margin: 4px 0">{{ card.tagline }}</div>
          <div class="small" style="font-weight: 600">{{ card.effectSummary }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 10px;
}
.strat-box {
  padding: 13px 14px;
  border-radius: 14px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
}
.strat-box.equipped {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.strat-box.locked {
  opacity: 0.55;
}
.strat-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
</style>
