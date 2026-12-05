<script setup lang="ts">
import { computed, ref } from 'vue'
import { BOOKS } from '../data/booksAndKeepsakes'
import { CLASSMATES } from '../data/characters'
import { getStageOrder } from '../data/phases'
import { SHOP_ITEMS } from '../data/shopItems'
import { useGameStore } from '../store/useGameStore'
import CharacterAvatar from './CharacterAvatar.vue'
import GameIcon from './GameIcon.vue'

const store = useGameStore()
const shopTab = ref<'items' | 'books'>('items')
const giftTarget = ref(
  CLASSMATES.find((c) => store.state.classmates[c.id]?.met)?.id ?? 'lin_zhixia'
)

const metClassmates = computed(() =>
  CLASSMATES.filter((c) => store.state.classmates[c.id]?.met)
)

const visibleItems = computed(() => {
  const cur = getStageOrder(store.currentStage)
  return SHOP_ITEMS.filter((it) => cur >= getStageOrder(it.minStage))
})

const visibleBooks = computed(() => {
  const cur = getStageOrder(store.currentStage)
  return BOOKS.filter((b) => cur >= getStageOrder(b.minStage))
})
</script>

<template>
  <div class="modal-backdrop" @click.self="store.activeDrawer = null">
    <div class="modal-panel wide">
      <div class="modal-header">
        <h2>
          <GameIcon name="shop" :size="19" />
          校园小店 & 书城（余额 ¥{{ store.state.money }}）
        </h2>
        <div style="display: flex; align-items: center; gap: 8px">
          <div class="shop-tabs">
            <button
              type="button"
              :class="['btn', shopTab === 'items' ? 'btn-primary' : '']"
              style="padding: 5px 12px; font-size: 12.5px"
              @click="shopTab = 'items'"
            >
              装备补给与礼物
            </button>
            <button
              type="button"
              :class="['btn', shopTab === 'books' ? 'btn-primary' : '']"
              style="padding: 5px 12px; font-size: 12.5px"
              @click="shopTab = 'books'"
            >
              校园书店（买书）
            </button>
          </div>
          <button type="button" class="btn" @click="store.activeDrawer = null">
            关闭
          </button>
        </div>
      </div>

      <template v-if="shopTab === 'items'">
        <div v-if="metClassmates.length > 0" class="gift-bar">
          <span class="small" style="font-weight: 700">买礼物赠送给：</span>
          <button
            v-for="cm in metClassmates"
            :key="cm.id"
            type="button"
            :class="['mate-pick', giftTarget === cm.id ? 'active' : '']"
            @click="giftTarget = cm.id"
          >
            <CharacterAvatar :character-id="cm.id" :stage="store.currentStage" :size="22" rounded="circle" />
            <span>{{ cm.name }}</span>
          </button>
        </div>

        <div class="shop-grid">
          <div v-for="item in visibleItems" :key="item.id" class="shop-card">
            <div class="shop-top">
              <div>
                <strong>{{ item.name }}</strong>
                <span class="badge badge-accent" style="margin-left: 6px">
                  {{
                    item.category === 'gear'
                      ? '永久装备'
                      : item.category === 'consumable'
                        ? '即时补给'
                        : '同学礼物'
                  }}
                </span>
              </div>
              <button
                type="button"
                class="btn btn-primary"
                :disabled="
                  (item.once && store.state.ownedGear.includes(item.id)) ||
                  store.state.money < item.price
                "
                @click="
                  store.buyShopItem(
                    item.id,
                    item.category === 'gift' ? giftTarget : undefined
                  )
                "
              >
                {{
                  item.once && store.state.ownedGear.includes(item.id)
                    ? '已拥有'
                    : `¥${item.price} 购买`
                }}
              </button>
            </div>
            <div class="small muted" style="margin: 6px 0">{{ item.desc }}</div>
            <div class="small" style="font-weight: 600; color: var(--accent-text)">
              {{ item.effectHint }}
            </div>
          </div>
        </div>
      </template>

      <!-- 校园书店 -->
      <template v-else>
        <p class="small muted" style="margin-top: 0">
          买下的好书会自动放进左侧「书架」，可在日常行动「阅读书本」中花 18 体力分节研读，永久提升智力、情商、体魄与对应学科领悟！
        </p>
        <div class="shop-grid">
          <div v-for="book in visibleBooks" :key="book.id" class="shop-card">
            <div class="shop-top">
              <div>
                <strong>{{ book.title }}</strong>
                <span class="badge badge-accent" style="margin-left: 6px">
                  {{ book.totalChapters }} 节
                </span>
              </div>
              <button
                type="button"
                class="btn btn-primary"
                :disabled="
                  store.state.bookProgress?.[book.id] !== undefined ||
                  store.state.money < book.price
                "
                @click="store.purchaseBook(book.id)"
              >
                {{
                  store.state.bookProgress?.[book.id] === undefined
                    ? `¥${book.price} 购入`
                    : store.state.bookProgress[book.id] >= book.totalChapters
                      ? '已读完'
                      : '在书架中'
                }}
              </button>
            </div>
            <div class="small muted" style="margin: 4px 0">
              {{ book.author }} · {{ book.desc }}
            </div>
            <div class="small" style="font-weight: 600; color: var(--accent-text)">
              {{ book.perReadHint }}
            </div>
            <div class="small" style="font-weight: 700; color: #15803d; margin-top: 2px">
              {{ book.finishHint }}
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.shop-tabs {
  display: inline-flex;
  gap: 5px;
}
.gift-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
  margin-bottom: 12px;
}
.mate-pick {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px 4px 4px;
  border-radius: 999px;
  border: 1.5px solid var(--border-warm);
  background: #ffffff;
  font-size: 12.5px;
  font-weight: 700;
}
.mate-pick.active {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent-text);
}
.shop-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 10px;
}
.shop-card {
  padding: 13px 14px;
  border-radius: 14px;
  border: 1px solid var(--border-warm);
  background: var(--paper-soft);
}
.shop-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
</style>
