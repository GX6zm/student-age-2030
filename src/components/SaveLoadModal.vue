<script setup lang="ts">
import { ref } from 'vue'
import {
  deleteSlot,
  exportSaveJson,
  importSaveJson,
  listSlots,
  saveToSlot
} from '../engine/saveManager'
import { showToast, useGameStore } from '../store/useGameStore'
import GameIcon from './GameIcon.vue'

const store = useGameStore()
const slots = ref(listSlots())
const jsonBox = ref('')

function refreshSlots(): void {
  slots.value = listSlots()
}

function handleSave(slotId: string): void {
  saveToSlot(slotId, store.state)
  refreshSlots()
  showToast(`已保存至 ${slotId === 'auto' ? '自动存档位' : slotId}`)
}

function handleLoad(slotId: string): void {
  store.loadGame(slotId)
}

function handleDelete(slotId: string): void {
  deleteSlot(slotId)
  refreshSlots()
  showToast('已删除该存档')
}

function handleExport(): void {
  jsonBox.value = exportSaveJson(store.state)
  showToast('已生成存档 JSON，可复制备份')
}

function handleImport(): void {
  try {
    const loaded = importSaveJson(jsonBox.value)
    store.replaceState(loaded)
    showToast('导入存档成功！')
  } catch (err) {
    showToast(err instanceof Error ? err.message : '导入失败')
  }
}

/** 仅用于界面标记：与当前进度一致的存档 */
function isCurrentSlot(s: { meta: { playerName: string; turn: number } | null }): boolean {
  return Boolean(
    s.meta &&
      s.meta.playerName === store.state.playerName &&
      s.meta.turn === store.state.turn
  )
}

function slotTitle(slotId: string): string {
  return slotId === 'auto' ? '自动存档 · 随行动记录' : `存档位 ${slotId.replace('slot', '')}`
}
</script>

<template>
  <div class="modal-backdrop" @click.self="store.activeDrawer = null">
    <div class="modal-panel save-panel">
      <div class="tape-label modal-tape">存档手账</div>
      <button
        type="button"
        class="icon-square save-close"
        title="关闭"
        aria-label="关闭存档面板"
        @click="store.activeDrawer = null"
      >
        ✕
      </button>

      <div class="modal-header save-head">
        <h2>
          <GameIcon name="save" :size="19" />
          本地存档与 JSON 导入导出
        </h2>
        <span class="res-chip save-legend">
          <GameIcon name="clock" :size="11" />
          <span class="res-k">自动存档随时可读</span>
        </span>
      </div>

      <div class="save-body">
        <div class="slot-grid">
          <div
            v-for="s in slots"
            :key="s.slotId"
            class="slot-card"
            :class="{
              'is-empty': !s.meta,
              'is-auto': s.slotId === 'auto',
              'is-current': isCurrentSlot(s)
            }"
          >
            <span v-if="s.slotId === 'auto'" class="slot-tape auto-tape">自动</span>
            <span v-if="isCurrentSlot(s)" class="slot-tape current-tape">当前进度</span>

            <div class="slot-head">
              <span class="slot-name">{{ slotTitle(s.slotId) }}</span>
              <span v-if="!s.meta" class="badge slot-empty-tag">空位</span>
              <span v-else class="slot-year">{{ s.meta.year }} 年</span>
            </div>

            <template v-if="s.meta">
              <div class="slot-line">
                <b>{{ s.meta.playerName }}</b>
                <span class="slot-dot">·</span>
                {{ s.meta.gradeLabel }}
              </div>
              <div class="slot-sub">{{ s.meta.savedAt }}</div>
              <div class="slot-exam">{{ s.meta.latestExamSummary }}</div>
            </template>
            <div v-else class="slot-empty-body">
              <span>书签还空着</span>
              <span class="slot-empty-hint">随时可以把当前进度写进这里</span>
            </div>

            <div class="slot-actions">
              <button
                v-if="s.slotId !== 'auto'"
                type="button"
                class="btn btn-primary slot-save"
                @click="handleSave(s.slotId)"
              >
                <GameIcon name="save" :size="12" />
                保存
              </button>
              <button
                type="button"
                class="btn slot-act"
                :disabled="!s.meta"
                @click="handleLoad(s.slotId)"
              >
                读取
              </button>
              <button
                type="button"
                class="btn slot-act slot-del"
                :disabled="!s.meta"
                @click="handleDelete(s.slotId)"
              >
                删除
              </button>
            </div>
          </div>
        </div>

        <div class="json-area">
          <div class="json-head">
            <span class="json-title">
              <GameIcon name="save" :size="13" />
              跨设备 JSON 存档备份
            </span>
            <div class="json-actions">
              <button type="button" class="btn btn-soft" @click="handleExport">
                导出当前存档 JSON
              </button>
              <button
                type="button"
                class="btn"
                :disabled="!jsonBox.trim()"
                @click="handleImport"
              >
                从文本框导入
              </button>
            </div>
          </div>
          <textarea
            v-model="jsonBox"
            rows="5"
            placeholder="点击“导出当前存档 JSON”生成备份文本，或把外部存档 JSON 粘贴到这里点击导入..."
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.save-panel {
  display: flex;
  flex-direction: column;
  overflow: visible;
}

.save-close {
  position: absolute;
  top: 13px;
  right: 13px;
  z-index: 4;
}

.save-head {
  padding-right: 36px;
}

.save-legend {
  padding: 3px 10px;
  font-size: 11px;
}

.save-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 2px 4px 2px 2px;
}

/* ---------- 存档位：书签卡片 ---------- */
.slot-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 16px;
}

.slot-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 13px 14px 12px 19px;
  border-radius: 4px 12px 12px 4px;
  border: 1.5px solid var(--border-warm);
  background:
    linear-gradient(180deg, #fffdf6 0%, #fbf1db 70%, #f4e4c3 100%);
  box-shadow: var(--shadow-card);
}

/* 左侧书签带 */
.slot-card::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 6px;
  border-radius: 4px 0 0 4px;
  background: linear-gradient(180deg, var(--wood-light), var(--wood));
  box-shadow: inset -1px 0 0 rgba(139, 94, 52, 0.35);
}

.slot-card.is-auto::before {
  background: linear-gradient(180deg, #f6dfae, var(--tape-dark));
}

.slot-card.is-current {
  border-color: var(--tan-deep);
  box-shadow: var(--shadow-card), 0 0 0 2px rgba(213, 164, 92, 0.35);
}

.slot-card.is-empty {
  border-style: dashed;
  background: linear-gradient(180deg, rgba(255, 253, 246, 0.6), rgba(246, 232, 203, 0.4));
  box-shadow: none;
}

.slot-tape {
  position: absolute;
  top: -9px;
  padding: 1px 9px;
  border-radius: 3px;
  border: 1px solid #cfa867;
  background: linear-gradient(180deg, #faebc6, var(--tape));
  color: #6a4a25;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  box-shadow: 0 2px 4px rgba(90, 60, 30, 0.18);
}

.auto-tape {
  right: 13px;
  transform: rotate(2deg);
}

.current-tape {
  left: 19px;
  transform: rotate(-2.4deg);
  background: linear-gradient(180deg, #f8dfae, var(--tan-deep));
  border-color: #a3763c;
  color: #4a3016;
}

.slot-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.slot-name {
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 800;
  color: #4a3016;
}

.slot-year {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--ink-faint);
  padding-right: 46px;
}

.slot-card.is-auto .slot-year {
  padding-right: 0;
}

.slot-empty-tag {
  font-size: 10px;
  color: var(--ink-faint);
}

.slot-line {
  font-size: 12px;
  color: var(--ink-soft);
}

.slot-line b {
  color: var(--ink);
  font-size: 12.5px;
}

.slot-dot {
  margin: 0 3px;
  color: var(--ink-faint);
}

.slot-sub {
  font-size: 10.5px;
  color: var(--ink-faint);
  letter-spacing: 0.02em;
}

.slot-exam {
  margin-top: 2px;
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px dashed var(--border-warm);
  background: rgba(255, 253, 246, 0.7);
  font-size: 11px;
  line-height: 1.45;
  color: var(--ink-soft);
}

.slot-empty-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 0 4px;
  color: var(--ink-faint);
  font-size: 12px;
  font-weight: 700;
}

.slot-empty-hint {
  font-size: 10.5px;
  font-weight: 600;
}

.slot-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px dashed var(--border-warm);
}

.slot-save {
  padding: 4px 12px;
  font-size: 12px;
}

.slot-act {
  padding: 3px 10px;
  font-size: 11.5px;
  box-shadow: none;
  background: transparent;
  border-color: var(--border-warm);
  color: var(--ink-soft);
}

.slot-act:hover:not(:disabled) {
  background: #fffdf6;
  color: var(--ink);
}

.slot-del:hover:not(:disabled) {
  color: var(--danger);
  border-color: var(--danger);
}

/* ---------- JSON 备份 ---------- */
.json-area {
  padding: 12px 13px 13px;
  border-radius: 12px;
  border: 1.5px dashed var(--border-warm);
  background: linear-gradient(180deg, rgba(255, 253, 246, 0.82), rgba(246, 232, 203, 0.6));
}

.json-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 9px;
}

.json-title {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  font-weight: 800;
  color: var(--ink-soft);
}

.json-actions {
  display: inline-flex;
  gap: 7px;
}

.json-actions .btn {
  padding: 4px 11px;
  font-size: 12px;
}

textarea {
  width: 100%;
  min-height: 88px;
  max-height: 150px;
  resize: vertical;
  border-radius: 9px;
  border: 1.5px solid var(--border-warm);
  background: #fffdf6;
  padding: 9px 11px;
  font-family: 'Cascadia Mono', 'Consolas', monospace;
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--ink-soft);
  box-shadow: inset 0 1px 3px rgba(120, 86, 50, 0.12);
}

textarea:focus {
  outline: none;
  border-color: var(--wood);
}

@media (max-width: 640px) {
  .slot-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
