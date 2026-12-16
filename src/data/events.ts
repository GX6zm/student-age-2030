import type { EventDef } from '../types/game'
import { RANDOM_EVENT_LIST } from './contentEvents'

/**
 * 日常 / 随机 / 节点事件。
 * 数据已迁移到 content/events/*.json（由 content/index.json 的 categories.events 排序），
 * 请使用 `npm run editor` 的图形化剧情编辑器修改，不要直接改 JSON。
 */
export const EVENTS: EventDef[] = RANDOM_EVENT_LIST
