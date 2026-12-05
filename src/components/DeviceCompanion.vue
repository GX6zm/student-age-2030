<script setup lang="ts">
import { computed, ref } from 'vue'
import { STRATEGY_MAP } from '../data/strategies'
import { useGameStore } from '../store/useGameStore'
import GameIcon from './GameIcon.vue'

const store = useGameStore()
const tab = ref<'feed' | 'messages' | 'plan'>('feed')

const deviceMeta = computed(() => {
  if (store.currentStage === 'elementary') {
    return {
      title: '小天才电话手表',
      subtitle: '碰一碰好友圈 · 家庭群消息',
      accentBg: '#fff3e6'
    }
  }
  if (store.currentStage === 'middle') {
    return {
      title: '校园智能手机',
      subtitle: '朋友圈 · 校园墙 · 班群通知',
      accentBg: '#eaf4fc'
    }
  }
  return {
    title: '学习平板 · 冲刺模式',
    subtitle: '高三墙 · 学习流派 · 备考助手',
    accentBg: '#eef0fc'
  }
})

function openMessagesTab(): void {
  tab.value = 'messages'
  store.markMessagesRead()
}
</script>

<template>
  <div
    v-if="store.deviceDrawerOpen"
    class="drawer-backdrop"
    @click.self="store.deviceDrawerOpen = false"
  >
    <aside class="device-drawer glass-card">
      <div
        class="device-header"
        :style="{ backgroundColor: deviceMeta.accentBg }"
      >
        <div>
          <div class="device-title">
            <GameIcon name="device" :size="16" />
            {{ deviceMeta.title }}
          </div>
          <div class="small muted">{{ deviceMeta.subtitle }}</div>
        </div>
        <button
          type="button"
          class="close-btn"
          aria-label="关闭设备抽屉"
          @click="store.deviceDrawerOpen = false"
        >
          <GameIcon name="close" :size="16" />
        </button>
      </div>

      <div class="device-tabs">
        <button
          type="button"
          :class="['dtab', tab === 'feed' ? 'active' : '']"
          @click="tab = 'feed'"
        >
          动态墙
        </button>
        <button
          type="button"
          :class="['dtab', tab === 'messages' ? 'active' : '']"
          @click="openMessagesTab"
        >
          消息
          <span v-if="store.unreadMessagesCount > 0" class="unread-dot">
            {{ store.unreadMessagesCount }}
          </span>
        </button>
        <button
          type="button"
          :class="['dtab', tab === 'plan' ? 'active' : '']"
          @click="tab = 'plan'"
        >
          当前策略
        </button>
      </div>

      <!-- 动态墙 -->
      <div v-if="tab === 'feed'" class="device-body">
        <div
          v-for="post in store.state.socialPosts.slice(0, 12)"
          :key="post.id"
          class="post-card"
        >
          <div class="post-head">
            <strong>{{ post.authorName }}</strong>
            <span class="badge badge-accent">{{ post.tag }}</span>
          </div>
          <p class="post-content">{{ post.content }}</p>
          <div class="post-actions">
            <button
              type="button"
              class="mini-btn"
              :class="{ done: post.likedByPlayer }"
              :disabled="post.likedByPlayer"
              @click="store.likePost(post.id)"
            >
              <GameIcon name="heart" :size="12" />
              {{ post.likedByPlayer ? '已赞' : '赞' }} ({{ post.likes }})
            </button>
            <button
              type="button"
              class="mini-btn"
              :class="{ done: post.commentedByPlayer }"
              :disabled="post.commentedByPlayer"
              @click="store.commentPost(post.id)"
            >
              <GameIcon name="chat" :size="12" />
              {{ post.commentedByPlayer ? '已评论' : '评论互动' }}
            </button>
          </div>
          <div v-if="post.comments.length > 0" class="comments-list">
            <div v-for="(c, idx) in post.comments" :key="idx" class="small">
              <strong>{{ c.author }}：</strong>{{ c.text }}
            </div>
          </div>
        </div>
      </div>

      <!-- 班群/家庭消息 -->
      <div v-else-if="tab === 'messages'" class="device-body">
        <div
          v-for="msg in store.state.messages"
          :key="msg.id"
          class="msg-card"
        >
          <div class="post-head">
            <strong>{{ msg.sender }}</strong>
            <span class="small muted">第 {{ msg.turn }} 回合</span>
          </div>
          <p class="post-content">{{ msg.content }}</p>
          <button
            v-if="msg.redPacketAmount && !msg.redPacketClaimed"
            type="button"
            class="btn red-packet-btn"
            @click="store.claimRedPacket(msg.id)"
          >
            <GameIcon name="gift" :size="14" />
            领取家长红包 +¥{{ msg.redPacketAmount }}
          </button>
          <div
            v-else-if="msg.redPacketClaimed"
            class="small"
            style="color: #2a945b; font-weight: 700; display: flex; align-items: center; gap: 4px"
          >
            <GameIcon name="check" :size="13" />
            已领取红包 ¥{{ msg.redPacketAmount }}
          </div>
        </div>
      </div>

      <!-- 策略卡片速览 -->
      <div v-else class="device-body">
        <div class="small muted" style="margin-bottom: 4px">
          已装配 {{ store.state.equippedStrategies.length }}/{{ store.strategySlotLimit }} 张学习策略卡
        </div>
        <div
          v-for="cid in store.state.equippedStrategies"
          :key="cid"
          class="msg-card"
        >
          <strong>{{ STRATEGY_MAP[cid]?.name }}</strong>
          <div class="small muted">{{ STRATEGY_MAP[cid]?.effectSummary }}</div>
        </div>
        <button
          type="button"
          class="btn btn-soft"
          style="width: 100%"
          @click="
            store.deviceDrawerOpen = false;
            store.activeDrawer = 'strategy'
          "
        >
          打开完整策略配置
          <GameIcon name="arrowRight" :size="14" />
        </button>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(34, 27, 20, 0.24);
  backdrop-filter: blur(2px);
  display: flex;
  justify-content: flex-end;
  padding: 16px;
}
.device-drawer {
  width: 370px;
  max-width: 100%;
  height: 100%;
  background: var(--paper-strong);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: drawerIn 0.2s ease-out;
}
.device-header {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-warm);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.device-title {
  font-weight: 800;
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.close-btn {
  width: 30px;
  height: 30px;
  border-radius: 999px;
  border: 1px solid var(--border-warm);
  background: rgba(255, 255, 255, 0.85);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--ink-soft);
}
.device-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-bottom: 1px solid var(--border-warm);
  background: var(--paper-soft);
}
.dtab {
  border: none;
  background: transparent;
  padding: 10px 6px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-soft);
}
.dtab.active {
  color: var(--accent-text);
  background: var(--paper-strong);
  box-shadow: inset 0 -2px 0 var(--accent);
}
.unread-dot {
  display: inline-block;
  margin-left: 4px;
  padding: 0 5px;
  border-radius: 999px;
  background: #cf4646;
  color: #fff;
  font-size: 10px;
}
.device-body {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.post-card,
.msg-card {
  padding: 11px 12px;
  border-radius: 13px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
}
.post-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}
.post-content {
  margin: 7px 0;
  font-size: 13px;
}
.post-actions {
  display: flex;
  gap: 8px;
}
.mini-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 1px solid var(--border-warm);
  background: #fff;
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink-soft);
}
.mini-btn.done {
  color: var(--accent-text);
  background: var(--accent-soft);
}
.comments-list {
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px dashed var(--border-warm);
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.red-packet-btn {
  width: 100%;
  background: #cf4646;
  border-color: #cf4646;
  color: #fff;
}
</style>
