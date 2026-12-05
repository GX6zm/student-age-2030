<script setup lang="ts">
import { computed, ref } from 'vue'
import { TITLE_BG } from '../assets/art'
import { listSlots } from '../engine/saveManager'
import { useGameStore } from '../store/useGameStore'
import type { FamilyPerkId, Gender, StageId } from '../types/game'
import CharacterAvatar from './CharacterAvatar.vue'
import GameIcon from './GameIcon.vue'

const store = useGameStore()

const playerName = ref('周明轩')
const gender = ref<Gender>('boy')
const previewStage = ref<StageId>('middle')
const birthYear = ref<2011 | 2012>(2012)
const familyPerk = ref<FamilyPerkId>('scholar')
const showHall = ref(false)

const slots = computed(() => listSlots())
const hasAutoSave = computed(() =>
  slots.value.some((s) => s.slotId === 'auto' && s.meta)
)

const perkOptions: Array<{ id: FamilyPerkId; title: string; desc: string }> = [
  {
    id: 'scholar',
    title: '书香自律家庭',
    desc: '重点片区起步，自律 +8、思维 +6、语数基础 +4'
  },
  {
    id: 'warm',
    title: '松弛有爱家庭',
    desc: '高初始心情与抗压，零花钱 +¥50，情商 +8、抗压 +6'
  },
  {
    id: 'tech',
    title: '数字创客家庭',
    desc: '配备平板与编程启蒙，信息素养 +12、零花钱 +¥40'
  }
]

function onStart(): void {
  store.startNewGame({
    playerName: playerName.value,
    gender: gender.value,
    birthYear: birthYear.value,
    familyPerk: familyPerk.value
  })
}
</script>

<template>
  <div class="title-stage" :data-perf="store.perfMode">
    <img :src="TITLE_BG" alt="" class="stage-bg" />
    <div class="title-veil" />

    <button
      type="button"
      class="perf-floating-pill glass-card"
      @click="store.togglePerfMode"
    >
      <GameIcon name="bolt" :size="13" />
      <span>{{ store.perfMode === 'smooth' ? '流畅版' : '标准动效' }}</span>
    </button>

    <div class="title-container">
      <!-- 左侧校园主题视觉与主角预览 -->
      <div class="title-brand-side">
        <div class="hero-tag">
          <GameIcon name="sparkle" :size="14" />
          2018 → 2030 · 小初高十二年成长物语
        </div>
        <h1>学生时代 2030</h1>
        <p class="hero-sub">
          从戴上电话手表、居家网课、中考分流，到新高考
          <strong>3+1+2 选科赋分</strong>、AI 辅助学习双刃剑与 2030 志愿填报。
          重温属于 2011–2012 一代人的温柔青春与成长答卷。
        </p>

        <div class="preview-card glass-card">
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
            <div class="preview-name">{{ playerName.trim() || '周明轩' }}</div>
            <div class="small muted">
              {{ birthYear }} 年生 · {{ birthYear + 18 }} 届高考生 ·
              {{ gender === 'boy' ? '男生视角' : '女生视角' }}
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
              “希望十二年后合上笔盖的时候，也有一份刚刚好的骄傲。”
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧温润创建角色卡片 -->
      <div class="title-form-card glass-card">
        <h2 class="form-title">新生入学登记表</h2>

        <div class="field">
          <label>主角姓名</label>
          <input
            v-model="playerName"
            maxlength="10"
            placeholder="输入你的名字"
          />
        </div>

        <div class="two-col">
          <div class="field">
            <label>角色形象</label>
            <div class="seg-row">
              <button
                type="button"
                :class="['btn', gender === 'boy' ? 'btn-primary' : '']"
                @click="gender = 'boy'"
              >
                男生线
              </button>
              <button
                type="button"
                :class="['btn', gender === 'girl' ? 'btn-primary' : '']"
                @click="gender = 'girl'"
              >
                女生线
              </button>
            </div>
          </div>

          <div class="field">
            <label>出生届别</label>
            <div class="seg-row">
              <button
                type="button"
                :class="['btn', birthYear === 2012 ? 'btn-primary' : '']"
                @click="birthYear = 2012"
              >
                2012生 · 2030届
              </button>
              <button
                type="button"
                :class="['btn', birthYear === 2011 ? 'btn-primary' : '']"
                @click="birthYear = 2011"
              >
                2011生 · 2029届
              </button>
            </div>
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
            {{
              showHall
                ? '收起毕业名人堂'
                : `毕业纪念名人堂 (${store.hallOfFame.length})`
            }}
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
.perf-floating-pill {
  position: fixed;
  top: 16px;
  right: 20px;
  z-index: 10;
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
  background: rgba(255, 255, 255, 0.8);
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
    rgba(255, 251, 244, 0.72) 0%,
    rgba(255, 249, 240, 0.56) 55%,
    rgba(255, 247, 235, 0.68) 100%
  );
}
.title-container {
  position: relative;
  z-index: 2;
  max-width: 1080px;
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 480px;
  gap: 32px;
  align-items: center;
}
@media (max-width: 920px) {
  .title-container {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}
.hero-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #b8531b;
  background: rgba(255, 245, 235, 0.92);
  border: 1px solid rgba(223, 117, 55, 0.25);
  padding: 5px 13px;
  border-radius: 999px;
}
h1 {
  margin: 14px 0 10px;
  font-size: 42px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #2c2621;
}
.hero-sub {
  margin: 0 0 22px;
  font-size: 15px;
  color: #4f463e;
  max-width: 480px;
}
.preview-card {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 16px 18px;
  max-width: 480px;
}
.preview-name {
  font-size: 18px;
  font-weight: 800;
  margin-bottom: 2px;
}
.preview-quote {
  margin-top: 8px;
  font-size: 12.5px;
  color: #7c5c3e;
  font-style: italic;
}
.title-form-card {
  padding: 24px 26px;
  background: rgba(255, 253, 248, 0.92);
}
.form-title {
  margin: 0 0 16px;
  font-size: 18px;
  font-weight: 800;
}
.field {
  margin-bottom: 14px;
}
.field label {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-soft);
  margin-bottom: 6px;
}
.field input {
  width: 100%;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--border-warm);
  background: #ffffff;
  font-size: 14px;
  color: var(--ink);
}
.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
@media (max-width: 520px) {
  .two-col {
    grid-template-columns: 1fr;
  }
}
.seg-row {
  display: flex;
  gap: 6px;
}
.seg-row .btn {
  flex: 1;
  padding: 8px 6px;
  font-size: 12px;
  white-space: nowrap;
}
.perk-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.perk-card {
  text-align: left;
  padding: 10px 13px;
  border-radius: 13px;
  border: 1.5px solid var(--border-warm);
  background: rgba(255, 255, 255, 0.72);
  transition: all 0.16s ease;
}
.perk-card.active {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.perk-title {
  font-weight: 700;
  font-size: 13.5px;
}
.cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}
.btn-lg {
  padding: 11px 18px;
  font-size: 14.5px;
}
.form-footer {
  margin-top: 12px;
  text-align: center;
}
.link-btn {
  border: none;
  background: transparent;
  color: var(--ink-soft);
  font-size: 12.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.link-btn:hover {
  color: var(--accent-text);
}
.hall-box {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--border-warm);
  display: flex;
  flex-direction: column;
  gap: 7px;
  max-height: 160px;
  overflow-y: auto;
}
.hall-item {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  padding: 7px 10px;
  border-radius: 10px;
  background: var(--paper-soft);
}
</style>
