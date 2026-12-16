import type { EventDef } from '../types/game'
import { STORY_EVENT_LIST } from './contentEvents'

/**
 * 主线故事：按「一章＝一个事件、一章切成 3–6 场」的格式落地。
 * 每一场的第一句带上 scene 标签，AVG 界面上方的场景标签会随剧情切换。
 * 数据在 content/events/story_*.json（由 content/index.json 的 categories.story 排序），
 * 请使用图形化剧情编辑器（npm run editor）修改。
 */

/** 新开局立刻播放的序章事件（回合 1 开学第一天，不进自动事件池）。 */
export const OPENING_EVENT_ID = 'story_e1_ch01_coin'

export const STORY_EVENTS: EventDef[] = STORY_EVENT_LIST
