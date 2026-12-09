<script setup lang="ts">
import { computed, ref } from 'vue'
import { PARENT_TOPICS } from '../data/parents'
import { useGameStore } from '../store/useGameStore'
import type { ParentTopicId } from '../types/game'
import CharacterAvatar from './CharacterAvatar.vue'
import GameIcon from './GameIcon.vue'

const store = useGameStore()
const lastDialogue = ref<string | null>(null)

const bond = computed(() => store.state.parentBond ?? 46)
const hasFamilyPhoto = computed(() =>
  (store.state.keepsakes ?? []).includes('ks_family_photo')
)
const activeParentId = computed(() => (store.state.turn % 2 === 1 ? 'mom' : 'dad'))

function chooseTopic(topicId: ParentTopicId): void {
  const res = store.talkToParents(topicId)
  if (res.dialogue) {
    lastDialogue.value = res.dialogue
  }
}
</script>

<template>
  <div class="modal-backdrop" @click.self="store.activeDrawer = null">
    <div class="modal-panel wide">
      <div class="modal-header">
        <h2>
          <GameIcon name="home" :size="19" />
          家里客厅 · 和爸妈聊聊
        </h2>
        <div style="display: flex; gap: 8px">
          <button
            type="button"
            class="btn btn-soft"
            @click="store.activeDrawer = 'negotiate'"
          >
            打开「家庭议事交涉」
          </button>
          <button type="button" class="btn" @click="store.activeDrawer = null">
            返回
          </button>
        </div>
      </div>

      <div class="parents-layout">
        <div class="parent-sprite-col">
          <CharacterAvatar
            :character-id="activeParentId"
            :stage="store.currentStage"
            variant="standing"
            :size="225"
          />
        </div>

        <div style="flex: 1">
          <div class="bond-card">
            <div class="bond-top">
              <span>
                亲子默契 <strong>{{ bond }} / 100</strong> ·
                <span style="color: var(--accent-text)">现有信任 {{ Math.round(store.state.trust) }}</span>
              </span>
              <span class="small muted">
                精力 {{ Math.round(store.state.vitals.energy) }}/{{ store.maxEnergy }}
              </span>
            </div>
            <div class="progress-track" style="margin: 6px 0">
              <div
                class="progress-fill"
                :style="{ width: `${bond}%`, backgroundColor: '#d97236' }"
              />
            </div>
            <div class="small muted">
              {{
                hasFamilyPhoto
                  ? '已收藏珍视物「暖光全家福相框」（每回合压力 -3，回精力 +5，信任获取 +10%）'
                  : '默契度达到 65 可解锁珍视物「暖光全家福相框」；积累「信任」可在家庭议事交涉赢永久加成。'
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
                      : `-${topic.energyCost} 精力`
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
    </div>
  </div>
</template>

<style scoped>
.parents-layout {
  display: flex;
  gap: 18px;
  align-items: center;
}
@media (max-width: 720px) {
  .parents-layout {
    flex-direction: column;
  }
}
.parent-sprite-col {
  flex-shrink: 0;
}
.bond-card {
  padding: 11px 13px;
  border-radius: 12px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
  margin-bottom: 10px;
}
.bond-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}
.dialogue-reply {
  padding: 10px 13px;
  border-radius: 12px;
  background: #fff7ed;
  border: 1.5px solid rgba(217, 114, 54, 0.45);
  margin-bottom: 10px;
  font-size: 13px;
  line-height: 1.55;
}
.topics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 8px;
}
.topic-card {
  text-align: left;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
}
.topic-card:hover:not(:disabled) {
  border-color: var(--accent);
  background: #fff;
}
.topic-card:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.topic-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
}
</style>
