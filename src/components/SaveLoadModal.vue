<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  clearAllSaves,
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
const pendingConfirm = ref<{
  kind: 'save' | 'load' | 'delete' | 'reset'
  slotId?: string
  title: string
  message: string
  confirmLabel: string
  danger?: boolean
} | null>(null)

const hasAnySave = computed(() => slots.value.some((s) => s.meta))

function refreshSlots(): void {
  slots.value = listSlots()
}

function metaFor(slotId: string) {
  return slots.value.find((s) => s.slotId === slotId)?.meta ?? null
}

function doSave(slotId: string): void {
  const meta = saveToSlot(slotId, store.state)
  if (!meta) {
    showToast('保存失败：浏览器存储不可用或已满，请检查隐私模式/存储空间')
    return
  }
  refreshSlots()
  showToast(`已保存至 ${slotId === 'auto' ? '自动存档位' : slotId}`)
}

function requestSave(slotId: string): void {
  const old = metaFor(slotId)
  if (old) {
    pendingConfirm.value = {
      kind: 'save',
      slotId,
      title: '覆盖这个存档位？',
      message: `「${slotTitle(slotId)}」里已有 ${old.playerName} · ${old.gradeLabel}（${old.year} 年）的记录，确定用当前进度覆盖吗？`,
      confirmLabel: '覆盖保存'
    }
    return
  }
  doSave(slotId)
}

function doLoad(slotId: string): void {
  store.loadGame(slotId)
}

function requestLoad(slotId: string): void {
  if (isCurrentSlot({ meta: metaFor(slotId) })) {
    doLoad(slotId)
    return
  }
  pendingConfirm.value = {
    kind: 'load',
    slotId,
    title: '读取这个存档？',
    message: `读取「${slotTitle(slotId)}」后会替换当前进度；当前进度不会自动另存到手动存档位（自动存档保持不变）。`,
    confirmLabel: '读取存档'
  }
}

function doDelete(slotId: string): void {
  if (!deleteSlot(slotId)) {
    showToast('删除失败：浏览器存储不可用')
    return
  }
  refreshSlots()
  showToast('已删除该存档')
}

function requestDelete(slotId: string): void {
  if (!metaFor(slotId)) return
  pendingConfirm.value = {
    kind: 'delete',
    slotId,
    title: '删除这个存档？',
    message: `确定删除「${slotTitle(slotId)}」吗？删除后无法恢复。`,
    confirmLabel: '删除存档',
    danger: true
  }
}

function requestResetAll(): void {
  if (!hasAnySave.value) return
  pendingConfirm.value = {
    kind: 'reset',
    title: '清空本机存档？',
    message:
      '将删除自动存档与 1–3 号手动存档；时光档案馆、毕业名人堂与跨周目记录会保留。此操作无法撤销。',
    confirmLabel: '清空全部存档',
    danger: true
  }
}

function doResetAll(): void {
  const ok = clearAllSaves()
  refreshSlots()
  if (!ok) {
    showToast('清空失败：浏览器存储不可用')
    return
  }
  store.activeDrawer = null
  store.screen = 'title'
  showToast('已清空本机存档')
}

function handleConfirm(): void {
  const action = pendingConfirm.value
  if (!action) return
  pendingConfirm.value = null
  if (action.kind === 'save' && action.slotId) doSave(action.slotId)
  else if (action.kind === 'load' && action.slotId) doLoad(action.slotId)
  else if (action.kind === 'delete' && action.slotId) doDelete(action.slotId)
  else if (action.kind === 'reset') doResetAll()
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
        <div v-if="hasAnySave" class="save-reset-row">
          <span class="save-reset-text">
            想从头开始？可以清空自动存档与 3 个手动存档位；时光档案馆与名人堂会保留。
          </span>
          <button type="button" class="btn save-reset-btn" @click="requestResetAll">
            清空本机存档
          </button>
        </div>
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
                @click="requestSave(s.slotId)"
              >
                <GameIcon name="save" :size="12" />
                保存
              </button>
              <button
                type="button"
                class="btn slot-act"
                :disabled="!s.meta"
                @click="requestLoad(s.slotId)"
              >
                读取
              </button>
              <button
                type="button"
                class="btn slot-act slot-del"
                :disabled="!s.meta"
                @click="requestDelete(s.slotId)"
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

      <div v-if="pendingConfirm" class="confirm-layer" @click.self="pendingConfirm = null">
        <div class="confirm-card">
          <div class="tape-label modal-tape">请确认</div>
          <h3>{{ pendingConfirm.title }}</h3>
          <p>{{ pendingConfirm.message }}</p>
          <div class="confirm-actions">
            <button type="button" class="btn" @click="pendingConfirm = null">取消</button>
            <button
              type="button"
              class="btn"
              :class="pendingConfirm.danger ? 'btn-confirm-danger' : 'btn-primary'"
              @click="handleConfirm"
            >
              {{ pendingConfirm.confirmLabel }}
            </button>
          </div>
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

/* ---------- 清空本机存档 ---------- */
.save-reset-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  padding: 8px 12px;
  border: 1px dashed var(--border-warm);
  border-radius: 10px;
  background: rgba(255, 253, 246, 0.55);
}

.save-reset-text {
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--ink-faint);
}

.save-reset-btn {
  flex: 0 0 auto;
  padding: 3px 10px;
  font-size: 11.5px;
  color: var(--danger);
  border-color: rgba(184, 69, 63, 0.35);
  background: transparent;
  box-shadow: none;
}

.save-reset-btn:hover:not(:disabled) {
  background: rgba(184, 69, 63, 0.08);
  border-color: var(--danger);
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

/* ---------- 二次确认 ---------- */
.confirm-layer {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(32, 22, 13, 0.58);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.confirm-card {
  position: relative;
  width: min(460px, 92vw);
  padding: 30px 24px 20px;
  border-radius: 14px;
  border: 1.5px solid var(--border-warm);
  background: linear-gradient(180deg, #fffdf6 0%, #fbf1db 70%, #f4e4c3 100%);
  box-shadow: 0 24px 60px rgba(30, 18, 8, 0.35);
}

.confirm-card h3 {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: #4a3016;
}

.confirm-card p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--ink-soft);
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

.btn-confirm-danger {
  border-color: var(--danger);
  background: var(--danger);
  color: #fffaf0;
}

.btn-confirm-danger:hover:not(:disabled) {
  border-color: #a33a35;
  background: #a33a35;
  color: #fffaf0;
}

@media (max-width: 640px) {
  .slot-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
