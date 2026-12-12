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
  CLASSMATES.find((c) => store.state.classmates[c.id]?.met && !c.isPlaceholder)?.id ?? 'lin_zhixia'
)

const metClassmates = computed(() =>
  CLASSMATES.filter((c) => store.state.classmates[c.id]?.met && !c.isPlaceholder)
)

const visibleItems = computed(() => {
  const cur = getStageOrder(store.currentStage)
  return SHOP_ITEMS.filter((it) => cur >= getStageOrder(it.minStage))
})

const visibleBooks = computed(() => {
  const cur = getStageOrder(store.currentStage)
  return BOOKS.filter((b) => cur >= getStageOrder(b.minStage))
})

function effectiveBookPrice(price: number): number {
  return (store.state.explorePerks ?? []).includes('exp_bookworm')
    ? Math.round(price * 0.8)
    : price
}
</script>

<template>
  <div class="modal-backdrop" @click.self="store.activeDrawer = null">
    <div class="modal-panel wide shop-panel">
      <div class="tape-label modal-tape">校门口小店</div>
      <button
        type="button"
        class="icon-square shop-close"
        title="关闭"
        aria-label="关闭小店"
        @click="store.activeDrawer = null"
      >
        ✕
      </button>

      <div class="modal-header shop-head">
        <h2>
          <GameIcon name="shop" :size="19" />
          校园小店 &amp; 书城
        </h2>
        <div class="shop-head-side">
          <span class="res-chip shop-money" title="零花钱余额">
            <GameIcon name="coin" :size="12" />
            <span class="res-k">零花钱</span>
            <b>¥{{ store.state.money }}</b>
          </span>
          <span class="badge badge-buff shop-open">营业中</span>
        </div>
      </div>

      <div class="shop-tabbar" role="tablist" aria-label="小店分类">
        <button
          type="button"
          class="shop-tab"
          :class="{ active: shopTab === 'items' }"
          @click="shopTab = 'items'"
        >
          <GameIcon name="shop" :size="13" />
          装备补给与礼物
        </button>
        <button
          type="button"
          class="shop-tab"
          :class="{ active: shopTab === 'books' }"
          @click="shopTab = 'books'"
        >
          <GameIcon name="book" :size="13" />
          校园书店（买书）
        </button>
        <span class="shop-tab-foot">纸货架 · 今日营业</span>
      </div>

      <div class="shop-body">
        <template v-if="shopTab === 'items'">
          <div v-if="metClassmates.length > 0" class="gift-bar">
            <span class="gift-label">
              <GameIcon name="gift" :size="13" />
              买礼物赠送给
              <span class="gift-note">每位同学每回合限 1 次</span>
            </span>
            <div class="mate-picks">
              <button
                v-for="cm in metClassmates"
                :key="cm.id"
                type="button"
                class="mate-pick"
                :class="{ active: giftTarget === cm.id }"
                @click="giftTarget = cm.id"
              >
                <CharacterAvatar
                  :character-id="cm.id"
                  :stage="store.currentStage"
                  :size="22"
                  rounded="circle"
                />
                <span>{{ cm.name }}</span>
                <GameIcon v-if="giftTarget === cm.id" name="check" :size="11" />
              </button>
            </div>
          </div>

          <div class="shelf-grid">
            <article
              v-for="item in visibleItems"
              :key="item.id"
              class="shelf-card"
              :class="{ soldout: Boolean(item.once && store.state.ownedGear.includes(item.id)) }"
            >
              <div class="price-ticket">
                <span class="pt-yen">¥</span>
                <b>{{ store.getItemEffectivePrice(item.id, item.price) }}</b>
              </div>

              <div class="shelf-card-head">
                <span
                  class="shelf-tag"
                  :class="
                    item.category === 'gear'
                      ? 'tag-gear'
                      : item.category === 'consumable'
                        ? 'tag-consumable'
                        : 'tag-gift'
                  "
                >
                  {{
                    item.category === 'gear'
                      ? '永久装备'
                      : item.category === 'consumable'
                        ? '即时补给'
                        : '同学礼物'
                  }}
                </span>
              </div>

              <h3 class="shelf-name">{{ item.name }}</h3>
              <p class="shelf-desc">{{ item.desc }}</p>
              <div class="shelf-effect">
                <GameIcon name="sparkle" :size="11" />
                <span>{{ item.effectHint }}</span>
              </div>

              <button
                type="button"
                class="btn btn-primary shelf-buy"
                :disabled="
                  (item.once && store.state.ownedGear.includes(item.id)) ||
                  store.state.money < store.getItemEffectivePrice(item.id, item.price) ||
                  (item.category === 'gift' && Boolean(store.state.classmates[giftTarget]?.giftedThisTurn))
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
                    : item.category === 'gift' && store.state.classmates[giftTarget]?.giftedThisTurn
                      ? '本回合已赠'
                      : `¥${store.getItemEffectivePrice(item.id, item.price)} 购买`
                }}
              </button>
            </article>
          </div>
        </template>

        <template v-else>
          <div class="gift-bar book-bar">
            <span class="gift-label book-hint">
              <GameIcon name="book" :size="13" />
              购入好书放进「书架」后，每回合自动推进
              <b>{{ store.state.readSpeed }}</b> 页进度，也可在图书馆手动研读！
            </span>
            <button type="button" class="btn" @click="store.openNotebook('collection')">
              <GameIcon name="book" :size="13" />
              查看我的书架
            </button>
          </div>

          <div class="shelf-grid">
            <article
              v-for="book in visibleBooks"
              :key="book.id"
              class="shelf-card book-card"
              :class="{ soldout: store.state.bookProgress?.[book.id] !== undefined }"
            >
              <div class="price-ticket book-ticket">
                <span class="pt-yen">¥</span>
                <b>{{ effectiveBookPrice(book.price) }}</b>
              </div>

              <div class="shelf-card-head">
                <span class="shelf-tag tag-book">
                  {{
                    book.theme === 'science'
                      ? '科学'
                      : book.theme === 'literature'
                        ? '文学'
                        : book.theme === 'humanities'
                          ? '人文'
                          : book.theme === 'sport'
                            ? '体魄'
                            : '科技'
                  }}
                </span>
                <span class="shelf-pages">{{ book.totalPages }} 页 · {{ book.totalChapters }} 节</span>
              </div>

              <h3 class="shelf-name">{{ book.title }}</h3>
              <p class="shelf-desc">{{ book.author }} · {{ book.desc }}</p>
              <div class="shelf-effect">
                <GameIcon name="sparkle" :size="11" />
                <span>{{ book.perReadHint }}</span>
              </div>
              <div class="shelf-finish">{{ book.finishHint }}</div>

              <button
                type="button"
                class="btn btn-primary shelf-buy"
                :disabled="
                  store.state.bookProgress?.[book.id] !== undefined ||
                  store.state.money < effectiveBookPrice(book.price)
                "
                @click="store.purchaseBook(book.id)"
              >
                {{
                  store.state.bookProgress?.[book.id] === undefined
                    ? `¥${effectiveBookPrice(book.price)} 购入`
                    : store.state.bookProgress[book.id] >= book.totalChapters
                      ? '已读完'
                      : '在书架中'
                }}
              </button>
            </article>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shop-panel {
  display: flex;
  flex-direction: column;
  overflow: visible;
}

.shop-close {
  position: absolute;
  top: 13px;
  right: 13px;
  z-index: 4;
}

.shop-head {
  padding-right: 36px;
}

.shop-head-side {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.shop-money {
  padding: 3px 11px;
  font-size: 12.5px;
}

.shop-money b {
  font-size: 14.5px;
  color: #96531f;
}

.shop-open {
  font-size: 10.5px;
}

.shop-tabbar {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  margin-bottom: 12px;
  border-bottom: 1.5px solid var(--border-warm);
  padding-bottom: 0;
  flex-shrink: 0;
}

.shop-tab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 1.5px solid var(--border-warm);
  border-bottom: none;
  border-radius: 10px 10px 0 0;
  background: linear-gradient(180deg, #fbf1da, #f3e3c2);
  color: var(--ink-soft);
  padding: 6px 15px 7px;
  font-size: 12.5px;
  font-weight: 800;
  margin-bottom: -1.5px;
  transition: background 0.12s ease, color 0.12s ease;
}

.shop-tab:hover {
  color: var(--ink);
  background: linear-gradient(180deg, #fffdf6, #f6e8cb);
}

.shop-tab.active {
  background: linear-gradient(180deg, #fffdf6, var(--paper));
  border-color: var(--border-ink);
  color: #52381c;
  box-shadow: 0 -2px 0 var(--tan-deep) inset;
}

.shop-tab-foot {
  margin-left: auto;
  padding-bottom: 8px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--ink-faint);
}

.shop-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 2px 4px 2px 2px;
}

/* ---------- 礼物对象选择 ---------- */
.gift-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  margin-bottom: 12px;
  border-radius: 11px;
  border: 1.5px dashed var(--border-warm);
  background: linear-gradient(180deg, rgba(255, 253, 246, 0.9), rgba(246, 232, 203, 0.75));
}

.gift-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 800;
  color: var(--ink-soft);
}

.gift-note {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--ink-faint);
  border-left: 1px solid var(--border-warm);
  padding-left: 7px;
}

.mate-picks {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.mate-pick {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 11px 3px 4px;
  border-radius: 999px;
  border: 1.5px solid var(--border-warm);
  background: #fffdf6;
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.12);
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-soft);
  transition: transform 0.12s ease, border-color 0.12s ease;
}

.mate-pick:hover {
  transform: translateY(-1px);
  border-color: var(--wood);
}

.mate-pick.active {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent-text);
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.18);
}

/* ---------- 货架 ---------- */
.shelf-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(252px, 1fr));
  gap: 12px;
  padding-bottom: 4px;
}

.shelf-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 12px 13px 13px;
  border-radius: 12px;
  border: 1.5px solid var(--border-warm);
  background: linear-gradient(180deg, #fffdf6 0%, #fbf1db 62%, #f5e6c6 100%);
  box-shadow: var(--shadow-card);
}

/* 底部一层“货架木板” */
.shelf-card::after {
  content: '';
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: -5px;
  height: 5px;
  border-radius: 0 0 8px 8px;
  background: linear-gradient(180deg, #d9b47b, #b98b57);
  opacity: 0.75;
}

.shelf-card.soldout {
  border-style: dashed;
  opacity: 0.72;
}

.shelf-card-head {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 20px;
  padding-right: 54px;
}

.shelf-tag {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.06em;
  border: 1px solid transparent;
}

.tag-gear {
  background: #e7eff8;
  border-color: rgba(78, 127, 176, 0.4);
  color: #2f5b85;
}

.tag-consumable {
  background: #fbeadb;
  border-color: rgba(201, 118, 47, 0.4);
  color: #96531f;
}

.tag-gift {
  background: #fbe9ee;
  border-color: rgba(217, 135, 158, 0.5);
  color: #a24b60;
}

.tag-book {
  background: #ecf3e8;
  border-color: rgba(78, 140, 99, 0.4);
  color: #2f6b40;
}

.shelf-pages {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--ink-faint);
}

.shelf-name {
  margin: 5px 0 4px;
  font-family: var(--font-display);
  font-size: 17px;
  line-height: 1.25;
  color: #4a3016;
  padding-right: 4px;
}

.shelf-desc {
  margin: 0 0 8px;
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--ink-soft);
}

.shelf-effect {
  display: flex;
  align-items: flex-start;
  gap: 4px;
  padding: 5px 8px;
  border-radius: 7px;
  background: rgba(224, 165, 63, 0.12);
  border: 1px dashed rgba(201, 138, 44, 0.45);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.45;
  color: #8a5a1d;
}

.shelf-effect :deep(svg) {
  flex-shrink: 0;
  margin-top: 1px;
}

.shelf-finish {
  margin-top: 5px;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.45;
  color: #2e6f56;
}

.shelf-buy {
  margin-top: auto;
  padding-top: 5px;
  padding-bottom: 5px;
  width: 100%;
  font-size: 12.5px;
  padding-top: 6px;
  border-radius: 9px;
}

.shelf-buy:disabled {
  opacity: 0.5;
}

/* 底部购买按钮与效果说明留白 */
.shelf-effect + .shelf-buy,
.shelf-finish + .shelf-buy {
  margin-top: 10px;
}

/* ---------- 价格票 ---------- */
.price-ticket {
  position: absolute;
  top: 9px;
  right: -8px;
  z-index: 2;
  display: inline-flex;
  align-items: baseline;
  gap: 1px;
  padding: 1px 10px 1px 14px;
  border-radius: 5px;
  border: 1.5px solid #cfa867;
  background: linear-gradient(180deg, #fff3d4 0%, var(--tape) 55%, #e5c286 100%);
  color: #6a4a25;
  transform: rotate(2.2deg);
  box-shadow: 0 2px 0 rgba(122, 88, 52, 0.22), 0 4px 8px rgba(90, 60, 30, 0.14);
}

.price-ticket::before {
  content: '';
  position: absolute;
  left: 5px;
  top: 50%;
  width: 4px;
  height: 4px;
  margin-top: -2px;
  border-radius: 50%;
  background: #fbf3e3;
  box-shadow: inset 0 1px 2px rgba(90, 60, 30, 0.4);
}

.price-ticket .pt-yen {
  font-size: 10.5px;
  font-weight: 800;
  opacity: 0.8;
}

.price-ticket b {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.book-ticket {
  transform: rotate(1.6deg);
}

/* ---------- 书城说明条 ---------- */
.book-bar {
  justify-content: space-between;
}

.book-hint {
  flex: 1;
  min-width: 240px;
  max-width: 640px;
  line-height: 1.5;
}

.book-hint b {
  color: var(--accent-text);
}

@media (max-width: 900px) {
  .shelf-card-head {
    padding-right: 46px;
  }
}
</style>
