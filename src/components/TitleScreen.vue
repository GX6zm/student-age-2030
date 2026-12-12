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

/* 主菜单 / 弹窗开关 */
const showStart = ref(false)
const startStep = ref<1 | 2>(1)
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

const stageOptions = [
  { id: 'elementary', label: '小学' },
  { id: 'middle', label: '初中' },
  { id: 'high', label: '高中' }
] as const

const currentPerk = computed(() =>
  perkOptions.find((p) => p.id === familyPerk.value)
)

function adjustTalent(id: TalentId, delta: number, maxLevel: number): void {
  const cur = talents[id]
  if (delta > 0 && (cur >= maxLevel || remainingTalentPoints.value <= 0)) return
  if (delta < 0 && cur <= 0) return
  talents[id] = cur + delta
}

function openStart(): void {
  startStep.value = 1
  showStart.value = true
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
  <div class="title-stage" :data-perf="store.perfMode" :data-stage="'middle'">
    <img :src="TITLE_BG" alt="" class="stage-bg title-bg" />
    <div class="title-veil" />
    <div class="title-sun" />

    <!-- 右上角快捷入口 -->
    <div class="title-top-right">
      <button type="button" class="btn-scene" @click="showArchive = true">
        <GameIcon name="trophy" :size="14" />
        <span>时光档案馆</span>
        <b class="honor-num">{{ store.metaProfile.honorPoints }}</b>
      </button>
      <button type="button" class="btn-scene" @click="store.togglePerfMode">
        <GameIcon name="bolt" :size="14" />
        <span>{{ store.perfMode === 'smooth' ? '流畅版' : '标准动效' }}</span>
      </button>
    </div>

    <!-- 主视觉：书法标题 + 竖排菜单 -->
    <div class="title-main">
      <div class="logo-wrap">
        <span class="logo-ribbon">2018 — 2030 · 小初高十二年成长物语</span>
        <h1 class="scene-logo logo-cn">学生时代</h1>
        <div class="logo-en-row">
          <span class="logo-rule" />
          <span class="scene-logo-sub">School Days</span>
          <span class="logo-rule" />
        </div>
        <div class="logo-year">2030</div>
      </div>

      <nav class="title-menu">
        <button type="button" class="menu-item" @click="openStart">
          <span class="menu-tick">◆</span>新生入学
        </button>
        <button
          type="button"
          class="menu-item"
          :disabled="!hasAutoSave"
          :title="hasAutoSave ? '读取自动存档' : '暂无自动存档'"
          @click="store.loadGame('auto')"
        >
          <span class="menu-tick">◆</span>继续上次
        </button>
        <button type="button" class="menu-item" @click="showArchive = true">
          <span class="menu-tick">◆</span>时光档案馆
        </button>
        <button type="button" class="menu-item" @click="showHall = true">
          <span class="menu-tick">◆</span>毕业名人堂
        </button>
        <button type="button" class="menu-item" @click="store.togglePerfMode">
          <span class="menu-tick">◆</span>{{ store.perfMode === 'smooth' ? '切换标准动效' : '切换流畅模式' }}
        </button>
      </nav>
    </div>

    <!-- 左下角吉祥物与版本 -->
    <div class="title-bottom-left">
      <span class="chicken-chip">🐤 鸡哥巡校中</span>
        <span class="title-version">v0.4.0 · UI 重制版</span>
    </div>

    <!-- ============ 新生入学卡（两步创建） ============ -->
    <div v-if="showStart" class="modal-backdrop" @click.self="showStart = false">
      <div class="modal-panel create-panel tape-outside">
        <div class="tape-label modal-tape">新的开始</div>
        <button type="button" class="icon-square create-close" @click="showStart = false">
          ✕
        </button>

        <div class="step-dots">
          <span :class="['step-dot', startStep === 1 ? 'on' : '']">① 选择角色</span>
          <span class="step-line" />
          <span :class="['step-dot', startStep === 2 ? 'on' : '']">② 起步设定</span>
        </div>

        <!-- 第一步：性别 + 姓名 + 届别 -->
        <div v-if="startStep === 1" class="step-body">
          <div class="gender-row">
            <button
              type="button"
              :class="['polaroid', 'boy', gender === 'boy' ? 'picked' : '']"
              @click="gender = 'boy'"
            >
              <span class="polaroid-tape" />
              <span class="polaroid-frame">
                <CharacterAvatar character-id="player_boy" gender="boy" :stage="previewStage" variant="portrait" :size="132" />
                <span class="polaroid-symbol male">♂</span>
              </span>
              <strong class="polaroid-name">男生视角</strong>
            </button>

            <button
              type="button"
              :class="['polaroid', 'girl', gender === 'girl' ? 'picked' : '']"
              @click="gender = 'girl'; playerName = playerName === '林致远' ? '林知夏' : playerName"
            >
              <span class="polaroid-tape" />
              <span class="polaroid-frame">
                <CharacterAvatar character-id="player_girl" gender="girl" :stage="previewStage" variant="portrait" :size="132" />
                <span class="polaroid-symbol female">♀</span>
              </span>
              <strong class="polaroid-name">女生视角</strong>
            </button>
          </div>

          <p class="gender-note">性别只影响剧情差异与部分对话，不改变能力上限与职业走向。</p>

          <div class="create-fields">
            <label class="field-row">
              <span class="field-cap">姓名</span>
              <input v-model="playerName" maxlength="10" placeholder="输入你的名字" />
            </label>
            <div class="field-row">
              <span class="field-cap">届别</span>
              <div class="seg-row">
                <button
                  type="button"
                  :class="['btn', birthYear === 2012 ? 'btn-primary' : '']"
                  @click="birthYear = 2012"
                >
                  2030 届
                </button>
                <button
                  type="button"
                  :class="['btn', birthYear === 2011 ? 'btn-primary' : '']"
                  @click="birthYear = 2011"
                >
                  2029 届
                </button>
              </div>
            </div>
            <div class="field-row">
              <span class="field-cap">预览</span>
              <div class="seg-row">
                <button
                  v-for="st in stageOptions"
                  :key="st.id"
                  type="button"
                  :class="['btn', previewStage === st.id ? 'btn-primary' : '']"
                  @click="previewStage = st.id"
                >
                  {{ st.label }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 第二步：难度 + 家庭氛围 + 性格天赋 -->
        <div v-else class="step-body">
          <div class="field-block">
            <span class="field-cap">难度选择</span>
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
            <p class="field-hint">{{ DIFFICULTIES.find((d) => d.id === difficulty)?.desc }}</p>
          </div>

          <div class="field-block">
            <span class="field-cap">成长起点氛围</span>
            <div class="perk-list">
              <button
                v-for="p in perkOptions"
                :key="p.id"
                type="button"
                :class="['perk-card', familyPerk === p.id ? 'active' : '']"
                @click="familyPerk = p.id"
              >
                <div class="perk-title">{{ p.title }}</div>
                <div class="perk-desc">{{ p.desc }}</div>
              </button>
            </div>
          </div>

          <button type="button" class="talent-toggle" @click="showTalents = !showTalents">
            <GameIcon name="sparkle" :size="14" />
            性格测试 &amp; 天赋加点（已分配 {{ usedTalentPoints }} / {{ totalTalentBudget }} 点）
            <em v-if="remainingTalentPoints > 0" class="talent-left">余 {{ remainingTalentPoints }}</em>
            <span class="talent-caret">{{ showTalents ? '▾' : '▸' }}</span>
          </button>

          <div v-if="showTalents" class="talent-panel">
            <div class="axes-row">
              <button type="button" class="btn mini" @click="axes.social = axes.social === 'extrovert' ? 'introvert' : 'extrovert'">
                {{ axes.social === 'extrovert' ? '外向 · 热情↑' : '内向 · 阅读↑' }}
              </button>
              <button type="button" class="btn mini" @click="axes.mindset = axes.mindset === 'open' ? 'pragmatic' : 'open'">
                {{ axes.mindset === 'open' ? '开放 · 阅历↑' : '务实 · 零花↑' }}
              </button>
              <button type="button" class="btn mini" @click="axes.judgment = axes.judgment === 'rational' ? 'emotional' : 'rational'">
                {{ axes.judgment === 'rational' ? '理性 · 智力↑' : '感性 · 情商↑' }}
              </button>
              <button type="button" class="btn mini" @click="axes.drive = axes.drive === 'driven' ? 'chill' : 'driven'">
                {{ axes.drive === 'driven' ? '上进 · 动力↑' : '随性 · 心情↑' }}
              </button>
            </div>
            <div class="talent-list">
              <div v-for="t in TALENTS" :key="t.id" class="t-row">
                <span class="t-name"><strong>{{ t.name }}</strong> <span class="muted">{{ t.desc }}</span></span>
                <div class="t-ctrl">
                  <button type="button" class="t-btn" @click="adjustTalent(t.id, -1, t.maxLevel)">-</button>
                  <strong>{{ talents[t.id] }}</strong>
                  <button type="button" class="t-btn" @click="adjustTalent(t.id, 1, t.maxLevel)">+</button>
                </div>
              </div>
            </div>
          </div>

          <p class="start-summary">
            {{ playerName.trim() || '林致远' }} · {{ birthYear }} 年生 · {{ birthYear + 18 }} 届高考 ·
            {{ gender === 'boy' ? '男生' : '女生' }} · {{ currentPerk?.title }}
          </p>
        </div>

        <footer class="create-footer">
          <button
            v-if="startStep === 2"
            type="button"
            class="btn"
            @click="startStep = 1"
          >
            ← 上一步
          </button>
          <span class="footer-spacer" />
          <button
            v-if="startStep === 1"
            type="button"
            class="btn btn-primary btn-lg"
            @click="startStep = 2"
          >
            下一步 →
          </button>
          <button
            v-else
            type="button"
            class="btn btn-primary btn-lg"
            @click="onStart"
          >
            开始游戏
            <GameIcon name="arrowRight" :size="15" />
          </button>
        </footer>
      </div>
    </div>

    <!-- ============ 时光档案馆 ============ -->
    <div v-if="showArchive" class="modal-backdrop" @click.self="showArchive = false">
      <div class="modal-panel wide archive-panel">
        <div class="tape-label modal-tape">时光档案馆</div>
        <button type="button" class="icon-square create-close" @click="showArchive = false">✕</button>
        <p class="archive-intro">
          多周目荣誉传承 · 可用荣誉 <b>{{ store.metaProfile.honorPoints }}</b>。
          通关一周目结算总分可赢取 80 ~ 1890 点荣誉，已通关 {{ store.metaProfile.totalRuns }} 次，
          天赋上限扩容 +{{ store.metaProfile.talentBonusPoints }} 点。
        </p>
        <div class="archive-grid">
          <div v-for="item in HONOR_SHOP_ITEMS" :key="item.id" class="archive-card">
            <span class="archive-pin" aria-hidden="true" />
            <div class="archive-card-head">
              <strong>{{ item.name }}</strong>
              <button
                type="button"
                class="btn archive-buy"
                :disabled="store.metaProfile.unlockedShopIds.includes(item.id) || store.metaProfile.honorPoints < item.cost"
                @click="store.unlockHonorShopItem(item.id)"
              >
                {{ store.metaProfile.unlockedShopIds.includes(item.id) ? '已传承' : `${item.cost} 荣誉` }}
              </button>
            </div>
            <div class="archive-desc">{{ item.desc }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- ============ 毕业名人堂 ============ -->
    <div v-if="showHall" class="modal-backdrop" @click.self="showHall = false">
      <div class="modal-panel hall-panel">
        <div class="tape-label modal-tape">毕业纪念名人堂</div>
        <button type="button" class="icon-square create-close" @click="showHall = false">✕</button>
        <div v-if="store.hallOfFame.length === 0" class="empty-hall">
          <div class="empty-frame">
            <div class="empty-emoji">🎓</div>
            <strong class="empty-title">名人堂还空着</strong>
            <p class="empty-text">完成 2030 高考志愿填报后，你的专属毕业档案会收藏在这里。</p>
            <button type="button" class="btn-scene btn-primary" @click="showHall = false; openStart()">
              去开启第一段十二年 →
            </button>
          </div>
        </div>
        <div v-else class="hall-list">
          <div v-for="h in store.hallOfFame" :key="h.id" class="hall-item">
            <div class="hall-rank">🎓</div>
            <div class="hall-info">
              <strong>{{ h.playerName }}（{{ h.birthYear }}生）</strong>
              <span class="small muted">{{ h.finalScore }} 分 · {{ h.universityName }}</span>
            </div>
            <span class="badge badge-accent">{{ h.careerTitle }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ================= 舞台 ================= */
.title-stage {
  position: relative;
  min-height: 100vh;
  width: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 8vh 20px 6vh;
}

.title-bg {
  filter: saturate(1.06) brightness(0.94);
}

.title-veil {
  position: fixed;
  inset: 0;
  z-index: 1;
  background:
    radial-gradient(120% 85% at 50% 34%, rgba(38, 26, 14, 0.06) 0%, rgba(30, 20, 12, 0.42) 100%),
    linear-gradient(180deg, rgba(34, 24, 14, 0.42) 0%, rgba(34, 24, 14, 0) 30%, rgba(28, 20, 12, 0) 62%, rgba(24, 16, 10, 0.5) 100%);
}

/* 左上角暖阳光斑 */
.title-sun {
  position: fixed;
  z-index: 1;
  top: -18%;
  left: -8%;
  width: 62vw;
  height: 62vw;
  pointer-events: none;
  background: radial-gradient(circle, rgba(255, 236, 190, 0.5) 0%, rgba(255, 226, 160, 0.16) 38%, rgba(255, 226, 160, 0) 68%);
  animation: sunGlow 9s ease-in-out infinite;
}

/* ================= 右上快捷 ================= */
.title-top-right {
  position: fixed;
  top: 16px;
  right: 18px;
  z-index: 10;
  display: flex;
  gap: 8px;
}

.honor-num {
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(255, 226, 158, 0.9);
  color: #5a3f1c;
  font-size: 11px;
  font-weight: 800;
}

/* ================= 主视觉 ================= */
.title-main {
  position: relative;
  z-index: 3;
  flex: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  animation: fadeUp 0.6s ease-out both;
}

.logo-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  text-align: center;
}

.logo-ribbon {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.28em;
  color: rgba(255, 250, 238, 0.92);
  text-shadow: 0 2px 8px rgba(30, 20, 10, 0.7);
  padding: 3px 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.34);
  border-bottom: 1px solid rgba(255, 255, 255, 0.34);
}

.logo-cn {
  margin: 2px 0 0;
  font-size: clamp(58px, 8.4vw, 96px);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: 0.1em;
  text-indent: 0.1em;
}

.logo-en-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 2px;
}

.logo-en-row .scene-logo-sub {
  font-size: 12.5px;
}

.logo-rule {
  width: clamp(38px, 7vw, 76px);
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.8), transparent);
}

.logo-year {
  margin-top: 2px;
  font-family: var(--font-display);
  font-size: clamp(24px, 3.2vw, 34px);
  font-weight: 700;
  letter-spacing: 0.32em;
  text-indent: 0.32em;
  color: rgba(255, 246, 226, 0.94);
  text-shadow: 0 3px 12px rgba(30, 20, 10, 0.75);
}

/* 竖排菜单：白字 + 深影，悬停泛起描边 */
.title-menu {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  margin-bottom: 2vh;
  padding: 14px 0;
  isolation: isolate;
}

/* 菜单底部柔光暗场，保证白字在明亮背景上可读 */
.title-menu::before {
  content: '';
  position: absolute;
  inset: -26px -90px -30px;
  z-index: -1;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(22, 14, 6, 0.62) 0%, rgba(22, 14, 6, 0.34) 50%, rgba(22, 14, 6, 0) 80%);
  filter: blur(2px);
  pointer-events: none;
}

.menu-item {
  position: relative;
  border: none;
  background: transparent;
  padding: 6px 34px;
  font-family: var(--font-display);
  font-size: 21px;
  font-weight: 700;
  letter-spacing: 0.26em;
  text-indent: 0.26em;
  color: #fffaf0;
  text-shadow:
    0 1px 1px rgba(28, 18, 8, 0.85),
    0 3px 8px rgba(24, 15, 6, 0.6),
    0 10px 26px rgba(20, 12, 4, 0.55);
  transition: transform 0.16s ease, color 0.16s ease;
}

.menu-item .menu-tick {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%) scale(0.7);
  opacity: 0;
  color: #ffe1a3;
  font-size: 10px;
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.menu-item:hover:not(:disabled),
.menu-item:focus-visible:not(:disabled) {
  transform: translateY(-1px);
  color: #fff3d2;
  outline: none;
}

.menu-item:hover:not(:disabled) .menu-tick,
.menu-item:focus-visible:not(:disabled) .menu-tick {
  opacity: 1;
  transform: translateY(-50%) scale(1);
}

.menu-item:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

/* ================= 左下角 ================= */
.title-bottom-left {
  position: fixed;
  left: 20px;
  bottom: 16px;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 10px;
}

.chicken-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(255, 251, 240, 0.9);
  border: 1.5px solid var(--wood);
  color: #6a4a25;
  font-size: 12px;
  font-weight: 700;
  box-shadow: 0 3px 10px rgba(40, 26, 14, 0.28);
}

.title-version {
  font-size: 11px;
  color: rgba(255, 250, 238, 0.7);
  letter-spacing: 0.1em;
  text-shadow: 0 2px 6px rgba(20, 12, 6, 0.6);
}

/* ================= 入学卡 ================= */
.create-panel {
  max-width: 620px;
  padding: 26px 26px 18px;
  overflow: visible;
}

.create-close {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 4;
}

.step-dots {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  padding: 0 34px 0 4px;
}

.step-dot {
  font-size: 11.5px;
  font-weight: 800;
  color: var(--ink-faint);
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.step-dot.on {
  color: #7a5225;
}

.step-line {
  flex: 1;
  height: 0;
  border-top: 1.5px dashed var(--border-warm);
}

.step-body {
  animation: fadeUp 0.24s ease-out both;
}

/* 两张拍立得 */
.gender-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  padding: 4px 6px 0;
}

.polaroid {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 10px 10px;
  border-radius: 12px;
  border: 1.5px solid rgba(185, 139, 87, 0.5);
  background: linear-gradient(180deg, #fffdf6, #f7ecd6);
  box-shadow: 0 3px 0 rgba(120, 86, 50, 0.14), 0 12px 22px rgba(50, 34, 18, 0.14);
  transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
}

.polaroid.boy {
  transform: rotate(-1.2deg);
}

.polaroid.girl {
  transform: rotate(1.2deg);
}

.polaroid:hover {
  transform: translateY(-3px) rotate(0deg);
}

.polaroid.picked {
  border-color: var(--tan-deep);
  box-shadow: 0 0 0 2px rgba(240, 207, 149, 0.9), 0 4px 0 rgba(120, 86, 50, 0.18), 0 16px 28px rgba(50, 34, 18, 0.2);
}

/* 拍立得顶部的胶带 */
.polaroid-tape {
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%) rotate(-2deg);
  width: 74px;
  height: 16px;
  background: linear-gradient(180deg, rgba(250, 235, 198, 0.95), rgba(226, 195, 138, 0.95));
  border-left: 1px solid rgba(255, 250, 235, 0.8);
  border-right: 1px solid rgba(255, 250, 235, 0.8);
  box-shadow: 0 2px 6px rgba(90, 60, 30, 0.18);
}

.polaroid-frame {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 8px;
  background: #fff;
  border: 1px solid rgba(185, 139, 87, 0.28);
}

.polaroid.boy .polaroid-frame {
  background: linear-gradient(170deg, #eaf3fb 0%, #d7e7f7 100%);
}

.polaroid.girl .polaroid-frame {
  background: linear-gradient(170deg, #fdeef1 0%, #f8dbe3 100%);
}

.polaroid-symbol {
  position: absolute;
  right: 12px;
  top: 22px;
  font-size: 26px;
  font-weight: 800;
  opacity: 0.62;
  line-height: 1;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.9);
  pointer-events: none;
}

.polaroid-symbol.male {
  color: #4e7fb0;
}

.polaroid-symbol.female {
  color: #d9879e;
}

.polaroid-name {
  font-family: var(--font-display);
  font-size: 14.5px;
  letter-spacing: 0.08em;
  color: #5a3f22;
}

.gender-note {
  margin: 12px 0 14px;
  text-align: center;
  font-size: 11.5px;
  color: var(--ink-soft);
}

/* 表单 */
.create-fields {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.field-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.field-cap {
  flex: 0 0 42px;
  font-size: 11.5px;
  font-weight: 800;
  color: var(--ink-soft);
  letter-spacing: 0.08em;
}

.field-row input {
  flex: 1;
  padding: 8px 11px;
  border-radius: 9px;
  border: 1.5px solid var(--border-warm);
  background: #fffdf7;
  font-size: 13.5px;
  color: var(--ink);
  box-shadow: inset 0 1px 2px rgba(120, 86, 50, 0.1);
}

.field-row input:focus {
  outline: none;
  border-color: var(--tan-deep);
  box-shadow: 0 0 0 3px rgba(240, 207, 149, 0.45);
}

.seg-row {
  display: flex;
  flex: 1;
  gap: 6px;
}

.seg-row .btn {
  flex: 1;
  padding: 6px 8px;
  font-size: 12px;
}

.field-block {
  margin-bottom: 13px;
}

.field-hint {
  margin: 6px 0 0;
  font-size: 11.5px;
  color: var(--ink-soft);
  line-height: 1.5;
}

.perk-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 6px;
}

.perk-card {
  text-align: left;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1.5px solid rgba(185, 139, 87, 0.45);
  background: linear-gradient(180deg, #fffdf6, #f8eed8);
  transition: border-color 0.14s ease, background 0.14s ease;
}

.perk-card.active {
  border-color: var(--tan-deep);
  background: linear-gradient(180deg, #fffaf0, #f9e6c3);
  box-shadow: inset 0 0 0 1px rgba(213, 164, 92, 0.35);
}

.perk-title {
  font-weight: 800;
  font-size: 13px;
  color: #52381c;
}

.perk-desc {
  font-size: 11.5px;
  color: var(--ink-soft);
  margin-top: 1px;
}

.talent-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px;
  border-radius: 9px;
  border: 1.5px dashed var(--border-warm);
  background: rgba(255, 253, 246, 0.6);
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-soft);
}

.talent-toggle:hover {
  border-color: var(--tan-deep);
  color: #6a4a25;
}

.talent-caret {
  font-size: 10px;
  margin-left: 2px;
}

.talent-left {
  font-style: normal;
  font-size: 10.5px;
  font-weight: 800;
  padding: 1px 7px;
  border-radius: 999px;
  background: #e7f1e6;
  border: 1px solid rgba(78, 140, 99, 0.45);
  color: #2f6b40;
}

.talent-panel {
  margin-top: 8px;
  padding: 10px;
  border-radius: 11px;
  background: rgba(255, 253, 246, 0.72);
  border: 1.5px solid var(--border-warm);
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
  max-height: 148px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-right: 2px;
}

.t-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
}

.t-name {
  flex: 1;
  min-width: 0;
}

.t-ctrl {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.t-ctrl strong {
  min-width: 14px;
  text-align: center;
}

.t-btn {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  border: 1px solid var(--wood);
  background: #fffdf7;
  font-weight: 800;
  color: var(--ink);
  line-height: 1;
}

.t-btn:hover {
  background: var(--paper-soft);
}

.start-summary {
  margin: 10px 0 0;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(227, 237, 248, 0.7);
  border: 1px dashed rgba(78, 127, 176, 0.45);
  font-size: 11.5px;
  color: var(--accent-text);
  font-weight: 700;
  text-align: center;
}

.create-footer {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1.5px dashed var(--border-warm);
}

.footer-spacer {
  flex: 1;
}

.btn-lg {
  padding: 9px 22px;
  font-size: 14.5px;
  letter-spacing: 0.06em;
}

/* ================= 档案 / 名人堂 ================= */
.archive-panel,
.hall-panel {
  max-width: 780px;
}

.archive-intro {
  margin: 6px 0 14px;
  font-size: 12.5px;
  color: var(--ink-soft);
  line-height: 1.7;
}

.archive-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 10px;
}

.archive-card {
  position: relative;
  padding: 11px 12px;
  border-radius: 10px;
  border: 1.5px solid rgba(185, 139, 87, 0.45);
  background: linear-gradient(180deg, #fffdf6, #f7edd8);
  box-shadow: 0 2px 0 rgba(139, 94, 52, 0.12);
}

.archive-pin {
  position: absolute;
  top: -5px;
  left: 14px;
  width: 26px;
  height: 9px;
  border-radius: 2px;
  background: linear-gradient(180deg, #f7e4bb, var(--tape));
  box-shadow: 0 1px 2px rgba(90, 60, 30, 0.2);
  transform: rotate(-2deg);
}

.archive-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.archive-buy {
  padding: 3px 10px;
  font-size: 11.5px;
  color: #6b4113;
  background: linear-gradient(180deg, #fff7e4, #f3dfb4);
  border-color: rgba(185, 139, 87, 0.65);
}

.archive-buy:not(:disabled):hover {
  border-color: var(--tan-deep);
  color: #4a3016;
}

.archive-desc {
  margin-top: 5px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ink-faint);
}

.empty-hall {
  text-align: center;
  padding: 14px 10px 8px;
  color: var(--ink-soft);
}

.empty-frame {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  padding: 26px 20px 22px;
  border: 1.5px dashed rgba(185, 139, 87, 0.55);
  border-radius: 12px;
  background: rgba(255, 253, 246, 0.55);
}

.empty-emoji {
  font-size: 34px;
  line-height: 1;
  filter: drop-shadow(0 3px 5px rgba(90, 60, 30, 0.18));
}

.empty-title {
  font-family: var(--font-display);
  font-size: 19px;
  color: #52381c;
}

.empty-text {
  margin: 0 0 4px;
  max-width: 380px;
  font-size: 12.5px;
  line-height: 1.8;
  color: var(--ink-faint);
}

.hall-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.hall-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 10px;
  background: linear-gradient(180deg, #fffdf6, #f7edd8);
  border: 1.5px solid rgba(185, 139, 87, 0.4);
}

.hall-rank {
  font-size: 19px;
}

.hall-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  line-height: 1.35;
}

@media (max-width: 640px) {
  .gender-row {
    gap: 10px;
  }
  .polaroid-frame :deep(img) {
    width: 92px;
    height: 92px;
  }
  .field-row {
    flex-wrap: wrap;
  }
  .field-cap {
    flex-basis: 100%;
  }
}
</style>
