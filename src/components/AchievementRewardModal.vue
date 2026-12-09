<script setup lang="ts">
import { computed, ref } from 'vue'
import { ACH_INCENTIVES, WORLDVIEWS } from '../data/studentAgeRules'
import { useGameStore } from '../store/useGameStore'
import type { CoreAttrId } from '../types/game'

const store = useGameStore()
const limitTarget = ref<CoreAttrId>('logic')

const mode = computed(() =>
  store.state.pendingAchChoices && store.state.pendingAchChoices.length > 0
    ? 'ach'
    : 'worldview'
)

const achOptions = computed(() =>
  (store.state.pendingAchChoices ?? [])
    .map((id) => ACH_INCENTIVES.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a))
)
</script>

<template>
  <div class="modal-backdrop">
    <div class="modal-panel wide">
      <template v-if="mode === 'ach'">
        <div class="modal-header">
          <h2>★ 成就晋升【{{ store.achTitle }}】· 三选一成长激励</h2>
          <button
            type="button"
            class="btn"
            :disabled="store.state.vitals.mood < 12"
            @click="store.refreshAch()"
          >
            刷新选项（-12 心情，现有 {{ Math.round(store.state.vitals.mood) }}）
          </button>
        </div>

        <p class="small muted">
          选择一项永久流派特质。选择「沉思」满 3 次后将解锁「突破极限」（打破 Lv10 上限冲击 1600 L级）！
        </p>

        <div class="cards-3">
          <div v-for="item in achOptions" :key="item.id" class="pick-box notebook-card">
            <div>
              <strong>{{ item.name }}</strong>
              <p class="small muted" style="margin: 6px 0">{{ item.desc }}</p>

              <div v-if="item.id === 'inc_limit_break'" style="margin-top: 8px">
                <span class="small">选择突破方向：</span>
                <div style="display: flex; gap: 4px; margin-top: 4px">
                  <button
                    v-for="st in ([{ id: 'logic', label: '智力' }, { id: 'eq', label: '情商' }, { id: 'health', label: '体魄' }] as const)"
                    :key="st.id"
                    type="button"
                    class="btn"
                    :class="limitTarget === st.id ? 'btn-primary' : ''"
                    style="padding: 3px 8px; font-size: 11.5px"
                    @click="limitTarget = st.id"
                  >
                    {{ st.label }}
                  </button>
                </div>
              </div>
            </div>
            <button
              type="button"
              class="btn btn-primary"
              style="margin-top: 10px"
              @click="store.pickAchIncentive(item.id, limitTarget)"
            >
              选定该项激励
            </button>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="modal-header">
          <h2>✦ 确立个人人生观（高中核心质变）</h2>
        </div>
        <p class="small muted">
          随着高中视野与阅历展开，选定你今后前行的核心信条（随阅历同步升至 Lv.10）：
        </p>
        <div class="cards-2">
          <div v-for="w in WORLDVIEWS" :key="w.id" class="pick-box notebook-card">
            <div>
              <strong>{{ w.name }}</strong>
              <span class="badge badge-accent" style="margin-left: 6px">{{ w.subtitle }}</span>
              <p class="small" style="margin: 8px 0 4px">{{ w.basePerk }}</p>
              <div class="small muted">{{ w.lvUpPerk }}</div>
            </div>
            <button
              type="button"
              class="btn btn-primary"
              style="margin-top: 10px"
              @click="store.pickWorldview(w.id)"
            >
              确立【{{ w.name }}】
            </button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.cards-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.cards-2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
@media (max-width: 720px) {
  .cards-3,
  .cards-2 {
    grid-template-columns: 1fr;
  }
}
.pick-box {
  padding: 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
</style>
