/**
 * 一次性迁移脚本：把改造前写在 src/data/*.ts 里的剧情事件导出为 content/ 下的 JSON。
 *
 * 迁移完成后运行时直接读取 content/，本脚本只作为历史迁移记录保留；
 * 再次运行会从 content 再次导出（因为 src/data 现在从 content 读取），内容不变。
 *
 * 用法：npm run editor:export
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { EVENTS } from '../../src/data/events.ts'
import { STORY_EVENTS } from '../../src/data/storyMain.ts'
import {
  CHARACTER_ROUTE_EVENTS,
  CLASSMATE_ROUTE_SUMMARIES
} from '../../src/data/characterRoutes.ts'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../..')
const contentDir = path.join(root, 'content')
const eventsDir = path.join(contentDir, 'events')

const categories = {
  events: EVENTS,
  story: STORY_EVENTS,
  routes: CHARACTER_ROUTE_EVENTS
}

const seen = new Set()
for (const [category, list] of Object.entries(categories)) {
  for (const ev of list) {
    if (!ev || typeof ev.id !== 'string' || !ev.id) {
      throw new Error(`[${category}] 事件缺少 id`)
    }
    if (seen.has(ev.id)) throw new Error(`事件 id 重复：${ev.id}`)
    seen.add(ev.id)
  }
}

await mkdir(eventsDir, { recursive: true })

for (const [category, list] of Object.entries(categories)) {
  for (const ev of list) {
    await writeFile(
      path.join(eventsDir, `${ev.id}.json`),
      JSON.stringify(ev, null, 2) + '\n',
      'utf8'
    )
  }
  console.log(`${category}: ${list.length} 个事件`)
}

const index = {
  version: 1,
  categories: {
    events: EVENTS.map((ev) => ev.id),
    story: STORY_EVENTS.map((ev) => ev.id),
    routes: CHARACTER_ROUTE_EVENTS.map((ev) => ev.id)
  }
}
await writeFile(
  path.join(contentDir, 'index.json'),
  JSON.stringify(index, null, 2) + '\n',
  'utf8'
)
await writeFile(
  path.join(contentDir, 'route-summaries.json'),
  JSON.stringify(CLASSMATE_ROUTE_SUMMARIES, null, 2) + '\n',
  'utf8'
)
console.log(`共导出 ${seen.size} 个事件 → content/`)
