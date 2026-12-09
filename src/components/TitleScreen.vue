<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { TITLE_BG } from '../assets/art'
import { DIFFICULTIES, HONOR_SHOP_ITEMS, TALENTS } from '../data/studentAgeRules'
import { listSlots } from '../engine/saveManager'
import { useGameStore } from '../store/useGameStore'
import type {
  DifficultyId,
  FamilyPerkId,
  Gender,
  PersonalityAxes,
  StageId,
  TalentId
} from '../types/game'
import CharacterAvatar from './CharacterAvatar.vue'
import GameIcon from './GameIcon.vue'

const store = useGameStore()

const playerName = ref('林致远')
const gender = ref<Gender>('boy')
const previewStage = ref<StageId>('middle')
const birthYear = ref<2011 | 2012>(2012)
const difficulty = ref<DifficultyId>('normal')
const familyPerk = ref<FamilyPerkId>('scholar')
const axes = reactive<PersonalityAxes>({
  social: 'extrovert',
  mindset: 'open',
  judgment: 'rational',
  drive: 'driven'
})

const talents = reactive<Record<TalentId, number>>({
  init_logic: 3,
  init_eq: 3,
  init_health: 3,
  read_speed: 2,
  energy_rec: 2,
  turn_motivation: 2,
  turn_money: 2,
  turn_exp: 1,
  turn_trust: 1,
  turn_mood: 1
})

const showHall = ref(false)
const showArchive = ref(false)
const showTalents = ref(false)

const totalTalentBudget = computed(
  () => 20 + (store.metaProfile.talentBonusPoints ?? 0)
)
const usedTalentPoints = computed(() =>
  Object.values(talents).reduce((a, b) => a + b, 0)
)
const remainingTalentPoints = computed(
  () => totalTalentBudget.value - usedTalentPoints.value
)

const slots = computed(() => listSlots())
const hasAutoSave = computed(() =>
  slots.value.some((s) => s.slotId === 'auto' && s.meta)
)

const perkOptions: Array<{ id: FamilyPerkId; title: string; desc: string }> = [
  {
    id: 'scholar',
    title: '书香自律家庭',
    desc: '重点片区起步，智力 +6、自律 +8、语数进度加成'
  },
  {
    id: 'warm',
    title: '松弛有爱家庭',
    desc: '初始心情高、零花钱 +¥50，情商 +6、信任 +6'
  },
  {
    id: 'tech',
    title: '数字创客家庭',
    desc: '信息素养 +12、动力 +6、零花钱 +¥40'
  }
]

function adjustTalent(id: TalentId, delta: number, maxLevel: number): void {
  const cur = talents[id]
  if (delta > 0 && (cur >= maxLevel || remainingTalentPoints.value <= 0)) return
  if (delta < 0 && cur <= 0) return
  talents[id] = cur + delta
}

function onStart(): void {
  store.startNewGame({
    playerName: playerName.value,
    gender: gender.value,
    birthYear: birthYear.value,
    difficulty: difficulty.value,
    familyPerk: familyPerk.value,
    personalityAxes: { ...axes },
    talents: { ...talents }
  })
}
</script>

<template>
  <div class="title-stage" :data-perf="store.perfMode">
    <img :src="TITLE_BG" alt="" class="stage-bg" />
    <div class="title-veil" />

    <div class="top-floating-pills">
      <button
        type="button"
        class="perf-floating-pill notebook-card"
        @click="showArchive = !showArchive"
      >
        🏛 时光档案馆（荣誉 {{ store.metaProfile.honorPoints }}）
      </button>
      <button
        type="button"
        class="perf-floating-pill notebook-card"
        @click="store.togglePerfMode"
      >
        <GameIcon name="bolt" :size="13" />
        <span>{{ store.perfMode === 'smooth' ? '流畅版' : '标准动效' }}</span>
      </button>
    </div>

    <div class="title-container">
      <!-- 左侧校园主题视觉与主角预览 -->
      <div class="title-brand-side">
        <div class="hero-tag">
          <GameIcon name="sparkle" :size="14" />
          2018 → 2030 · 小初高十二年成长物语
        </div>
        <h1>学生时代 2030</h1>
        <p class="hero-sub">
          手绘滨河小城自由探索、三维 11 级指数成长、新高考 <strong>3+1+2</strong> 选科与家庭议事交涉。
          重温 2011–2012 一代人的青葱岁月与时代答卷。
        </p>

        <div class="preview-card notebook-card">
          <CharacterAvatar
            :character-id="gender === 'boy' ? 'player_boy' : 'player_girl'"
            :gender="gender"
            :stage="previewStage"
            mood="happy"
            variant="standing"
            :size="220"
            show-mood-badge
          />
          <div style="flex: 1">
            <div class="preview-name">{{ playerName.trim() || '林致远' }}</div>
            <div class="small muted">
              {{ birthYear }} 年生 · {{ birthYear + 18 }} 届高考生 ·
              {{ gender === 'boy' ? '男生视角（推荐）' : '女生视角' }}
            </div>
            <div class="stage-preview-pills">
              <button
                v-for="st in ([
                  { id: 'elementary', label: '小学' },
                  { id: 'middle', label: '初中' },
                  { id: 'high', label: '高中' }
                ] as const)"
                :key="st.id"
                type="button"
                :class="['mini-stage-pill', previewStage === st.id ? 'active' : '']"
                @click="previewStage = st.id"
              >
                {{ st.label }}
              </button>
            </div>
            <div class="preview-quote">
              “十二年的每次微小选择，最终都会把你推向理想的远方。”
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧创建档案卡片 -->
      <div class="title-form-card notebook-card">
        <h2 class="form-title">新生入学手账</h2>

        <div class="two-col">
          <div class="field">
            <label>主角姓名</label>
            <input v-model="playerName" maxlength="10" placeholder="输入你的名字" />
          </div>
          <div class="field">
            <label>出生届别</label>
            <div class="seg-row">
              <button
                type="button"
                :class="['btn', birthYear === 2012 ? 'btn-primary' : '']"
                @click="birthYear = 2012"
              >
                2030届
              </button>
              <button
                type="button"
                :class="['btn', birthYear === 2011 ? 'btn-primary' : '']"
                @click="birthYear = 2011"
              >
                2029届
              </button>
            </div>
          </div>
        </div>

        <div class="field">
          <label>难度选择</label>
          <div class="seg-row">
            <button
              v-for="d in DIFFICULTIES"
              :key="d.id"
              type="button"
              :class="['btn', difficulty === d.id ? 'btn-primary' : '']"
              :title="d.desc"
              @click="difficulty = d.id"
            >
              {{ d.name }}
            </button>
          </div>
          <div class="small muted" style="margin-top: 4px">
            {{ DIFFICULTIES.find((d) => d.id === difficulty)?.desc }}
          </div>
        </div>

        <div class="field">
          <label>成长起点氛围</label>
          <div class="perk-list">
            <button
              v-for="p in perkOptions"
              :key="p.id"
              type="button"
              :class="['perk-card', familyPerk === p.id ? 'active' : '']"
              @click="familyPerk = p.id"
            >
              <div class="perk-title">{{ p.title }}</div>
              <div class="small muted">{{ p.desc }}</div>
            </button>
          </div>
        </div>

        <!-- 性格轴 + 天赋点加点折迭区 -->
        <div class="setup-toggles">
          <button
            type="button"
            class="btn"
            style="flex: 1; font-size: 12px"
            @click="showTalents = !showTalents"
          >
            {{ showTalents ? '收起性格与天赋' : `性格测试 & 天赋加点（余 ${remainingTalentPoints} 点）` }}
          </button>
        </div>

        <div v-if="showTalents" class="talent-panel">
          <div class="axes-row">
            <button
              type="button"
              class="btn mini"
              @click="axes.social = axes.social === 'extrovert' ? 'introvert' : 'extrovert'"
            >
              {{ axes.social === 'extrovert' ? '外向(+热情)' : '内向(+阅读)' }}
            </button>
            <button
              type="button"
              class="btn mini"
              @click="axes.mindset = axes.mindset === 'open' ? 'pragmatic' : 'open'"
            >
              {{ axes.mindset === 'open' ? '开放(+阅历)' : '务实(+零花)' }}
            </button>
            <button
              type="button"
              class="btn mini"
              @click="axes.judgment = axes.judgment === 'rational' ? 'emotional' : 'rational'"
            >
              {{ axes.judgment === 'rational' ? '理性(+智力)' : '感性(+情商)' }}
            </button>
            <button
              type="button"
              class="btn mini"
              @click="axes.drive = axes.drive === 'driven' ? 'chill' : 'driven'"
            >
              {{ axes.drive === 'driven' ? '上进(+动力)' : '随性(+心情)' }}
            </button>
          </div>
          <div class="talent-list">
            <div v-for="t in TALENTS" :key="t.id" class="t-row">
              <span class="small"><strong>{{ t.name }}</strong> <span class="muted">{{ t.desc }}</span></span>
              <div class="t-ctrl">
                <button type="button" class="t-btn" @click="adjustTalent(t.id, -1, t.maxLevel)">-</button>
                <strong>{{ talents[t.id] }}/{{ t.maxLevel }}</strong>
                <button type="button" class="t-btn" @click="adjustTalent(t.id, 1, t.maxLevel)">+</button>
              </div>
            </div>
          </div>
        </div>

        <div class="cta-row">
          <button
            type="button"
            class="btn btn-primary btn-lg"
            style="flex: 1"
            @click="onStart"
          >
            开启 12 年学业之旅
            <GameIcon name="arrowRight" :size="16" />
          </button>
          <button
            v-if="hasAutoSave"
            type="button"
            class="btn btn-soft btn-lg"
            @click="store.loadGame('auto')"
          >
            继续上次存档
          </button>
        </div>

        <div class="form-footer">
          <button type="button" class="link-btn" @click="showHall = !showHall">
            <GameIcon name="trophy" :size="14" />
            {{ showHall ? '收起名人堂' : `毕业纪念名人堂 (${store.hallOfFame.length})` }}
          </button>
        </div>

        <div v-if="showHall" class="hall-box">
          <div v-if="store.hallOfFame.length === 0" class="muted small">
            完成 2030 高考志愿填报后，你的专属毕业档案将收藏在这里。
          </div>
          <div v-for="h in store.hallOfFame" :key="h.id" class="hall-item">
            <strong>{{ h.playerName }}（{{ h.birthYear }}生）</strong>
            <span class="small">{{ h.finalScore }} 分 · {{ h.universityName }}</span>
            <span class="badge badge-accent">{{ h.careerTitle }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 时光档案馆（荣誉商店多周目弹窗） -->
    <div v-if="showArchive" class="modal-backdrop" @click.self="showArchive = false">
      <div class="modal-panel wide">
        <div class="modal-header">
          <h2>🏛 时光档案馆 · 多周目荣誉传承（可用荣誉：{{ store.metaProfile.honorPoints }}）</h2>
          <button type="button" class="btn" @click="showArchive = false">关闭</button>
        </div>
        <p class="small muted">
          通关一周目结算总分可赢取 80 ~ 1890 点荣誉。已累计通关 {{ store.metaProfile.totalRuns }} 次，天赋上限扩容 +{{ store.metaProfile.talentBonusPoints }} 点。
        </p>
        <div class="archive-grid">
          <div v-for="item in HONOR_SHOP_ITEMS" :key="item.id" class="archive-card">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px">
              <strong>{{ item.name }}</strong>
              <button
                type="button"
                class="btn btn-primary"
                style="padding: 4px 10px; font-size: 12px"
                :disabled="store.metaProfile.unlockedShopIds.includes(item.id) || store.metaProfile.honorPoints < item.cost"
                @click="store.unlockHonorShopItem(item.id)"
              >
                {{ store.metaProfile.unlockedShopIds.includes(item.id) ? '已传承' : `${item.cost} 荣誉` }}
              </button>
            </div>
            <div class="small muted" style="margin-top: 4px">{{ item.desc }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.title-stage {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px 20px;
}
.top-floating-pills {
  position: fixed;
  top: 14px;
  right: 18px;
  z-index: 10;
  display: flex;
  gap: 8px;
}
.perf-floating-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink);
}
.stage-preview-pills {
  display: flex;
  gap: 6px;
  margin-top: 7px;
}
.mini-stage-pill {
  border: 1px solid var(--border-warm);
  background: rgba(255, 255, 255, 0.85);
  color: var(--ink-soft);
  border-radius: 999px;
  padding: 2px 10px;
  font-size: 11px;
  font-weight: 700;
}
.mini-stage-pill.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}
.title-veil {
  position: fixed;
  inset: 0;
  z-index: 1;
  background: linear-gradient(
    115deg,
    rgba(252, 248, 240, 0.78) 0%,
    rgba(252, 248, 240, 0.56) 55%,
    rgba(252, 248, 240, 0.72) 100%
  );
}
.title-container {
  position: relative;
  z-index: 2;
  max-width: 1100px;
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 480px;
  gap: 28px;
  align-items: center;
}
@media (max-width: 920px) {
  .title-container {
    grid-template-columns: 1fr;
  }
}
.hero-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #a54a17;
  background: #fcf8f0;
  border: 1.5px solid #d97236;
  padding: 4px 12px;
  border-radius: 999px;
}
h1 {
  margin: 12px 0 8px;
  font-size: 40px;
  font-weight: 800;
  color: #2c241e;
}
.hero-sub {
  margin: 0 0 18px;
  font-size: 14.5px;
  color: #4f4236;
  max-width: 480px;
}
.preview-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  max-width: 480px;
}
.preview-name {
  font-size: 18px;
  font-weight: 800;
}
.preview-quote {
  margin-top: 8px;
  font-size: 12.5px;
  color: #6f5d4d;
  font-style: italic;
}
.title-form-card {
  padding: 20px 22px;
}
.form-title {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 800;
}
.field {
  margin-bottom: 11px;
}
.field label {
  display: block;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ink-soft);
  margin-bottom: 4px;
}
.field input {
  width: 100%;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1.5px solid var(--border-warm);
  background: #fff;
  font-size: 13.5px;
}
.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.seg-row {
  display: flex;
  gap: 6px;
}
.seg-row .btn {
  flex: 1;
  padding: 6px 6px;
  font-size: 12px;
}
.perk-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.perk-card {
  text-align: left;
  padding: 8px 11px;
  border-radius: 11px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
}
.perk-card.active {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.perk-title {
  font-weight: 700;
  font-size: 13px;
}
.setup-toggles {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
}
.talent-panel {
  padding: 10px;
  border-radius: 12px;
  background: var(--paper-soft);
  border: 1.5px solid var(--border-warm);
  margin-bottom: 10px;
}
.axes-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 5px;
  margin-bottom: 8px;
}
.btn.mini {
  padding: 4px 6px;
  font-size: 11px;
}
.talent-list {
  max-height: 150px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.t-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11.5px;
}
.t-ctrl {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.t-btn {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  border: 1px solid var(--border-ink);
  background: #fff;
  font-weight: 800;
}
.cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}
.btn-lg {
  padding: 10px 16px;
  font-size: 14px;
}
.form-footer {
  margin-top: 10px;
  text-align: center;
}
.link-btn {
  border: none;
  background: transparent;
  color: var(--ink-soft);
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.hall-box {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--border-warm);
  max-height: 140px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.hall-item {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  padding: 6px 10px;
  border-radius: 8px;
  background: var(--paper-soft);
}
.archive-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 10px;
}
.archive-card {
  padding: 12px;
  border-radius: 12px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
}
</style>
