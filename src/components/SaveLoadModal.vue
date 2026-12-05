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
</script>

<template>
  <div class="modal-backdrop" @click.self="store.activeDrawer = null">
    <div class="modal-panel">
      <div class="modal-header">
        <h2>
          <GameIcon name="save" :size="19" />
          本地存档与 JSON 导入导出
        </h2>
        <button type="button" class="btn" @click="store.activeDrawer = null">
          关闭
        </button>
      </div>

      <div class="slots-list">
        <div v-for="s in slots" :key="s.slotId" class="slot-row">
          <div>
            <strong>
              {{
                s.slotId === 'auto'
                  ? '自动存档'
                  : `存档位 ${s.slotId.replace('slot', '')}`
              }}
            </strong>
            <div v-if="s.meta" class="small muted">
              {{ s.meta.playerName }} · {{ s.meta.year }}年 · {{ s.meta.gradeLabel }} ({{ s.meta.savedAt }})
              <br />
              {{ s.meta.latestExamSummary }}
            </div>
            <div v-else class="small muted">空存档位</div>
          </div>

          <div class="slot-actions">
            <button
              v-if="s.slotId !== 'auto'"
              type="button"
              class="btn btn-primary"
              @click="handleSave(s.slotId)"
            >
              保存
            </button>
            <button
              type="button"
              class="btn"
              :disabled="!s.meta"
              @click="handleLoad(s.slotId)"
            >
              读取
            </button>
            <button
              type="button"
              class="btn"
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
          <strong class="small">跨设备 JSON 存档备份</strong>
          <div style="display: flex; gap: 8px">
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
</template>

<style scoped>
.slots-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.slot-row {
  padding: 12px 14px;
  border-radius: 14px;
  border: 1px solid var(--border-warm);
  background: var(--paper-soft);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.slot-actions {
  display: flex;
  gap: 6px;
}
.json-area {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--border-warm);
}
.json-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
textarea {
  width: 100%;
  border-radius: 12px;
  border: 1px solid var(--border-warm);
  background: #ffffff;
  padding: 10px;
  font-family: monospace;
  font-size: 12px;
}
</style>
