import type { EventDef } from '../types/game'
import index from '../../content/index.json'

/**
 * 剧情内容的单一真源：content/events/*.json。
 * 编辑器（tools/story-editor）直接读写这些 JSON，运行时就地按 index.json 分类组装。
 */
const modules = import.meta.glob<EventDef>('../../content/events/*.json', {
  eager: true,
  import: 'default'
})

const byId = new Map<string, EventDef>()

for (const [file, event] of Object.entries(modules)) {
  const fileId = file.split(/[\\/]/).pop()!.replace(/\.json$/i, '')
  if (!event || typeof event !== 'object' || typeof event.id !== 'string') {
    console.warn(`[contentEvents] 跳过无法解析的事件文件：${file}`)
    continue
  }
  if (event.id !== fileId) {
    console.warn(`[contentEvents] 文件名与事件 id 不一致：${file}（id=${event.id}）`)
  }
  byId.set(event.id, event)
}

function pick(ids: string[]): EventDef[] {
  const result: EventDef[] = []
  for (const id of ids) {
    const event = byId.get(id)
    if (event) {
      result.push(event)
    } else {
      console.warn(`[contentEvents] content/index.json 引用了不存在的事件：${id}`)
    }
  }
  return result
}

export const CONTENT_EVENT_COUNT = byId.size
export const CONTENT_EVENT_MAP: ReadonlyMap<string, EventDef> = byId
export const RANDOM_EVENT_LIST: EventDef[] = pick(index.categories.events)
export const STORY_EVENT_LIST: EventDef[] = pick(index.categories.story)
export const ROUTE_EVENT_LIST: EventDef[] = pick(index.categories.routes)
