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
const activeParentName = computed(() =>
  activeParentId.value === 'mom' ? '妈妈 · 梁慧芳' : '爸爸 · 周建国'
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
    <div class="modal-panel wide parents-panel">
      <div class="tape-label modal-tape">小卖部楼上 · 客厅</div>
      <button
        type="button"
        class="icon-square parents-close"
        title="关闭"
        aria-label="关闭家庭议事"
        @click="store.activeDrawer = null"
      >
        ✕
      </button>

      <div class="modal-header parents-head">
        <h2>
          <GameIcon name="home" :size="19" />
          和爸妈聊聊家常
        </h2>
        <div class="parents-head-side">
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

      <div class="parents-body">
        <div class="parents-layout">
          <div class="parent-stage">
            <div class="parent-stage-label">
              <span class="label-cap">家里日常</span>
              <span>晚饭后 · 二楼饭桌旁</span>
            </div>
            <div class="parent-portrait">
              <CharacterAvatar
                :character-id="activeParentId"
                :stage="store.currentStage"
                variant="standing"
                :size="212"
              />
              <span class="parent-name-plate">{{ activeParentName }}</span>
            </div>
            <div class="parent-stage-note small muted">
              楼下卷帘门拉了一半，电视里放着本地民生新闻
            </div>
          </div>

          <div class="parents-main">
            <div class="bond-card">
              <div class="bond-head">
                <span class="bond-title">
                  <GameIcon name="heart" :size="13" />
                  亲子默契
                  <b>{{ bond }}</b>
                  <span class="bond-max">/ 100</span>
                </span>
                <span class="res-chip bond-res">
                  <GameIcon name="users" :size="11" />
                  <span class="res-k">信任</span>
                  <b>{{ Math.round(store.state.trust) }}</b>
                </span>
                <span class="res-chip bond-res">
                  <GameIcon name="bolt" :size="11" />
                  <span class="res-k">精力</span>
                  <b>{{ Math.round(store.state.vitals.energy) }}/{{ store.maxEnergy }}</b>
                </span>
              </div>
              <div class="progress-track bond-track">
                <div
                  class="progress-fill"
                  :style="{ width: `${bond}%`, backgroundColor: '#d97236' }"
                />
              </div>
              <div class="bond-note small muted">
                {{
                  hasFamilyPhoto
                    ? '已收藏珍视物「周记门前全家福」（每回合压力 -3，回精力 +5，信任获取 +10%）'
                    : '默契度达到 65 可解锁珍视物「周记门前全家福」；攒够「信任」可在家庭议事里谈下零花和作息条件。'
                }}
              </div>
            </div>

            <div v-if="lastDialogue" class="vn-box dialogue-box">
              <div class="vn-name-tab">{{ activeParentName }}</div>
              <p class="vn-text dialogue-text">{{ lastDialogue }}</p>
              <div class="vn-hint">— 饭桌上的搪瓷杯还冒着热气</div>
            </div>
            <div v-else class="vn-box dialogue-box idle-box">
              <div class="vn-name-tab">旁白</div>
              <p class="vn-text dialogue-text">
                楼下收款音箱刚歇了一会儿。梁慧芳在清零钱袋，周建国架着老花镜看报纸，抬头问你吃饱没有。
              </p>
              <div class="vn-hint">— 挑一件事跟家里开口</div>
            </div>

            <div class="topics-grid">
              <button
                v-for="topic in PARENT_TOPICS"
                :key="topic.id"
                type="button"
                class="choice-chip topic-choice"
                :disabled="
                  Boolean(store.state.parentTalkedThisTurn) ||
                  store.state.vitals.energy < topic.energyCost
                "
                @click="chooseTopic(topic.id)"
              >
                <div class="topic-head">
                  <strong>{{ topic.name }}</strong>
                  <span
                    class="badge"
                    :class="store.state.parentTalkedThisTurn ? 'badge-warn' : 'badge-accent'"
                  >
                    {{
                      store.state.parentTalkedThisTurn
                        ? '本回合已交流'
                        : `-${topic.energyCost} 精力`
                    }}
                  </span>
                </div>
                <div class="topic-desc small muted">{{ topic.desc }}</div>
                <div class="topic-effect small">{{ topic.effectHint }}</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.parents-panel {
  display: flex;
  flex-direction: column;
  overflow: visible;
}

.parents-close {
  position: absolute;
  top: 13px;
  right: 13px;
  z-index: 4;
}

.parents-head {
  padding-right: 36px;
}

.parents-head-side {
  display: inline-flex;
  gap: 8px;
}

.parents-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 2px 4px 2px 2px;
}

.parents-layout {
  display: flex;
  gap: 18px;
  align-items: flex-start;
}

/* ---------- 左侧：客厅里的爸妈 ---------- */
.parent-stage {
  flex-shrink: 0;
  width: 232px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.parent-stage-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 700;
  color: var(--ink-faint);
}

.parent-portrait {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  width: 100%;
  min-height: 226px;
  border-radius: 14px;
  border: 1.5px solid var(--border-warm);
  background:
    radial-gradient(120% 90% at 50% 12%, rgba(255, 253, 246, 0.95), rgba(246, 232, 203, 0.72) 70%, rgba(232, 213, 178, 0.6));
  box-shadow: var(--shadow-card);
  overflow: hidden;
}

.parent-portrait::after {
  content: '';
  position: absolute;
  inset: 5px;
  border: 1px dashed rgba(185, 139, 87, 0.4);
  border-radius: 10px;
  pointer-events: none;
}

.parent-name-plate {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%) rotate(-1.2deg);
  padding: 2px 14px;
  border-radius: 999px;
  border: 1.5px solid var(--wood);
  background: linear-gradient(180deg, #fffdf5, #f3e3c4);
  font-family: var(--font-display);
  font-size: 13.5px;
  font-weight: 800;
  color: #5a3f22;
  box-shadow: 0 2px 6px rgba(90, 60, 30, 0.2);
  white-space: nowrap;
}

.parent-stage-note {
  text-align: center;
  font-size: 10.5px;
  line-height: 1.5;
}

/* ---------- 右侧主区 ---------- */
.parents-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bond-card {
  position: relative;
  padding: 10px 13px 11px;
  border-radius: 12px;
  border: 1.5px solid var(--border-warm);
  background: linear-gradient(180deg, #fffdf6, #f9edd7);
  box-shadow: var(--shadow-card);
}

.bond-head {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
}

.bond-title {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  font-size: 12.5px;
  font-weight: 800;
  color: var(--ink-soft);
}

.bond-title b {
  font-family: var(--font-display);
  font-size: 21px;
  line-height: 1;
  color: #b0531f;
}

.bond-max {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--ink-faint);
}

.bond-res {
  margin-left: auto;
}

.bond-res + .bond-res {
  margin-left: 0;
}

.bond-track {
  height: 9px;
  margin: 8px 0 7px;
  background: rgba(139, 112, 78, 0.24);
}

.bond-note {
  font-size: 10.5px;
  line-height: 1.5;
}

/* ---------- 对话盒 ---------- */
.dialogue-box {
  cursor: default;
  padding: 18px 20px 12px;
}

.idle-box {
  background: linear-gradient(180deg, rgba(255, 254, 249, 0.9), rgba(248, 238, 218, 0.92));
}

.dialogue-text {
  min-height: 42px;
  font-size: 14.5px;
  line-height: 1.7;
}

/* ---------- 话题选项 ---------- */
.topics-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}

.topic-choice {
  width: 100%;
  padding: 9px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
}

.topic-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.topic-head strong {
  font-size: 13.5px;
  color: #4a3016;
}

.topic-desc {
  line-height: 1.5;
}

.topic-effect {
  font-size: 11px;
  font-weight: 700;
  line-height: 1.45;
  color: var(--accent-text);
}

@media (max-width: 860px) {
  .parents-layout {
    flex-direction: column;
  }

  .parent-stage {
    width: 100%;
  }

  .topics-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
