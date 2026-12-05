<script setup lang="ts">
import { computed, ref } from 'vue'
import { BOOKS, KEEPSAKES } from '../data/booksAndKeepsakes'
import { useGameStore } from '../store/useGameStore'
import GameIcon from './GameIcon.vue'

const store = useGameStore()
const tab = ref<'books' | 'keepsakes'>('books')

const ownedBooks = computed(() => {
  const progress = store.state.bookProgress ?? {}
  return BOOKS.filter((b) => progress[b.id] !== undefined).map((b) => ({
    ...b,
    read: progress[b.id] ?? 0,
    done: (progress[b.id] ?? 0) >= b.totalChapters
  }))
})

const ownedKeepsakeIds = computed(() => new Set(store.state.keepsakes ?? []))

function readBookNow(bookId: string): void {
  store.selectActiveBook(bookId)
  store.runAction('read_book')
}
</script>

<template>
  <div class="modal-backdrop" @click.self="store.activeDrawer = null">
    <div class="modal-panel wide">
      <div class="modal-header">
        <h2>
          <GameIcon name="book" :size="19" />
          书架与珍视物品柜
        </h2>
        <div style="display: flex; align-items: center; gap: 8px">
          <div class="tab-switch">
            <button
              type="button"
              :class="['btn', tab === 'books' ? 'btn-primary' : '']"
              style="padding: 5px 12px; font-size: 12.5px"
              @click="tab = 'books'"
            >
              我的书架（{{ ownedBooks.length }}）
            </button>
            <button
              type="button"
              :class="['btn', tab === 'keepsakes' ? 'btn-primary' : '']"
              style="padding: 5px 12px; font-size: 12.5px"
              @click="tab = 'keepsakes'"
            >
              珍视物品（{{ store.keepsakesCount }}/{{ KEEPSAKES.length }}）
            </button>
          </div>
          <button type="button" class="btn" @click="store.activeDrawer = null">
            关闭
          </button>
        </div>
      </div>

      <!-- 我的书架 -->
      <div v-if="tab === 'books'">
        <div v-if="ownedBooks.length === 0" class="empty-box">
          <div class="small muted">书架目前还是空的，去校园书店挑几本好书吧！</div>
          <button
            type="button"
            class="btn btn-primary"
            style="margin-top: 10px"
            @click="store.activeDrawer = 'shop'"
          >
            前往校园小店 · 买书
          </button>
        </div>

        <div v-else class="shelf-grid">
          <div
            v-for="b in ownedBooks"
            :key="b.id"
            :class="['shelf-card', b.done ? 'done' : store.state.activeBookId === b.id ? 'reading' : '']"
          >
            <div class="card-top">
              <div>
                <strong>{{ b.title }}</strong>
                <span class="small muted" style="margin-left: 6px">{{ b.author }}</span>
              </div>
              <span :class="['badge', b.done ? 'badge-buff' : 'badge-accent']">
                {{ b.done ? '已读完' : `${b.read} / ${b.totalChapters} 节` }}
              </span>
            </div>

            <div class="progress-track" style="margin: 8px 0">
              <div
                class="progress-fill"
                :style="{
                  width: `${(b.read / b.totalChapters) * 100}%`,
                  backgroundColor: b.done ? '#16a34a' : 'var(--accent)'
                }"
              />
            </div>

            <div class="small muted">{{ b.perReadHint }}</div>
            <div class="small" style="font-weight: 700; color: #15803d; margin-top: 2px">
              {{ b.finishHint }}
            </div>

            <div v-if="!b.done" class="card-actions">
              <button
                type="button"
                class="btn"
                style="font-size: 12px; padding: 5px 10px"
                :disabled="store.state.activeBookId === b.id"
                @click="store.selectActiveBook(b.id)"
              >
                {{ store.state.activeBookId === b.id ? '当前优先在读' : '设为优先阅读' }}
              </button>
              <button
                type="button"
                class="btn btn-primary"
                style="font-size: 12px; padding: 5px 12px"
                :disabled="store.state.vitals.energy < store.actionEnergyCost('read_book')"
                @click="readBookNow(b.id)"
              >
                读 1 节（-{{ store.actionEnergyCost('read_book') }} 体力）
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 珍视物品柜 -->
      <div v-else class="keepsake-grid">
        <div
          v-for="ks in KEEPSAKES"
          :key="ks.id"
          :class="['ks-card', ownedKeepsakeIds.has(ks.id) ? 'owned' : 'locked']"
        >
          <div class="ks-head">
            <span class="ks-icon">
              <GameIcon :name="ks.icon" :size="18" />
            </span>
            <div style="flex: 1">
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap">
                <strong>{{ ks.name }}</strong>
                <span
                  :class="[
                    'badge',
                    ownedKeepsakeIds.has(ks.id) ? 'badge-buff' : 'badge-accent'
                  ]"
                >
                  {{ ownedKeepsakeIds.has(ks.id) ? '已珍藏 · 生效中' : '未获得' }}
                </span>
              </div>
              <div class="small muted">来源：{{ ks.source }}</div>
            </div>
          </div>
          <p class="small" style="margin: 7px 0 6px; line-height: 1.5">
            {{ ownedKeepsakeIds.has(ks.id) ? ks.desc : '完成对应人物剧情、亲子里程碑或全集阅读后即可收入珍视柜。' }}
          </p>
          <div class="ks-perk">{{ ks.perkHint }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tab-switch {
  display: inline-flex;
  gap: 5px;
}
.empty-box {
  padding: 28px;
  text-align: center;
  border-radius: 14px;
  background: var(--paper-soft);
  border: 1px dashed var(--border-warm);
}
.shelf-grid,
.keepsake-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 10px;
}
.shelf-card,
.ks-card {
  padding: 13px 14px;
  border-radius: 14px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
}
.shelf-card.reading {
  border-color: var(--accent);
  background: #fff;
}
.shelf-card.done {
  border-color: rgba(22, 163, 74, 0.45);
}
.ks-card.owned {
  border-color: var(--warm-amber);
  background: #fffaf0;
}
.ks-card.locked {
  opacity: 0.6;
}
.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.card-actions {
  margin-top: 10px;
  display: flex;
  justify-content: flex-end;
  gap: 7px;
}
.ks-head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.ks-icon {
  width: 36px;
  height: 36px;
  border-radius: 11px;
  background: var(--accent-soft);
  color: var(--accent-text);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.ks-perk {
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-text);
  background: var(--accent-soft);
  padding: 5px 9px;
  border-radius: 8px;
}
</style>
