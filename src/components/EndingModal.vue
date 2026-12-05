<script setup lang="ts">
import { computed } from 'vue'
import { KEEPSAKE_MAP } from '../data/booksAndKeepsakes'
import { CLASSMATE_MAP } from '../data/characters'
import { getEffectiveGaokaoScore } from '../engine/endingEngine'
import { useGameStore } from '../store/useGameStore'
import type { RelationMode } from '../types/game'
import CharacterAvatar from './CharacterAvatar.vue'
import GameIcon from './GameIcon.vue'
import RankTrendChart from './RankTrendChart.vue'

function modeLabel(mode?: RelationMode): string {
  if (mode === 'romance') return '心动同行'
  if (mode === 'bestie') return '一生挚友'
  return '青春同窗'
}

const store = useGameStore()

const effectiveScore = computed(() => getEffectiveGaokaoScore(store.state))
const volunteerOptions = computed(() => store.getVolunteerChoices())
</script>

<template>
  <div class="modal-backdrop">
    <div class="modal-panel wide">
      <div class="modal-header">
        <h2>
          <GameIcon name="trophy" :size="20" />
          {{
            store.state.endingResult
              ? `${store.state.birthYear + 18}届 十二年青春纪念册`
              : `${store.state.birthYear + 18} 高考志愿填报系统`
          }}
        </h2>
      </div>

      <!-- 阶段一：填报志愿 -->
      <div v-if="!store.state.endingResult">
        <div class="score-hero">
          <div>
            <div class="small muted">高考投档总分（含竞赛/强基综合折算）</div>
            <strong class="big-score">{{ effectiveScore }} / 750</strong>
          </div>
          <div class="small muted">
            以下结合你的 3+1+2 选科限制与综合分数，筛选出最匹配的院校专业组志愿：
          </div>
        </div>

        <div class="vol-grid">
          <button
            v-for="opt in volunteerOptions"
            :key="opt.id"
            type="button"
            class="vol-card"
            @click="store.finalizeVolunteerEnding(opt)"
          >
            <div class="vol-head">
              <strong>{{ opt.universityName }}</strong>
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
                {{ opt.admissionTag }} · 门槛 {{ opt.minScore }}分
              </span>
            </div>
            <div style="font-weight: 700; margin: 4px 0">{{ opt.majorName }}</div>
            <div class="small muted">{{ opt.requirementsDesc }}</div>
          </button>
        </div>
      </div>

      <!-- 阶段二：最终结局纪念册 -->
      <div v-else class="ending-book">
        <div class="end-banner">
          <div class="small">录取院校与专业</div>
          <h3>
            {{ store.state.endingResult.universityName }} ·
            {{ store.state.endingResult.majorName }}
          </h3>
          <div class="career-pill">
            未来职业归宿：{{ store.state.endingResult.careerTitle }}
          </div>
        </div>

        <p style="font-size: 14.5px">
          {{ store.state.endingResult.careerSummary }}
        </p>

        <div class="epilogue-card">
          <div class="epilogue-hero">
            <CharacterAvatar
              v-if="
                store.state.endingResult.bestClassmateId &&
                CLASSMATE_MAP[store.state.endingResult.bestClassmateId]
              "
              :character-id="store.state.endingResult.bestClassmateId"
              :appearance="
                CLASSMATE_MAP[store.state.endingResult.bestClassmateId].appearance
              "
              stage="high"
              mood="happy"
              :size="64"
            />
            <div style="flex: 1">
              <div class="epilogue-head-row">
                <strong style="display: inline-flex; align-items: center; gap: 6px">
                  <GameIcon name="users" :size="15" />
                  同学羁绊回响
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
              <p class="small" style="margin: 6px 0 0">
                {{ store.state.endingResult.classmateEpilogue }}
              </p>
            </div>
          </div>
        </div>

        <div
          v-if="store.state.endingResult.classmateUpdates?.length"
          class="mates-future-wrap"
        >
          <strong class="small">2030 同学们各自奔赴的远方：</strong>
          <div class="mates-future-grid">
            <div
              v-for="mu in store.state.endingResult.classmateUpdates"
              :key="mu.id"
              class="mate-future-card"
            >
              <div class="mate-future-top">
                <CharacterAvatar
                  v-if="CLASSMATE_MAP[mu.id]"
                  :character-id="mu.id"
                  :appearance="CLASSMATE_MAP[mu.id].appearance"
                  stage="high"
                  mood="normal"
                  :size="44"
                />
                <div style="flex: 1; min-width: 0">
                  <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap">
                    <strong style="font-size: 13.5px">{{ mu.name }}</strong>
                    <span
                      :class="[
                        'badge',
                        mu.relationMode === 'romance'
                          ? 'badge-romance'
                          : 'badge-accent'
                      ]"
                    >
                      {{ modeLabel(mu.relationMode) }}
                    </span>
                    <span class="small muted">剧情 {{ mu.routeStage }}/5</span>
                  </div>
                  <div class="small muted">{{ mu.roleTag }} · 好感 {{ mu.affinity }}</div>
                </div>
              </div>
              <p class="small" style="margin: 7px 0 0; line-height: 1.5">
                {{ mu.summary }}
              </p>
            </div>
          </div>
        </div>

        <div class="stats-row">
          <div class="stat-pill">
            高考得分：<strong>{{ store.state.endingResult.finalScore }}</strong>
          </div>
          <div class="stat-pill">
            生涯最佳年级排名：<strong>第 {{ store.state.endingResult.peakRank }} 名</strong>
          </div>
          <div class="stat-pill">
            AI 找茬胜场：<strong>{{ store.state.aiMinigamesWon }}</strong>
          </div>
        </div>

        <div class="chart-wrap">
          <strong class="small">十二年大考年级排名轨迹</strong>
          <RankTrendChart :history="store.state.examHistory" />
        </div>

        <div v-if="store.state.endingResult.achievements.length > 0" style="margin-top: 12px">
          <strong class="small">解锁成就勋章：</strong>
          <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px">
            <span
              v-for="a in store.state.endingResult.achievements"
              :key="a"
              class="badge badge-buff"
            >
              <GameIcon name="trophy" :size="11" />
              {{ a }}
            </span>
          </div>
        </div>

        <div v-if="(store.state.keepsakes?.length ?? 0) > 0" style="margin-top: 10px">
          <strong class="small">珍视回忆收藏：</strong>
          <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px">
            <span
              v-for="ksId in store.state.keepsakes"
              :key="ksId"
              class="badge badge-accent"
            >
              <GameIcon :name="KEEPSAKE_MAP[ksId]?.icon ?? 'sparkle'" :size="11" />
              {{ KEEPSAKE_MAP[ksId]?.name ?? ksId }}
            </span>
          </div>
        </div>

        <div class="end-actions">
          <button type="button" class="btn btn-primary" @click="store.screen = 'title'">
            返回主菜单 / 开启新周目
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.score-hero {
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--accent-soft);
  margin-bottom: 14px;
}
.big-score {
  font-size: 28px;
  color: var(--accent-text);
}
.vol-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 10px;
}
.vol-card {
  text-align: left;
  padding: 13px 14px;
  border-radius: 14px;
  border: 1.5px solid var(--border-warm);
  background: var(--paper-soft);
  transition: all 0.14s ease;
}
.vol-card:hover {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.vol-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.end-banner {
  padding: 16px;
  border-radius: 16px;
  background: linear-gradient(135deg, #eef0fc 0%, #fff3e6 100%);
  border: 1px solid var(--border-warm);
}
.end-banner h3 {
  margin: 4px 0 8px;
}
.career-pill {
  display: inline-block;
  font-weight: 700;
  font-size: 13px;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
}
.epilogue-card {
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
}
.epilogue-hero {
  display: flex;
  gap: 12px;
  align-items: center;
}
.epilogue-head-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.badge-romance {
  background: #ffe4e6;
  color: #be123c;
}
.mates-future-wrap {
  margin-top: 12px;
}
.mates-future-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 10px;
  margin-top: 7px;
}
.mate-future-card {
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
}
.mate-future-top {
  display: flex;
  align-items: center;
  gap: 10px;
}
.stats-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 12px 0;
}
.stat-pill {
  padding: 8px 12px;
  border-radius: 12px;
  background: var(--paper-soft);
  border: 1px solid var(--border-warm);
  font-size: 13px;
}
.chart-wrap {
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--border-warm);
  background: var(--paper-soft);
}
.end-actions {
  margin-top: 18px;
  text-align: right;
}
</style>
