import type { EventDef } from '../types/game'
import rawSummaries from '../../content/route-summaries.json'
import { ROUTE_EVENT_LIST } from './contentEvents'

export interface ClassmateRouteSummary {
  id: string
  routeTitle: string
  chapterTitles: [string, string, string, string, string]
  romanceEpilogue: string
  bestieEpilogue: string
  warmNormalEpilogue: string
  distantNormalEpilogue: string
}

/** 个人线卷首 / 后日谈文本，单一真源 content/route-summaries.json。 */
export const CLASSMATE_ROUTE_SUMMARIES: Record<string, ClassmateRouteSummary> =
  rawSummaries as unknown as Record<string, ClassmateRouteSummary>

/**
 * 个人线事件（route_*.json），由 content/index.json 的 categories.routes 排序。
 * 请使用图形化剧情编辑器（npm run editor）修改。
 */
export const CHARACTER_ROUTE_EVENTS: EventDef[] = ROUTE_EVENT_LIST
