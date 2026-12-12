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
    <aside class="device-drawer">
      <div class="device-screen">
        <!-- 顶部状态条 -->
        <div class="device-status">
          <span class="status-left">
            <span class="signal" aria-hidden="true"><i /><i /><i /></span>
            校园网
          </span>
          <span class="status-notch" aria-hidden="true" />
          <span class="status-right">
            R{{ store.state.turn }}/78
            <span class="battery" aria-hidden="true"><i /></span>
          </span>
        </div>

        <div class="device-header" :style="{ backgroundColor: deviceMeta.accentBg }">
          <div class="device-title-wrap">
            <div class="device-title">
              <GameIcon name="device" :size="16" />
              {{ deviceMeta.title }}
            </div>
            <div class="small muted device-sub">{{ deviceMeta.subtitle }}</div>
          </div>
          <button
            type="button"
            class="close-btn"
            aria-label="关闭设备抽屉"
            @click="store.deviceDrawerOpen = false"
          >
            <GameIcon name="close" :size="15" />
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
              <span class="post-tag">{{ post.tag }}</span>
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
              <div v-for="(c, idx) in post.comments" :key="idx" class="small comment-line">
                <strong>{{ c.author }}：</strong>{{ c.text }}
              </div>
            </div>
          </div>
        </div>

        <!-- 班群/家庭消息 -->
        <div v-else-if="tab === 'messages'" class="device-body">
          <div v-for="msg in store.state.messages" :key="msg.id" class="msg-card">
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
            <div v-else-if="msg.redPacketClaimed" class="claimed-tip small">
              <GameIcon name="check" :size="13" />
              已领取红包 ¥{{ msg.redPacketAmount }}
            </div>
          </div>
        </div>

        <!-- 策略卡片速览 -->
        <div v-else class="device-body">
          <div class="plan-summary small muted">
            已装配 {{ store.state.equippedStrategies.length }}/{{ store.strategySlotLimit }}
            张学习策略卡
          </div>
          <div v-for="cid in store.state.equippedStrategies" :key="cid" class="msg-card plan-card">
            <strong class="plan-name">{{ STRATEGY_MAP[cid]?.name }}</strong>
            <div class="small muted">{{ STRATEGY_MAP[cid]?.effectSummary }}</div>
          </div>
          <button
            type="button"
            class="btn btn-soft plan-open"
            @click="
              store.deviceDrawerOpen = false;
              store.activeDrawer = 'strategy'
            "
          >
            打开完整策略配置
            <GameIcon name="arrowRight" :size="14" />
          </button>
        </div>

        <div class="device-home-bar" aria-hidden="true"><span /></div>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(34, 27, 20, 0.26);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  display: flex;
  justify-content: flex-end;
  padding: 14px 16px;
}

/* 深色机身 */
.device-drawer {
  width: 394px;
  max-width: 100%;
  height: 100%;
  padding: 8px;
  border-radius: 30px;
  background: linear-gradient(165deg, #3d2e1f 0%, #291f15 48%, #17110c 100%);
  border: 1.5px solid #100b07;
  box-shadow:
    0 30px 60px rgba(18, 11, 5, 0.5),
    inset 0 0 0 2px rgba(255, 222, 170, 0.14),
    inset 0 -2px 4px rgba(0, 0, 0, 0.6);
  animation: drawerIn 0.22s ease-out;
}

/* 浅色屏幕 */
.device-screen {
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 23px;
  overflow: hidden;
  background: var(--paper);
  border: 1px solid rgba(0, 0, 0, 0.45);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16);
}

/* 顶部状态条 */
.device-status {
  flex-shrink: 0;
  height: 25px;
  padding: 0 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: #241a11;
  color: #d9c9a6;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.status-left,
.status-right {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}

.status-notch {
  flex-shrink: 0;
  width: 46px;
  height: 6px;
  border-radius: 999px;
  background: #0d0805;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.9);
}

.signal {
  display: inline-flex;
  align-items: flex-end;
  gap: 1.5px;
  height: 9px;
}

.signal i {
  display: block;
  width: 2px;
  border-radius: 1px;
  background: #d9c9a6;
}

.signal i:nth-child(1) {
  height: 4px;
  opacity: 0.6;
}

.signal i:nth-child(2) {
  height: 6px;
  opacity: 0.8;
}

.signal i:nth-child(3) {
  height: 8px;
}

.battery {
  position: relative;
  width: 19px;
  height: 9px;
  padding: 1px;
  border: 1px solid #d9c9a6;
  border-radius: 2.5px;
}

.battery i {
  display: block;
  width: 62%;
  height: 100%;
  border-radius: 1px;
  background: #d9c9a6;
}

.battery::after {
  content: '';
  position: absolute;
  right: -3px;
  top: 2px;
  width: 2px;
  height: 3px;
  border-radius: 0 1px 1px 0;
  background: #d9c9a6;
}

/* 屏幕内标题 */
.device-header {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
  padding: 11px 13px 10px;
  border-bottom: 1.5px solid var(--border-warm);
}

.device-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 800;
  font-size: 15px;
  color: #4a3016;
}

.device-sub {
  margin-top: 2px;
  font-size: 10.5px;
}

.close-btn {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  border: 1.5px solid var(--wood);
  background: linear-gradient(180deg, #fffdf5, #f6e8cd);
  color: var(--ink-soft);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-inset), 0 2px 0 rgba(122, 88, 52, 0.16);
}

.close-btn:hover {
  color: var(--danger);
  border-color: var(--danger);
}

/* 标签页 */
.device-tabs {
  flex-shrink: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 6px 8px 0;
  background: var(--paper-soft);
  border-bottom: 1.5px solid var(--border-warm);
}

.dtab {
  border: 1.5px solid transparent;
  border-bottom: none;
  background: transparent;
  padding: 7px 4px;
  border-radius: 9px 9px 0 0;
  font-size: 12px;
  font-weight: 800;
  color: var(--ink-soft);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
}

.dtab:hover {
  color: var(--ink);
  background: rgba(255, 253, 246, 0.6);
}

.dtab.active {
  background: var(--paper-card);
  border-color: var(--border-warm);
  color: var(--accent-text);
  box-shadow: inset 0 2px 0 var(--accent);
}

.unread-dot {
  display: inline-block;
  min-width: 15px;
  padding: 0 4px;
  border-radius: 999px;
  background: #cf4646;
  color: #fff;
  font-size: 9.5px;
  line-height: 14px;
  box-shadow: 0 1px 2px rgba(120, 30, 30, 0.3);
}

/* 内容区 */
.device-body {
  flex: 1;
  min-height: 0;
  padding: 11px 11px 8px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 9px;
  background:
    radial-gradient(120% 60% at 50% 0%, rgba(255, 255, 255, 0.55), transparent 70%);
}

.post-card,
.msg-card {
  padding: 10px 11px;
  border-radius: 11px;
  border: 1px solid var(--border-warm);
  background: linear-gradient(180deg, #fffdf7 0%, #fbf2de 100%);
  box-shadow: 0 1px 0 rgba(122, 88, 52, 0.12), 0 4px 10px rgba(90, 62, 32, 0.08);
}

.post-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
}

.post-head strong {
  color: #4a3016;
}

.post-tag {
  flex-shrink: 0;
  padding: 0 7px;
  border-radius: 999px;
  border: 1px solid rgba(185, 139, 87, 0.4);
  background: var(--paper-soft);
  font-size: 10px;
  font-weight: 700;
  color: var(--ink-soft);
}

.post-content {
  margin: 6px 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--ink);
}

.post-actions {
  display: flex;
  gap: 6px;
}

.mini-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 1px solid var(--border-warm);
  background: #fffdf6;
  border-radius: 999px;
  padding: 2px 9px;
  font-size: 11px;
  font-weight: 700;
  color: var(--ink-soft);
  box-shadow: 0 1px 0 rgba(122, 88, 52, 0.14);
}

.mini-btn:hover:not(:disabled) {
  border-color: var(--wood);
  color: var(--ink);
}

.mini-btn.done {
  color: var(--accent-text);
  background: var(--accent-soft);
  border-color: rgba(78, 127, 176, 0.4);
}

.comments-list {
  margin-top: 7px;
  padding-top: 6px;
  border-top: 1px dashed var(--border-warm);
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.comment-line {
  font-size: 11px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.comment-line strong {
  color: var(--ink);
}

.claimed-tip {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #2a945b;
  font-weight: 700;
  font-size: 11.5px;
}

.red-packet-btn {
  width: 100%;
  background: linear-gradient(180deg, #e05a4e, #c23a32);
  border-color: #a52c25;
  color: #fffaf0;
  padding: 5px 10px;
  font-size: 12px;
}

.red-packet-btn:hover {
  background: linear-gradient(180deg, #ea6a5e, #cc463c);
}

.plan-summary {
  font-size: 11px;
  padding: 0 2px;
}

.plan-card {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.plan-name {
  font-family: var(--font-display);
  font-size: 14.5px;
  color: #4a3016;
}

.plan-open {
  width: 100%;
  margin-top: auto;
}

/* 底部手势条 */
.device-home-bar {
  flex-shrink: 0;
  height: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--paper);
}

.device-home-bar span {
  width: 92px;
  height: 4px;
  border-radius: 999px;
  background: rgba(63, 45, 29, 0.32);
}
</style>
