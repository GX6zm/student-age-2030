/**
 * 学生时代 2030 · 剧情 / 文本编辑器本地服务
 *
 * 零第三方依赖（仅 Node 内置模块），绑定 127.0.0.1，默认端口 4600。
 * 启动：npm run editor
 *  UI：   tools/story-editor/ui/（Vue 3 运行时从 node_modules/vue 提供，无需构建）
 * 数据：   content/events/*.json + content/index.json + content/route-summaries.json
 */
import { createServer } from 'node:http'
import { copyFile, mkdir, readFile, readdir, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'

import {
  CATEGORIES,
  CLASSMATES,
  GROUP_CHANNELS,
  LOCATIONS,
  MOODS,
  RELATION_MODES,
  SCHOOL_TIERS,
  SOCIAL_CHANNELS,
  SPEAKERS,
  STAGES,
  STATS,
  SUBJECTS,
  TENDENCIES,
  VITALS
} from './metadata.mjs'
import {
  categoryFromId,
  collectFlags,
  validateEvent,
  validateSummaries
} from './validate.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../..')
const contentDir = path.join(root, 'content')
const eventsDir = path.join(contentDir, 'events')
const indexFile = path.join(contentDir, 'index.json')
const summariesFile = path.join(contentDir, 'route-summaries.json')
const backupsDir = path.join(contentDir, '.backups')
const uiDir = path.join(here, 'ui')
const vueDistDir = path.join(root, 'node_modules/vue/dist')
const artDir = path.join(root, 'src/assets/art')

const HOST = '127.0.0.1'
const PORT = Number(process.env.STORY_EDITOR_PORT || 4600)
const CATEGORY_IDS = ['events', 'story', 'routes']
const MAX_BODY_BYTES = 4 * 1024 * 1024

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
}

function sendJson(res, status, data) {
  const body = Buffer.from(JSON.stringify(data), 'utf8')
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store'
  })
  res.end(body)
}

function sendError(res, status, message, extra = {}) {
  sendJson(res, status, { ok: false, message, ...extra })
}

async function readJsonBody(req) {
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > MAX_BODY_BYTES) {
      const err = new Error('请求体过大')
      err.statusCode = 413
      throw err
    }
    chunks.push(chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return {}
  try {
    return JSON.parse(raw)
  } catch {
    const err = new Error('请求体不是合法 JSON')
    err.statusCode = 400
    throw err
  }
}

function normalizeIndex(raw) {
  const categories = {}
  for (const key of CATEGORY_IDS) {
    const list = raw?.categories?.[key]
    categories[key] = Array.isArray(list)
      ? list.filter((id) => typeof id === 'string' && id.length > 0)
      : []
  }
  return { version: 1, categories }
}

async function readIndex() {
  if (!existsSync(indexFile)) {
    return { version: 1, categories: { events: [], story: [], routes: [] } }
  }
  return normalizeIndex(JSON.parse(await readFile(indexFile, 'utf8')))
}

async function writeJsonAtomic(file, data) {
  await mkdir(path.dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
  await writeFile(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8')
  await rename(tmp, file)
}

function safeEventId(id) {
  return typeof id === 'string' && /^[a-z][a-z0-9_]{2,63}$/.test(id)
}

function eventFile(id) {
  return path.join(eventsDir, `${id}.json`)
}

async function readEvent(id) {
  const raw = await readFile(eventFile(id), 'utf8')
  return JSON.parse(raw)
}

async function writeBackup(sourceFile, label) {
  if (!existsSync(sourceFile)) return null
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const dir = path.join(backupsDir, label)
  await mkdir(dir, { recursive: true })
  const dest = path.join(dir, `${stamp}.json`)
  await copyFile(sourceFile, dest)
  // 每个事件保留最近 10 份备份
  const files = (await readdir(dir)).filter((f) => f.endsWith('.json')).sort()
  const excess = files.length - 10
  for (let i = 0; i < excess; i += 1) {
    await unlink(path.join(dir, files[i])).catch(() => {})
  }
  return dest
}

async function loadAll() {
  const index = await readIndex()
  const entries = []
  const seen = new Set()
  const missing = []
  const duplicates = []
  for (const category of CATEGORY_IDS) {
    for (const id of index.categories[category]) {
      if (seen.has(id)) {
        duplicates.push(id)
        continue
      }
      seen.add(id)
      try {
        const event = await readEvent(id)
        entries.push({ id, category, event })
      } catch {
        missing.push(id)
      }
    }
  }
  let diskFiles = []
  try {
    diskFiles = (await readdir(eventsDir)).filter((f) => f.endsWith('.json'))
  } catch {
    diskFiles = []
  }
  const diskIds = new Set(diskFiles.map((f) => f.replace(/\.json$/i, '')))
  const orphans = [...diskIds].filter((id) => !seen.has(id)).sort()
  return {
    index,
    entries,
    events: entries.map((e) => e.event),
    idToCategory: new Map(entries.map((e) => [e.id, e.category])),
    missing,
    duplicates,
    orphans
  }
}

function searchTextOf(event) {
  const parts = [event.id, event.title, event.sceneTag, event.stage]
  if (event.unlockHint) parts.push(event.unlockHint)
  if (event.location) parts.push(event.location)
  for (const line of Array.isArray(event.lines) ? event.lines : []) {
    if (line && typeof line === 'object') {
      parts.push(line.text ?? '', line.speakerName ?? '', line.scene ?? '', line.speakerId ?? '')
    }
  }
  for (const choice of Array.isArray(event.choices) ? event.choices : []) {
    if (choice && typeof choice === 'object') {
      parts.push(choice.id ?? '', choice.label ?? '', choice.hint ?? '', choice.resultText ?? '')
      const eff = choice.effects
      if (eff && typeof eff === 'object') {
        if (eff.setFlag) parts.push(eff.setFlag)
        if (eff.clearFlag) parts.push(eff.clearFlag)
      }
    }
  }
  return parts.filter((p) => typeof p === 'string').join('\n')
}

function buildSummary(entry, order) {
  const { event, category, id } = entry
  const lines = Array.isArray(event.lines) ? event.lines : []
  const choices = Array.isArray(event.choices) ? event.choices : []
  const sceneTags = []
  const characters = new Set()
  if (event.routeCharacterId) characters.add(event.routeCharacterId)
  for (const line of lines) {
    if (line && typeof line.scene === 'string' && !sceneTags.includes(line.scene)) sceneTags.push(line.scene)
    if (line && typeof line.speakerId === 'string') characters.add(line.speakerId)
  }
  const flags = []
  for (const choice of choices) {
    const eff = choice?.effects
    if (eff?.setFlag) flags.push(eff.setFlag)
    if (eff && typeof eff === 'object') {
      for (const mapKey of ['affinity', 'vindicateStoryBonus']) {
        if (eff[mapKey] && typeof eff[mapKey] === 'object') {
          for (const charId of Object.keys(eff[mapKey])) characters.add(charId)
        }
      }
      if (eff.setRouteStage?.classmateId) characters.add(eff.setRouteStage.classmateId)
      if (eff.setRelationMode?.classmateId) characters.add(eff.setRelationMode.classmateId)
      if (eff.promptConfessionId) characters.add(eff.promptConfessionId)
      if (eff.socialPost?.authorId) characters.add(eff.socialPost.authorId)
    }
    const cond = choice?.condition
    if (cond && typeof cond.minAffinity === 'object' && cond.minAffinity) {
      for (const charId of Object.keys(cond.minAffinity)) characters.add(charId)
    }
  }
  if (event.condition && typeof event.condition.minAffinity === 'object' && event.condition.minAffinity) {
    for (const charId of Object.keys(event.condition.minAffinity)) characters.add(charId)
  }
  return {
    id,
    category,
    order,
    title: event.title ?? id,
    stage: event.stage ?? '',
    sceneTag: event.sceneTag ?? '',
    location: event.location ?? '',
    routeCharacterId: event.routeCharacterId ?? '',
    routeChapter: event.routeChapter ?? null,
    priority: event.priority ?? null,
    once: event.once === true,
    lineCount: lines.length,
    choiceCount: choices.length,
    sceneTags,
    characters: [...characters],
    flags: [...new Set(flags)],
    searchText: searchTextOf(event)
  }
}

async function listSummaries() {
  const all = await loadAll()
  const summaries = []
  let order = 0
  for (const category of CATEGORY_IDS) {
    for (const entry of all.entries.filter((e) => e.category === category)) {
      summaries.push(buildSummary(entry, order += 1))
    }
  }
  return { all, summaries }
}

function collectSuggestions(events) {
  const flags = collectFlags(events)
  const strategyIds = new Set()
  const keepsakeIds = new Set()
  const allFlags = new Set(flags.setFlags)
  for (const ref of flags.conditionRefs) allFlags.add(ref.flag)
  for (const ev of events) {
    for (const choice of Array.isArray(ev.choices) ? ev.choices : []) {
      const eff = choice?.effects
      if (eff?.unlockStrategyId) strategyIds.add(eff.unlockStrategyId)
      if (eff?.grantKeepsake) keepsakeIds.add(eff.grantKeepsake)
      if (eff?.setFlag) allFlags.add(eff.setFlag)
      if (eff?.clearFlag) allFlags.add(eff.clearFlag)
    }
  }
  return {
    flags: [...allFlags].sort(),
    setFlags: [...flags.setFlags].sort(),
    strategyIds: [...strategyIds].sort(),
    keepsakeIds: [...keepsakeIds].sort()
  }
}

async function readSummaries() {
  try {
    return JSON.parse(await readFile(summariesFile, 'utf8'))
  } catch {
    return {}
  }
}

async function buildBootstrap() {
  const { all, summaries } = await listSummaries()
  const suggestions = collectSuggestions(all.events)
  const counts = {
    total: all.entries.length,
    byCategory: Object.fromEntries(
      CATEGORY_IDS.map((c) => [c, all.entries.filter((e) => e.category === c).length])
    ),
    byStage: Object.fromEntries(
      STAGES.map((s) => [s.id, all.events.filter((e) => e.stage === s.id).length])
    )
  }
  return {
    ok: true,
    meta: {
      stages: STAGES,
      moods: MOODS,
      locations: LOCATIONS,
      subjects: SUBJECTS,
      stats: STATS,
      vitals: VITALS,
      tendencies: TENDENCIES,
      classmates: CLASSMATES,
      speakers: SPEAKERS,
      schoolTiers: SCHOOL_TIERS,
      relationModes: RELATION_MODES,
      groupChannels: GROUP_CHANNELS,
      socialChannels: SOCIAL_CHANNELS,
      categories: CATEGORIES
    },
    events: summaries,
    routeSummaries: await readSummaries(),
    suggestions,
    counts,
    diagnostics: {
      missing: all.missing,
      duplicates: all.duplicates,
      orphans: all.orphans
    }
  }
}

function validateForSave(event, category, all, selfId) {
  return validateEvent(event, {
    category,
    existingEvents: all.events,
    selfId
  })
}

async function handleSave(req, res, existingId) {
  const body = await readJsonBody(req)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    sendError(res, 400, '请求体必须是 { event, category }')
    return
  }
  const event = body.event
  const allBefore = await loadAll()
  const category = body.category ?? (existingId ? allBefore.idToCategory.get(existingId) : categoryFromId(event?.id))
  if (!CATEGORY_IDS.includes(category)) {
    sendError(res, 400, `未知分类 "${category}"，可用：${CATEGORY_IDS.join(' / ')}`)
    return
  }
  const all = allBefore

  if (existingId) {
    if (!safeEventId(existingId)) {
      sendError(res, 400, '事件 id 不合法')
      return
    }
    if (event?.id !== existingId) {
      sendError(res, 400, `不能修改已有事件的 id（尝试保存为 ${event?.id}，原 id 为 ${existingId}）；如需改名请“另存为”新事件`)
      return
    }
    if (!all.idToCategory.has(existingId) && !existsSync(eventFile(existingId))) {
      sendError(res, 404, `事件 ${existingId} 不存在`)
      return
    }
  } else if (existingId === null) {
    // 新建：id 不能与已有文件/索引冲突
    if (safeEventId(event?.id) && (existsSync(eventFile(event.id)) || all.idToCategory.has(event.id))) {
      sendError(res, 409, `事件 id "${event.id}" 已存在，请换一个 id`, {
        validation: {
          ok: false,
          errors: 1,
          warnings: 0,
          issues: [{ level: 'error', path: 'id', message: `事件 id "${event.id}" 已存在` }]
        }
      })
      return
    }
  }

  const validation = validateForSave(event, category, all, existingId || null)
  const file = safeEventId(event?.id) ? eventFile(event.id) : null
  if (!existingId && file && existsSync(file) && !validation.issues.some((i) => i.path === 'id')) {
    validation.issues.unshift({ level: 'error', path: 'id', message: `事件 id "${event.id}" 的 JSON 文件已存在` })
    validation.errors += 1
    validation.ok = false
  }
  if (!validation.ok) {
    sendError(res, 400, `校验未通过：${validation.errors} 个错误，未写入任何文件`, { validation })
    return
  }

  const oldCategory = all.idToCategory.get(event.id)
  let backup = null
  try {
    if (existsSync(eventFile(event.id))) {
      backup = await writeBackup(eventFile(event.id), `events/${event.id}`)
    }
    await writeJsonAtomic(eventFile(event.id), event)
    // 保存后回读校验一次，确保 UTF-8 与内容完整
    const reread = await readEvent(event.id)
    if (!isDeepStrictEqual(reread, event)) {
      throw new Error('写入后回读内容不一致')
    }
    const index = all.index
    for (const c of CATEGORY_IDS) {
      index.categories[c] = index.categories[c].filter((id) => id !== event.id)
    }
    index.categories[category].push(event.id)
    await writeJsonAtomic(indexFile, index)
  } catch (err) {
    sendError(res, 500, `写入失败：${err.message}`)
    return
  }

  const { all: afterAll, summaries } = await listSummaries()
  sendJson(res, 200, {
    ok: true,
    event,
    category,
    oldCategory,
    backup,
    validation,
    summary: summaries.find((s) => s.id === event.id),
    counts: {
      total: afterAll.entries.length,
      byCategory: Object.fromEntries(
        CATEGORY_IDS.map((c) => [c, afterAll.entries.filter((e) => e.category === c).length])
      )
    }
  })
}

async function handleDelete(res, id) {
  if (!safeEventId(id)) {
    sendError(res, 400, '事件 id 不合法')
    return
  }
  const all = await loadAll()
  if (!all.idToCategory.has(id) && !existsSync(eventFile(id))) {
    sendError(res, 404, `事件 ${id} 不存在`)
    return
  }
  const file = eventFile(id)
  const backup = await writeBackup(file, `events/${id}`)
  await unlink(file).catch((err) => {
    if (err.code !== 'ENOENT') throw err
  })
  const index = all.index
  for (const c of CATEGORY_IDS) {
    index.categories[c] = index.categories[c].filter((x) => x !== id)
  }
  await writeJsonAtomic(indexFile, index)
  sendJson(res, 200, { ok: true, id, backup })
}

async function handleSaveSummaries(req, res) {
  const body = await readJsonBody(req)
  const summaries = body?.summaries
  const validation = validateSummaries(summaries)
  if (!validation.ok) {
    sendError(res, 400, `校验未通过：${validation.errors} 个错误，未写入任何文件`, { validation })
    return
  }
  let backup = null
  try {
    backup = await writeBackup(summariesFile, 'route-summaries')
    await writeJsonAtomic(summariesFile, summaries)
    const reread = await readSummaries()
    if (!isDeepStrictEqual(reread, summaries)) throw new Error('写入后回读内容不一致')
  } catch (err) {
    sendError(res, 500, `写入失败：${err.message}`)
    return
  }
  sendJson(res, 200, { ok: true, summaries, backup, validation })
}

async function handleValidateAll(res) {
  const { all, summaries } = await listSummaries()
  const items = []
  let errors = 0
  let warnings = 0
  for (const entry of all.entries) {
    const result = validateEvent(entry.event, {
      category: entry.category,
      existingEvents: all.events,
      selfId: entry.id
    })
    errors += result.errors
    warnings += result.warnings
    if (result.issues.length > 0) {
      items.push({
        eventId: entry.id,
        category: entry.category,
        title: entry.event.title ?? entry.id,
        errors: result.errors,
        warnings: result.warnings,
        issues: result.issues
      })
    }
  }
  const summaryValidation = validateSummaries(await readSummaries())
  errors += summaryValidation.errors
  warnings += summaryValidation.warnings
  sendJson(res, 200, {
    ok: errors === 0,
    totalEvents: all.entries.length,
    errors,
    warnings,
    items,
    summaryIssues: summaryValidation.issues,
    diagnostics: {
      missing: all.missing,
      duplicates: all.duplicates,
      orphans: all.orphans
    }
  })
}

function isTrustedOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return true
  try {
    const url = new URL(origin)
    return ['127.0.0.1', 'localhost'].includes(url.hostname) && Number(url.port || 80) === PORT
  } catch {
    return false
  }
}

async function serveStatic(res, filePath, rootDir) {
  const resolved = path.resolve(filePath)
  const base = path.resolve(rootDir)
  if (resolved !== base && !resolved.startsWith(base + path.sep)) {
    sendError(res, 403, '禁止访问')
    return
  }
  try {
    const info = await stat(resolved)
    if (!info.isFile()) {
      sendError(res, 404, '文件不存在')
      return
    }
    const data = await readFile(resolved)
    const ext = path.extname(resolved).toLowerCase()
    res.writeHead(200, {
      'Content-Type': MIME[ext] ?? 'application/octet-stream',
      'Content-Length': data.length,
      'Cache-Control': 'no-store'
    })
    res.end(data)
  } catch {
    sendError(res, 404, '文件不存在')
  }
}

async function routeApi(req, res, url) {
  const method = req.method ?? 'GET'
  const pathname = url.pathname
  const mutating = method === 'POST' || method === 'PUT' || method === 'DELETE'
  if (mutating && !isTrustedOrigin(req)) {
    sendError(res, 403, '拒绝跨站写入请求')
    return
  }

  if (method === 'GET' && pathname === '/api/bootstrap') {
    sendJson(res, 200, await buildBootstrap())
    return
  }
  if (method === 'GET' && pathname === '/api/events') {
    const { summaries } = await listSummaries()
    sendJson(res, 200, { ok: true, events: summaries })
    return
  }
  if (method === 'POST' && pathname === '/api/events') {
    await handleSave(req, res, null)
    return
  }
  if (method === 'POST' && pathname === '/api/validate') {
    const body = await readJsonBody(req)
    const all = await loadAll()
    const event = body?.event
    const category = body?.category ?? categoryFromId(event?.id)
    const validation = validateEvent(event, {
      category,
      existingEvents: all.events,
      selfId: body?.selfId ?? null
    })
    sendJson(res, 200, { ok: validation.ok, validation })
    return
  }
  if (method === 'GET' && pathname === '/api/validate-all') {
    await handleValidateAll(res)
    return
  }
  if (pathname === '/api/route-summaries') {
    if (method === 'GET') {
      sendJson(res, 200, { ok: true, summaries: await readSummaries() })
      return
    }
    if (method === 'PUT') {
      await handleSaveSummaries(req, res)
      return
    }
  }

  const eventMatch = pathname.match(/^\/api\/events\/([^/]+)$/)
  if (eventMatch) {
    const id = decodeURIComponent(eventMatch[1])
    if (!safeEventId(id)) {
      sendError(res, 400, '事件 id 不合法')
      return
    }
    if (method === 'GET') {
      const all = await loadAll()
      try {
        const event = await readEvent(id)
        sendJson(res, 200, { ok: true, event, category: all.idToCategory.get(id) ?? categoryFromId(id) })
      } catch {
        sendError(res, 404, `事件 ${id} 不存在`)
      }
      return
    }
    if (method === 'PUT') {
      await handleSave(req, res, id)
      return
    }
    if (method === 'DELETE') {
      await handleDelete(res, id)
      return
    }
  }
  sendError(res, 404, `未知接口：${method} ${pathname}`)
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${HOST}:${PORT}`)
    const pathname = url.pathname
    if (pathname.startsWith('/api/')) {
      await routeApi(req, res, url)
      return
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      sendError(res, 405, '只允许 GET')
      return
    }
    if (pathname === '/favicon.ico') {
      res.writeHead(204)
      res.end()
      return
    }
    if (pathname === '/vendor/vue.esm-browser.prod.js') {
      await serveStatic(res, path.join(vueDistDir, 'vue.esm-browser.prod.js'), vueDistDir)
      return
    }
    if (pathname.startsWith('/game-assets/')) {
      const rel = decodeURIComponent(pathname.slice('/game-assets/'.length))
      await serveStatic(res, path.join(artDir, rel), artDir)
      return
    }
    const rel = pathname === '/' ? 'index.html' : decodeURIComponent(pathname.slice(1))
    await serveStatic(res, path.join(uiDir, rel), uiDir)
  } catch (err) {
    if (err?.statusCode) {
      sendError(res, err.statusCode, err.message)
    } else {
      console.error('[story-editor] 请求处理失败：', err)
      sendError(res, 500, `服务器内部错误：${err.message}`)
    }
  }
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`端口 ${PORT} 已被占用。可换端口启动：STORY_EDITOR_PORT=4601 npm run editor`)
  } else {
    console.error(err)
  }
  process.exitCode = 1
})

server.listen(PORT, HOST, () => {
  console.log('')
  console.log('  学生时代 2030 · 剧情 / 文本编辑器')
  console.log(`  ➜ 打开浏览器：http://${HOST}:${PORT}/`)
  console.log(`  ➜ 数据目录：  ${contentDir}`)
  console.log('  ➜ 按 Ctrl+C 停止服务；保存前会自动备份到 content/.backups/')
  console.log('')
})
