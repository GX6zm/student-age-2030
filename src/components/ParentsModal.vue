<script setup lang="ts">
import { computed, ref } from 'vue'
import { PARENT_TOPICS } from '../data/parents'
import { useGameStore } from '../store/useGameStore'
import type { ParentTopicId } from '../types/game'
import GameIcon from './GameIcon.vue'

const store = useGameStore()
const lastDialogue = ref<string | null>(null)

const bond = computed(() => store.state.parentBond ?? 46)
const hasFamilyPhoto = computed(() =>
  (store.state.keepsakes ?? []).includes('ks_family_photo')
)

function chooseTopic(topicId: ParentTopicId): void {
  const res = store.talkToParents(topicId)
  if (res.dialogue) {
    lastDialogue.value = res.dialogue
  }
}
</script>

<template>
  <div class="modal-backdrop" @click.self="store.activeDrawer = null">
    <div class="modal-panel">
      <div class="modal-header">
        <h2>
          <GameIcon name="home" :size="19" />
          和爸妈聊聊
        </h2>
        <button type="button" class="btn" @click="store.activeDrawer = null">
          返回
        </button>
      </div>

      <div class="bond-card">
        <div class="bond-top">
          <span>
            亲子默契度 <strong>{{ bond }} / 100</strong>
          </span>
          <span class="small muted">
            体力 {{ store.state.vitals.energy }}/{{ store.maxEnergy }}
          </span>
        </div>
        <div class="progress-track" style="margin: 6px 0">
          <div
            class="progress-fill"
            :style="{ width: `${bond}%`, backgroundColor: '#e08238' }"
          />
        </div>
        <div class="small muted">
          {{
            hasFamilyPhoto
              ? '已收藏珍视物「暖光全家福相框」（每回合压力 -3，回复 +5 体力）'
              : '默契度达到 65 可解锁珍视物「暖光全家福相框」'
          }}
        </div>
      </div>

      <div v-if="lastDialogue" class="dialogue-reply">
        <div class="small" style="font-weight: 700; margin-bottom: 3px">
          客厅里的对话
        </div>
        <div>{{ lastDialogue }}</div>
      </div>

      <div class="topics-grid">
        <button
          v-for="topic in PARENT_TOPICS"
          :key="topic.id"
          type="button"
          class="topic-card"
          :disabled="
            Boolean(store.state.parentTalkedThisTurn) ||
            store.state.vitals.energy < topic.energyCost
          "
          @click="chooseTopic(topic.id)"
        >
          <div class="topic-head">
            <strong>{{ topic.name }}</strong>
            <span class="badge badge-accent">
              {{
                store.state.parentTalkedThisTurn
                  ? '本回合已交流'
                  : `-${topic.energyCost} 体力`
              }}
            </span>
          </div>
          <div class="small muted" style="margin: 4px 0">{{ topic.desc }}</div>
          <div class="small" style="font-weight: 700; color: var(--accent-text)">
            {{ topic.effectHint }}
          </div>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bond-card {
  padding: 12px 14px;
  border-radius: 13px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
  margin-bottom: 12px;
}
.bond-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.dialogue-reply {
  padding: 11px 14px;
  border-radius: 13px;
  background: #fff7ed;
  border: 1.5px solid rgba(224, 130, 56, 0.45);
  margin-bottom: 12px;
  font-size: 13.5px;
  line-height: 1.55;
}
.topics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 9px;
}
.topic-card {
  text-align: left;
  padding: 12px 13px;
  border-radius: 13px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
}
.topic-card:hover:not(:disabled) {
  border-color: var(--accent);
  background: #fff;
}
.topic-card:disabled {
  opacity: 0.52;
  cursor: not-allowed;
}
.topic-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
</style>
