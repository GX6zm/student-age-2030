<script setup lang="ts">
import { computed } from 'vue'
import { GRADUATION_BG } from '../assets/art'
import { KEEPSAKE_MAP } from '../data/booksAndKeepsakes'
import { CLASSMATE_MAP } from '../data/characters'
import { getEffectiveGaokaoScore } from '../engine/endingEngine'
import { useGameStore } from '../store/useGameStore'
import type { RelationMode } from '../types/game'
import CharacterAvatar from './CharacterAvatar.vue'
import GameIcon from './GameIcon.vue'
import RankTrendChart from './RankTrendChart.vue'

function modeLabel(mode?: RelationMode): string {
  if (mode === 'romance') return '恋人相守'
  if (mode === 'bestie') return '一生挚友'
  return '青春同窗'
}

const volIndex = ['①', '②', '③', '④', '⑤', '⑥']

const store = useGameStore()

const effectiveScore = computed(() => getEffectiveGaokaoScore(store.state))
const volunteerOptions = computed(() => store.getVolunteerChoices())
</script>

<template>
  <div class="modal-backdrop ending-backdrop">
    <div class="modal-panel wide ending-panel">
      <span class="tape-label modal-tape">
        {{ store.state.endingResult ? '毕业纪念册' : '志愿填报' }}
      </span>

      <!-- 阶段一：填报志愿 -->
      <template v-if="!store.state.endingResult">
        <div
          class="grad-strip"
          :style="{
            backgroundImage: `linear-gradient(100deg, rgba(38, 26, 14, 0.82) 0%, rgba(38, 26, 14, 0.45) 58%, rgba(224, 165, 63, 0.28) 100%), url(${GRADUATION_BG})`
          }"
        >
          <span class="grad-kicker">2018 — 2030 · 十二年青春</span>
          <h2 class="grad-title">{{ store.state.birthYear + 18 }} 届 · 高考志愿填报</h2>
          <span class="grad-sub">这一纸志愿，是十二年的落款</span>
        </div>

        <div class="score-hero">
          <div class="score-stamp">
            <span class="stamp-num">{{ effectiveScore }}</span>
            <span class="stamp-unit">/ 750 分</span>
          </div>
          <div class="score-note">
            <span class="label-cap">高考投档总分</span>
            <p class="score-desc">
              含竞赛 / 强基综合折算。以下结合你的 3+1+2 选科限制，筛选出最匹配的院校专业组志愿。
            </p>
          </div>
        </div>

        <div class="vol-head-row">
          <span class="label-cap">可填报志愿 · {{ volunteerOptions.length }} 项</span>
          <span class="vol-tip">点击其中一项即可定稿</span>
        </div>

        <div class="vol-grid">
          <button
            v-for="(opt, idx) in volunteerOptions"
            :key="opt.id"
            type="button"
            class="vol-card"
            @click="store.finalizeVolunteerEnding(opt)"
          >
            <span class="vol-index">{{ volIndex[idx] ?? idx + 1 }}</span>
            <div class="vol-head">
              <strong class="vol-uni">{{ opt.universityName }}</strong>
              <span
                :class="[
                  'badge',
                  opt.admissionTag === '冲刺'
                    ? 'badge-warn'
                    : opt.admissionTag === '稳妥'
                      ? 'badge-accent'
                      : 'badge-buff'
                ]"
              >
                {{ opt.admissionTag }} · 门槛 {{ opt.minScore }} 分
              </span>
            </div>
            <div class="vol-major">{{ opt.majorName }}</div>
            <div class="vol-desc">{{ opt.requirementsDesc }}</div>
            <span class="vol-arrow">填报 →</span>
          </button>
        </div>
      </template>

      <!-- 阶段二：最终结局纪念册 -->
      <div v-else class="ending-book">
        <section class="offer-letter">
          <div class="offer-frame">
            <span class="offer-kicker">录 取 通 知</span>
            <h3 class="offer-title">
              {{ store.state.endingResult.universityName }}<i>·</i>{{ store.state.endingResult.majorName }}
            </h3>
            <div class="offer-tags">
              <span class="career-pill">
                职业归宿：{{ store.state.endingResult.careerTitle }}
                <b>{{ '★'.repeat(store.state.endingResult.careerStars ?? 1) }}</b>
              </span>
              <span
                v-if="store.state.endingResult.honorRankTitle"
                class="badge badge-warn"
              >
                周目评级：{{ store.state.endingResult.honorRankTitle }}（{{
                  store.state.endingResult.runTotalScore
                }}
                分 · +{{ store.state.endingResult.honorEarned }} 荣誉点）
              </span>
            </div>
            <p class="offer-summary">{{ store.state.endingResult.careerSummary }}</p>
          </div>
        </section>

        <section class="epilogue-card">
          <CharacterAvatar
            v-if="
              store.state.endingResult.bestClassmateId &&
              CLASSMATE_MAP[store.state.endingResult.bestClassmateId]
            "
            :character-id="store.state.endingResult.bestClassmateId"
            :appearance="CLASSMATE_MAP[store.state.endingResult.bestClassmateId].appearance"
            stage="high"
            mood="happy"
            :size="58"
          />
          <div class="epilogue-body">
            <div class="epilogue-head-row">
              <strong class="epilogue-name">
                <GameIcon name="users" :size="14" />
                核心同伴回响
                <template v-if="store.state.endingResult.bestClassmateName">
                  · {{ store.state.endingResult.bestClassmateName }}
                </template>
              </strong>
              <span
                v-if="store.state.endingResult.bestClassmateName"
                :class="[
                  'badge',
                  store.state.endingResult.bestRelationMode === 'romance'
                    ? 'badge-romance'
                    : 'badge-accent'
                ]"
              >
                {{ modeLabel(store.state.endingResult.bestRelationMode) }}
              </span>
            </div>
            <p class="epilogue-text">{{ store.state.endingResult.classmateEpilogue }}</p>
          </div>
        </section>

        <section v-if="store.state.endingResult.classmateUpdates?.length" class="mates-wrap">
          <span class="label-cap">2030 · 同学们各自奔赴的远方</span>
          <div class="mates-grid">
            <article
              v-for="mu in store.state.endingResult.classmateUpdates.filter((m) => !m.isPlaceholder)"
              :key="mu.id"
              class="mate-card"
            >
              <div class="mate-top">
                <CharacterAvatar
                  v-if="CLASSMATE_MAP[mu.id]"
                  :character-id="mu.id"
                  :appearance="CLASSMATE_MAP[mu.id].appearance"
                  stage="high"
                  mood="normal"
                  :size="42"
                />
                <div class="mate-id">
                  <div class="mate-name-row">
                    <strong>{{ mu.name }}</strong>
                    <span class="badge badge-accent">{{ mu.tierLabel }}</span>
                  </div>
                  <div class="mate-meta">
                    剧情 {{ mu.routeStage }}/5 · {{ mu.roleTag }} · 好感
                    {{ Math.round(mu.affinity) }}
                  </div>
                </div>
              </div>
              <p class="mate-summary">{{ mu.summary }}</p>
            </article>
          </div>
        </section>

        <div class="stats-row">
          <div class="stat-stamp">
            <span class="stat-k">高考得分</span>
            <strong class="stat-v">{{ store.state.endingResult.finalScore }}</strong>
          </div>
          <div class="stat-stamp">
            <span class="stat-k">生涯最佳排名</span>
            <strong class="stat-v">第 {{ store.state.endingResult.peakRank }} 名</strong>
          </div>
          <div class="stat-stamp">
            <span class="stat-k">智力 / 情商 / 体魄</span>
            <strong class="stat-v">
              {{ Math.round(store.state.stats.logic) }} /
              {{ Math.round(store.state.stats.eq) }} /
              {{ Math.round(store.state.vitals.health) }}
            </strong>
          </div>
        </div>

        <section class="chart-wrap">
          <span class="label-cap">十二年大考年级排名轨迹</span>
          <RankTrendChart :history="store.state.examHistory" />
        </section>

        <section v-if="store.state.endingResult.achievements.length > 0" class="badges-block">
          <span class="label-cap">解锁成就勋章</span>
          <div class="badge-row">
            <span
              v-for="a in store.state.endingResult.achievements"
              :key="a"
              class="badge badge-buff"
            >
              <GameIcon name="trophy" :size="11" />
              {{ a }}
            </span>
          </div>
        </section>

        <section v-if="(store.state.keepsakes?.length ?? 0) > 0" class="badges-block">
          <span class="label-cap">珍视回忆收藏</span>
          <div class="badge-row">
            <span
              v-for="ksId in store.state.keepsakes"
              :key="ksId"
              class="badge badge-accent"
            >
              <GameIcon :name="KEEPSAKE_MAP[ksId]?.icon ?? 'sparkle'" :size="11" />
              {{ KEEPSAKE_MAP[ksId]?.name ?? ksId }}
            </span>
          </div>
        </section>

        <div class="end-actions">
          <span class="end-hint">这一册会留在时光档案馆里</span>
          <button type="button" class="btn-scene btn-primary" @click="store.screen = 'title'">
            返回主菜单 · 进入时光档案馆 →
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ending-backdrop {
  padding: 3vh 0;
}

.ending-panel {
  position: relative;
  padding: 30px 24px 22px;
  max-height: 94vh;
  overflow-y: auto;
}

/* ==== 志愿填报阶段 ==== */
.grad-strip {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin: 2px 0 14px;
  padding: 18px 22px;
  border-radius: 6px;
  border: 5px solid #fffdf6;
  outline: 1.5px solid rgba(185, 139, 87, 0.55);
  background-size: cover;
  background-position: center 42%;
  box-shadow:
    0 4px 0 rgba(139, 94, 52, 0.2),
    0 16px 30px rgba(40, 28, 16, 0.22);
  color: #fffaf0;
}

.grad-kicker {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.22em;
  color: #f6dfae;
}

.grad-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 27px;
  letter-spacing: 0.06em;
  text-shadow: 0 2px 10px rgba(28, 18, 8, 0.7);
}

.grad-sub {
  font-size: 12px;
  letter-spacing: 0.1em;
  color: rgba(255, 246, 226, 0.82);
}

.score-hero {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  border-radius: var(--radius);
  border: 1.5px dashed rgba(185, 139, 87, 0.6);
  background: linear-gradient(150deg, #fffdf6 0%, #f7ecd5 100%);
  box-shadow: var(--shadow-inset);
}

.score-stamp {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 112px;
  height: 84px;
  border-radius: 10px;
  border: 2px solid rgba(176, 74, 58, 0.55);
  background: rgba(255, 251, 240, 0.9);
  transform: rotate(-1.2deg);
  box-shadow: inset 0 0 0 3px rgba(255, 255, 255, 0.75);
}

.stamp-num {
  font-family: var(--font-display);
  font-size: 34px;
  font-weight: 700;
  line-height: 1;
  color: #a8453c;
  font-variant-numeric: tabular-nums;
}

.stamp-unit {
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #a8453c;
  opacity: 0.72;
  margin-top: 3px;
}

.score-note {
  min-width: 0;
}

.score-desc {
  margin: 3px 0 0;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--ink-soft);
}

.vol-head-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin: 16px 2px 8px;
}

.vol-tip {
  font-size: 11px;
  color: var(--ink-faint);
}

.vol-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 10px;
}

.vol-card {
  position: relative;
  text-align: left;
  padding: 13px 15px 30px;
  border-radius: 11px;
  border: 1.5px solid rgba(185, 139, 87, 0.5);
  background: #fffdf6;
  box-shadow: 0 2px 0 rgba(139, 94, 52, 0.14);
  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease,
    border-color 0.16s ease;
}

.vol-card::before {
  content: '';
  position: absolute;
  inset: 5px;
  border-radius: 7px;
  border: 1px dashed rgba(185, 139, 87, 0.34);
  pointer-events: none;
}

.vol-card:hover {
  transform: translateY(-2px);
  border-color: var(--gold);
  box-shadow:
    0 4px 0 rgba(139, 94, 52, 0.18),
    0 14px 26px rgba(58, 40, 24, 0.16);
}

.vol-index {
  position: absolute;
  left: 9px;
  top: 8px;
  font-family: var(--font-display);
  font-size: 17px;
  color: rgba(185, 139, 87, 0.75);
}

.vol-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-left: 18px;
}

.vol-uni {
  font-size: 14.5px;
  color: var(--ink);
}

.vol-major {
  margin: 6px 0 4px;
  font-size: 13px;
  font-weight: 800;
  color: #7a3f1d;
}

.vol-desc {
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ink-faint);
}

.vol-arrow {
  position: absolute;
  right: 12px;
  bottom: 8px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--accent-text);
  opacity: 0;
  transition: opacity 0.16s ease;
}

.vol-card:hover .vol-arrow {
  opacity: 1;
}

/* ==== 结局纪念册 ==== */
.ending-book {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 4px;
}

.offer-letter {
  padding: 8px;
  border-radius: 5px;
  background: #fdf8ec;
  outline: 1.5px solid rgba(185, 139, 87, 0.5);
  box-shadow: 0 3px 0 rgba(139, 94, 52, 0.16);
}

.offer-frame {
  padding: 16px 20px 15px;
  border: 2px solid rgba(224, 165, 63, 0.72);
  border-radius: 3px;
  box-shadow: inset 0 0 0 4px rgba(255, 253, 246, 0.9), inset 0 0 0 5px rgba(224, 165, 63, 0.3);
  text-align: center;
  background: radial-gradient(ellipse at 50% 0%, #fffdf4 0%, #fbf1dc 100%);
}

.offer-kicker {
  display: inline-block;
  font-family: var(--font-display);
  font-size: 12px;
  letter-spacing: 0.5em;
  text-indent: 0.5em;
  color: #a8453c;
}

.offer-title {
  margin: 6px 0 8px;
  font-family: var(--font-display);
  font-size: 25px;
  letter-spacing: 0.04em;
  color: var(--ink);
}

.offer-title i {
  font-style: normal;
  padding: 0 6px;
  color: var(--wood);
}

.offer-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: center;
}

.career-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 800;
  font-size: 12.5px;
  padding: 4px 12px;
  border-radius: 999px;
  background: linear-gradient(180deg, #f0cf95, #e2b56d);
  border: 1px solid #c99a52;
  color: #6b4113;
  box-shadow: 0 2px 0 rgba(139, 94, 52, 0.24);
}

.career-pill b {
  color: #a8453c;
  letter-spacing: 1px;
}

.offer-summary {
  margin: 10px 0 0;
  font-size: 13px;
  line-height: 1.8;
  color: #4a3624;
  text-align: left;
  text-indent: 2em;
}

.epilogue-card {
  display: flex;
  gap: 13px;
  align-items: flex-start;
  padding: 13px 15px;
  border-radius: var(--radius);
  background: #fffdf6;
  border: 1.5px solid rgba(185, 139, 87, 0.4);
  box-shadow: 0 2px 0 rgba(139, 94, 52, 0.12);
}

.epilogue-body {
  flex: 1;
  min-width: 0;
}

.epilogue-head-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.epilogue-name {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13.5px;
  color: #6b4113;
}

.epilogue-text {
  margin: 6px 0 0;
  font-size: 12.5px;
  line-height: 1.8;
  color: var(--ink-soft);
}

.badge-romance {
  background: #fbe4e9;
  color: #a8394f;
  border-color: rgba(217, 135, 158, 0.6);
}

.mates-wrap {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.mates-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 10px;
}

.mate-card {
  padding: 11px 13px;
  border-radius: 11px;
  background: #fffdf6;
  border: 1.5px solid rgba(185, 139, 87, 0.34);
}

.mate-top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mate-id {
  flex: 1;
  min-width: 0;
}

.mate-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.mate-name-row strong {
  font-size: 13px;
}

.mate-meta {
  margin-top: 2px;
  font-size: 11px;
  color: var(--ink-faint);
}

.mate-summary {
  margin: 7px 0 0;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ink-soft);
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 10px;
}

.stat-stamp {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 9px 12px;
  border-radius: 9px;
  background: #fbf4e4;
  border: 1px solid rgba(185, 139, 87, 0.38);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.stat-k {
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: var(--ink-faint);
}

.stat-v {
  font-family: var(--font-display);
  font-size: 18px;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.chart-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px;
  border-radius: var(--radius);
  border: 1px solid rgba(185, 139, 87, 0.34);
  background: #fdf8ec;
}

.badges-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.badge-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.end-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 4px;
  padding-top: 12px;
  border-top: 1px dashed rgba(185, 139, 87, 0.34);
}

.end-hint {
  font-size: 11px;
  color: var(--ink-faint);
}
</style>
