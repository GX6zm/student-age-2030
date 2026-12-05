<script setup lang="ts">
import { ref } from 'vue'
import {
  CHARACTER_ROUTE_EVENTS,
  CLASSMATE_ROUTE_SUMMARIES
} from '../data/characterRoutes'
import { CLASSMATES } from '../data/characters'
import { SUBJECT_META } from '../data/phases'
import { getRomanceTier } from '../data/romance'
import { useGameStore } from '../store/useGameStore'
import type { EventDef, RelationMode, StageId } from '../types/game'
import CharacterAvatar from './CharacterAvatar.vue'
import GameIcon from './GameIcon.vue'

const store = useGameStore()
const previewStage = ref<StageId>(store.currentStage)

function affinityStageLabel(aff: number): string {
  if (aff >= 85) return '灵魂挚友 / 深厚羁绊'
  if (aff >= 60) return '铁杆搭子'
  if (aff >= 35) return '熟络伙伴'
  return '普通同学'
}

function relationBadgeLabel(mode?: RelationMode): string {
  if (mode === 'romance') return '心动同行'
  if (mode === 'bestie') return '一生挚友'
  return ''
}

function getNextLockedHint(classmateId: string, currentRouteStage: number): string {
  const nextChapter = currentRouteStage + 1
  const nextEv: EventDef | undefined = CHARACTER_ROUTE_EVENTS.find(
    (e) => e.routeCharacterId === classmateId && e.routeChapter === nextChapter
  )
  return nextEv?.unlockHint ?? ''
}

function getPerkAmplifyNote(
  classmateId: string,
  mode?: RelationMode
): string | null {
  if (mode !== 'bestie' && mode !== 'romance') return null
  const prefix = mode === 'romance' ? '心动羁绊加强' : '挚友羁绊加强'
  if (classmateId === 'lin_zhixia') {
    return `${prefix}：回合自然降压进一步提升${mode === 'romance' ? '，每回合额外 +2 心情' : ''}`
  }
  if (classmateId === 'lu_chenzhou') {
    return `${prefix}：数理化学习效率提升至 +${mode === 'romance' ? '13%' : '10%'}`
  }
  if (classmateId === 'chen_ran') {
    return `${prefix}：放松减压与心情收益提升至 +${mode === 'romance' ? '45%' : '35%'}`
  }
  if (classmateId === 'su_wanqing') {
    return `${prefix}：全科考场稳定性加成提升至 +${mode === 'romance' ? '3.5%' : '2.5%'}`
  }
  return null
}
</script>

<template>
  <div class="modal-backdrop" @click.self="store.activeDrawer = null">
    <div class="modal-panel wide">
      <div class="modal-header">
        <h2>
          <GameIcon name="users" :size="19" />
          同学录与同伴档案
        </h2>
        <div style="display: flex; align-items: center; gap: 8px">
          <div class="stage-switch">
            <button
              v-for="st in ([
                { id: 'elementary', label: '小学' },
                { id: 'middle', label: '初中' },
                { id: 'high', label: '高中' }
              ] as const)"
              :key="st.id"
              type="button"
              :class="['btn', previewStage === st.id ? 'btn-primary' : '']"
              style="padding: 4px 10px; font-size: 12px"
              @click="previewStage = st.id"
            >
              {{ st.label }}
            </button>
          </div>
          <button type="button" class="btn" @click="store.activeDrawer = null">
            关闭
          </button>
        </div>
      </div>

      <div class="mates-grid">
        <div v-for="cm in CLASSMATES" :key="cm.id" class="mate-card">
          <div class="mate-head">
            <CharacterAvatar
              :character-id="cm.id"
              :appearance="cm.appearance"
              :stage="previewStage"
              :size="76"
            />
            <div style="flex: 1">
              <div class="mate-title">
                <strong>{{ cm.name }}</strong>
                <span class="badge badge-accent">{{ cm.roleTag }}</span>
                <span
                  v-if="relationBadgeLabel(store.state.classmates[cm.id]?.relationMode)"
                  :class="[
                    'badge',
                    store.state.classmates[cm.id]?.relationMode === 'romance'
                      ? 'badge-romance'
                      : 'badge-bestie'
                  ]"
                >
                  {{ relationBadgeLabel(store.state.classmates[cm.id]?.relationMode) }}
                </span>
              </div>
              <div class="small muted">
                擅长：{{ cm.specialtySubjects.map((s) => SUBJECT_META[s].name).join('、') }}
              </div>
              <div v-if="store.state.classmates[cm.id]?.met" class="aff-row">
                <span class="small">
                  好感度 <strong>{{ store.state.classmates[cm.id].affinity }}</strong> ·
                  {{ affinityStageLabel(store.state.classmates[cm.id].affinity) }}
                </span>
                <span
                  v-if="store.state.classmates[cm.id].relationMode === 'romance'"
                  class="small"
                  style="margin-left: 8px"
                >
                  亲密度 <strong>{{ store.state.classmates[cm.id].intimacy ?? 0 }}</strong> ·
                  {{ getRomanceTier(store.state.classmates[cm.id].intimacy ?? 0) }}
                </span>
              </div>
              <div v-else class="small muted" style="margin-top: 4px">
                尚未在当前学段正式相识
              </div>
            </div>
          </div>

          <p class="small" style="margin: 10px 0 8px">
            {{ cm.bioByStage[previewStage] }}
          </p>
          <div class="perk-line">{{ cm.partnerPerkDesc }}</div>
          <div
            v-if="
              getPerkAmplifyNote(
                cm.id,
                store.state.classmates[cm.id]?.relationMode
              )
            "
            class="perk-amplify"
          >
            {{
              getPerkAmplifyNote(
                cm.id,
                store.state.classmates[cm.id]?.relationMode
              )
            }}
          </div>

          <!-- 5 幕个人专属剧情进度区 -->
          <div class="route-box">
            <div class="route-head">
              <span class="small" style="font-weight: 700">
                {{ CLASSMATE_ROUTE_SUMMARIES[cm.id]?.routeTitle ?? '个人专属剧情线' }}
              </span>
              <span class="small muted">
                {{ store.state.classmates[cm.id]?.routeStage ?? 0 }} / 5 幕
              </span>
            </div>

            <div class="route-steps">
              <div
                v-for="(chTitle, idx) in CLASSMATE_ROUTE_SUMMARIES[cm.id]?.chapterTitles ?? []"
                :key="chTitle"
                :title="`第 ${idx + 1} 幕：${chTitle}`"
                :class="[
                  'route-step',
                  (store.state.classmates[cm.id]?.routeStage ?? 0) >= idx + 1
                    ? 'done'
                    : store.getRouteEventFor(cm.id)?.routeChapter === idx + 1
                      ? 'ready'
                      : 'locked'
                ]"
              >
                {{ idx + 1 }}
              </div>
            </div>

            <button
              v-if="store.getRouteEventFor(cm.id)"
              type="button"
              class="btn btn-primary route-launch-btn"
              @click="store.startRouteChapter(cm.id)"
            >
              <GameIcon name="sparkle" :size="14" />
              开启专属剧情：第 {{ store.getRouteEventFor(cm.id)!.routeChapter }} 幕《{{
                CLASSMATE_ROUTE_SUMMARIES[cm.id]?.chapterTitles[
                  (store.getRouteEventFor(cm.id)!.routeChapter ?? 1) - 1
                ]
              }}》（0 精力）
            </button>

            <div
              v-else-if="(store.state.classmates[cm.id]?.routeStage ?? 0) >= 5"
              class="route-complete-tip"
            >
              个人五幕剧情已圆满收官 · 2030 纪念册已解锁专属回响
            </div>

            <div v-else class="small muted" style="margin-top: 6px">
              下一幕解锁条件：{{
                getNextLockedHint(
                  cm.id,
                  store.state.classmates[cm.id]?.routeStage ?? 0
                )
              }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mates-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: 12px;
}
.mate-card {
  padding: 15px;
  border-radius: 16px;
  border: 1px solid var(--border-warm);
  background: var(--paper-soft);
}
.mate-head {
  display: flex;
  gap: 13px;
  align-items: center;
}
.mate-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 16px;
}
.aff-row {
  margin-top: 4px;
}
.perk-line {
  font-size: 12px;
  font-weight: 600;
  color: var(--accent-text);
  background: var(--accent-soft);
  padding: 7px 11px;
  border-radius: 10px;
}
.perk-amplify {
  margin-top: 5px;
  font-size: 11.5px;
  font-weight: 700;
  color: #9f1239;
  background: #ffe4e6;
  padding: 5px 10px;
  border-radius: 9px;
}
.badge-romance {
  background: #ffe4e6;
  color: #be123c;
}
.badge-bestie {
  background: #dcfce7;
  color: #166534;
}
.route-box {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px dashed var(--border-warm);
}
.route-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 7px;
}
.route-steps {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}
.route-step {
  height: 24px;
  border-radius: 8px;
  font-size: 11.5px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-warm);
}
.route-step.done {
  background: #16a34a;
  border-color: #16a34a;
  color: #fff;
}
.route-step.ready {
  background: #f97316;
  border-color: #ea580c;
  color: #fff;
}
.route-step.locked {
  background: rgba(148, 163, 184, 0.14);
  color: var(--muted);
}
.route-launch-btn {
  width: 100%;
  margin-top: 9px;
  padding: 8px 12px;
  font-size: 12.5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.route-complete-tip {
  margin-top: 7px;
  font-size: 12px;
  font-weight: 700;
  color: #15803d;
}
</style>
