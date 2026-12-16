# 剧情编辑器 · 规划（先写方案，不动代码）

> 状态：**已实现（2026-12-16）**。实现说明与相对本规划的调整见第 9 节；正文保留为原始规划。
> 代码基线：v0.3.3（`5008103`）。

---

## 0. 目标与非目标

**目标**

1. 改剧情不用碰 TypeScript：台词、选项、条件、数值效果全部在界面里填，保存即落成 JSON。
2. 保存前就能查出错误：`speakerId` 不存在、`routeChapter` 越界、效果字段拼错、条件自相矛盾。
3. 写完能立刻看到效果：在编辑器里直接预览这段剧情在 VN 弹窗里的样子（复用现有 `AvgEventModal`）。
4. 对 git 友好：一个事件一个文件，diff 只出现在改过的那几行。

**非目标**

- 不做后端 / 不做数据库 / 不做账号与权限。
- 不做多人实时协作（靠 git 分支就够）。
- 不做 AI 批量生成剧情（可以留一个"从文本导入"的入口，但不作为一期功能）。
- **不重写运行时数据结构**：`EventDef` / `ConditionSpec` / `EventEffects` 这套 schema 继续用，编辑器只是它的图形外壳。

---

## 1. 现状（为什么需要它）

| 事实 | 位置 | 体量 |
| --- | --- | --- |
| 主线/随机事件写在一个 TS 文件里 | `src/data/events.ts:3` `EVENTS: EventDef[]` | 29KB / **19 个事件** |
| 角色个人线事件与章节摘要写在另一个 TS 文件 | `src/data/characterRoutes.ts:13` `CLASSMATE_ROUTE_SUMMARIES`、`:128` `CHARACTER_ROUTE_EVENTS` | 106KB / 8 条个人线 × 5 章 / **40 个路线事件、219 行台词** |
| 两者在引擎里合并 | `src/engine/turnEngine.ts:87` `ALL_EVENTS = [...EVENTS, ...CHARACTER_ROUTE_EVENTS]` | — |
| 事件筛选（随机/自动） | `src/engine/turnEngine.ts:2017` `eligibleAutoEvents` | — |
| 个人线章节匹配 | `src/engine/turnEngine.ts:434` | — |
| 弹窗取事件 | `src/store/useGameStore.ts:297` `ALL_EVENTS.find(e => e.id === pendingEventId)` | — |
| 事件 schema | `src/types/game.ts:320-335`（`EventDef`）、`:241-255`（`ConditionSpec`）、`:264-309`（`EventEffects`，**30 个字段**） | — |

**现在写一个事件要做的动作**：打开 29KB 的 TS 文件 → 手写 `lines: [{ speakerId, speakerName, mood, text }]` → 手写 `condition`（`minStat` / `minAffinity` / `hasFlag` 拼在一起）→ 手写 `effects`（从 30 个字段里凭记忆挑）→ 存盘 → 等 Vite 热更 → 进游戏跑到对应回合 → 看不到就想再改。**一轮 3–5 分钟，且没有一处会被编译器拦住写错的条件名。**

**具体痛点（按出现频率）**

1. 条件名与效果名只能靠记：`minStress` vs `minInflated`、`vindicateStoryBonus` vs `affinity`。
2. `speakerId` 写错（写成 `linzhixia` 而不是 `lin_zhixia`）运行时不会报错，只会变成旁白。
3. 台词序号、`routeChapter`（1–5）、`routeCharacterId` 三者要对齐，59 个事件全靠人眼。
4. 改一句话就要重新编译；一个文件 106KB，编辑器滚动都卡。
5. 同一个 flag 在不同事件里被 `setFlag` / `hasFlag` 写成两种拼法，没人发现。

---

## 2. 形态选型

| 方案 | 说明 | 成本 | 数据安全 | 预览 | 结论 |
| --- | --- | --- | --- | --- | --- |
| **A. Vite 插件 + 内置页面** | 在 `vite.config.ts` 里加中间件，`/editor` 路由出页面，`POST /__editor/save` 写文件 | 低 | 中（dev server 重启即失效，且和生产构建混在一起） | 好（同源，直接 iframe） | 可作过渡 |
| **B. 独立静态页 + File System Access API** | 纯前端页面，用户手动选文件夹读写 JSON | 低 | 中（浏览器兼容、每次要授权） | 中 | 适合自己用，不适合交接 |
| **C. 本地小服务 + 浏览器 UI**（推荐） | `tools/story-editor/` 下一个 Node 进程（`node tools/story-editor/server.mjs`，零依赖 `node:http`），页面在 `http://localhost:4600`，通过 API 读写 `content/` 目录；预览 iframe 指向 `5173` | 中 | 高（文件系统直写 + 自动备份 `.bak`） | 好 | **推荐** |

**推荐 C 的理由**：不污染 `vite.config.ts`、不动生产构建、能在保存前做服务端校验（zod 在 Node 侧跑一遍，前端再跑一遍）、`content/` 是普通目录，git 与 Gemini 都能直接读写。

---

## 3. 数据真源与目录结构

### 3.1 文件布局

```
content/
  events/
    ev_elem_001.json          # 一个事件一个文件，文件名 = 事件 id
    ev_elem_002.json
    route_lin_1_1.json        # 个人线：route_{角色}_{章}_{序}
    ...
  index.json                  # 只放 id 列表与排序，避免全量扫描
  schema/
    event.schema.json         # 可选：由 zod 导出的 JSON Schema，给编辑器校验用
```

### 3.2 运行时如何吃 JSON

`tsconfig.json` 已经开了 `resolveJsonModule`，所以不需要新增构建配置：

```ts
// src/data/events.ts
import raw from '../../content/events/index.json'
import type { EventDef } from '../types/game'
export const EVENTS = raw as EventDef[]   // 或 zones 校验后再导出
```

两个可选增强：
- dev 环境用 `zod` 校验一次，报错信息比 TS 断言清楚；
- 构建时用 `tools/story-editor/validate.mjs` 跑一遍（可以塞进 `npm run build` 前置）。

### 3.3 一个事件长什么样（编辑器要覆盖的全部字段）

```json
{
  "id": "ev_mid_012",
  "title": "走廊上的眼神",
  "stage": "middle",
  "sceneTag": "教室走廊",
  "location": "classroom",
  "once": true,
  "priority": 3,
  "condition": {
    "stage": "middle",
    "minTurn": 12,
    "minStat": { "eq": 8 },
    "minAffinity": { "lin_zhixia": 40 },
    "notFlag": "ev_mid_012_done"
  },
  "routeCharacterId": "lin_zhixia",
  "routeChapter": 2,
  "speakerId": "lin_zhixia",
  "lines": [
    { "speakerId": "narrator", "speakerName": "旁白", "text": "走廊尽头的光落在她侧脸上。" },
    { "speakerId": "lin_zhixia", "speakerName": "林知夏", "mood": "happy", "text": "喂，你又在发呆。" }
  ],
  "choices": [
    {
      "id": "c1",
      "label": "顺着她的话接一句",
      "hint": "情商 +2",
      "condition": { "minStat": { "eq": 10 } },
      "resultText": "她笑出声，把贴纸按在你手背上。",
      "effects": { "stats": { "eq": 2 }, "affinity": { "lin_zhixia": 6 }, "setFlag": "ev_mid_012_done" }
    },
    {
      "id": "c2",
      "label": "假装没听见",
      "resultText": "她撇撇嘴，把贴纸收了回去。",
      "effects": { "affinity": { "lin_zhixia": -3 }, "setFlag": "ev_mid_012_done" }
    }
  ]
}
```

---

## 4. 编辑器界面与功能分期

### M0 · 只读浏览（0.5 天）

- 左侧列表：按**学段 / 角色 / 章节 / location** 过滤 + 搜索 id 与标题。
- 右侧详情：只读渲染（台词气泡、选项卡、条件与效果的表格化展示）。
- 统计条：当前 19 + 40 条事件、每个学段多少条、每个角色几章。
- **反向导入**：`tools/story-editor/export-ts.mjs` 用 `tsx` 动态 import 现有 `EVENTS` 与 `CHARACTER_ROUTE_EVENTS`，一次性写成 JSON —— 这样 M1 之前就有真实数据可编辑。

### M1 · 编辑核心（1.5 天）

- 台词序列：增删行、上下移、拖拽排序、说话人下拉（玩家/旁白/妈妈/爸爸/老师 + 全部 `CLASSMATES`）、mood 下拉（5 种，与 `game.ts:260` 对齐）、文本多行。
- 选项：增删、label/hint/resultText、拖拽排序。
- 事件元信息：title / stage / sceneTag / location / once / priority / unlockHint。
- 保存：写单文件 + 更新 `index.json`；覆盖前自动备份 `*.bak`；`Ctrl+S`、脏标记、离开提醒。

### M2 · 条件与效果可视化（1.5 天）

把 `ConditionSpec` 与 `EventEffects` 变成**表单**而不是 JSON：

| 面板 | 控件 |
| --- | --- |
| 条件 · 学段/回合 | 学段多选 + 最小/最大/精确回合数字 |
| 条件 · 数值门槛 | 智/情/体、压力、膨胀、金钱，各自输入框（留空 = 不限） |
| 条件 · 关系 | 角色多选 + 最低好感数值（从 `CLASSMATES` 拉） |
| 条件 · flag | `hasFlag` / `notFlag` 输入 + **已有 flag 的下拉建议**（扫描所有事件的 setFlag/clearFlag 生成） |
| 效果 · 学科 | 12 科清单（`SUBJECT_IDS`）+ 数值，或"全科 +N" |
| 效果 · 状态 | 动力/热情/心情/信任/精力/压力/体力…按 `EventEffects` 分组折叠 |
| 效果 · 关系与剧情 | affinity、setFlag、setRouteStage、setRelationMode、groupMessage、socialPost |

关键交互：**勾选式**——没勾的字段不写进 JSON，保证老事件不会被塞满 `undefined`。

### M3 · 预览与校验（1 天）

- **预览**：`npm run dev` 起着，编辑器右栏 iframe 打开 `http://localhost:5173/?preview=<eventId>`；运行时加一个 dev-only 分支：读 `?preview=` → 用 `stateFactory` 造一个最小 state → 直接 `pendingEventId = id` → 弹出 `AvgEventModal`。这样"改一句看一遍"从 3 分钟降到 3 秒。
- **校验报告**（每次保存/点校验）：
  1. `id` 全局唯一且与文件名一致；
  2. `speakerId` ∈ `player|narrator|mom|dad|teacher|CLASSMATES`;
  3. `routeCharacterId` 必须配 `routeChapter ∈ 1..5`，且两字段必须同时出现；
  4. `location` ∈ `LOCATION_IDS`；
  5. `effects` 的每个键都在 `EventEffects` 白名单内，数值范围合理（如 affinity −100..100）；
  6. flag 一致性：被 `hasFlag` 引用但从未被 `setFlag` 的 flag 给黄色警告；
  7. 死事件：`once: true` 且没有任何 `setFlag` 的重复事件 → 提示。
- 校验结果用列表 + 点击定位到字段。

---

## 5. 技术方案骨架

```
tools/story-editor/
  server.mjs          # node:http，静态托管 + /api/list /api/get /api/save /api/validate
  validate.mjs        # 复用 zod schema，供 CLI 与 server 共用
  schema.mjs          # zod 版 EventDef / ConditionSpec / EventEffects
  export-ts.mjs       # 一次性把现有 TS 数据导出成 content/events/*.json
  ui/                 # 编辑器前端（Vue 3 + 原生 fetch，不用路由库）
    index.html
    main.ts
    App.vue
```

- **零新增依赖**（服务端只用 `node:http` + `node:fs`；校验用 `zod` 一个包，与前端共用）。
- UI 复用项目现有的 `main.css` 变量与纸面语言，避免看起来像另一个产品。
- 端口固定 `4600`，启动脚本 `npm run editor`（写进 `package.json` 即可，不影响 `dev` / `build`）。

---

## 6. 里程碑与工作量

| 里程碑 | 内容 | 估时 | 交付物 |
| --- | --- | --- | --- |
| M0 | 只读浏览 + 从现有 TS 导出 JSON | 0.5 天 | `content/` 初始化、列表页 |
| M1 | 台词/选项/元信息编辑 + 保存 + 备份 | 1.5 天 | 能替代手写 TS |
| M2 | 条件与效果表单 + flag 建议 | 1.5 天 | 不再需要看 `types/game.ts` |
| M3 | 预览 iframe + 校验报告 | 1 天 | 改一句 3 秒见效 |
| 合计 | | **4.5 人日** | |

可选的 M4（各 0.5–1 天）：批量操作（改学段、批量加 flag）、内容统计看板、`endings.ts` / `socialFeed.ts` / `minigameBank.ts` 的同类编辑器。

---

## 7. 风险与对策

| 风险 | 影响 | 对策 |
| --- | --- | --- |
| JSON 迁移后丢掉类型保护 | 写错字段要到运行时才炸 | `content/` + zod 校验进 `npm run build` 前置 |
| 个人线 40 条事件结构参差 | 编辑器表单覆盖不全 | 先跑一遍"结构差异报告"，把可选字段列全再写表单 |
| 编辑器与运行时数据漂移 | 编辑器能存、游戏读不了 | 编辑器只写 `content/`，运行时只读 `content/`，**单一真源** |
| 中文内容被编辑器破坏编码 | 之前踩过 | 服务端固定 `utf8` 读写；保存后回读校验一次；`.bak` 保留最近 5 份 |
| 做成了半个引擎 | 工期爆炸 | 明确不做运行逻辑、不做数值计算、不做存档，只做"内容 → JSON" |

---

## 8. 验收标准

1. 新建一个带 3 个选项、含条件与效果的事件，**不打开任何 `.ts` 文件**就能完成并落盘。
2. 故意写错 `speakerId`、把 `routeChapter` 写成 6、把 `effects` 加个 `foo: 1`，保存时全部被拦下并指到具体字段。
3. 点"预览"能在 3 秒内看到这段剧情在 VN 弹窗里的实际样子。
4. 现有 59 条事件（19 主线 + 40 个人线）全部导出后，`npm run typecheck` 与 `npm run test` 仍为 0 错。
5. 编辑器目录不出现在 `dist/` 里，`npm run build` 体积不变。

---

## 9. 实现状态与调整（2026-12-16）

已按方案 C 落地到 `tools/story-editor/`，并全部接入 `content/` 单一真源：

- **数据迁移**：`content/events/*.json` 共 **68 个事件**（19 日常 + 9 主线 + 40 个人线）；`content/index.json` 记录分类排序；新增 `content/route-summaries.json` 保存 8 位角色的卷首与后日谈文本。`src/data/events.ts` / `storyMain.ts` / `characterRoutes.ts` 改为从 `content/` 读取（`src/data/contentEvents.ts` 通过 `import.meta.glob` 加载并分类）。
- **服务端**：`server.mjs` 仅使用 Node 内置模块，绑定 `127.0.0.1:4600`（`STORY_EDITOR_PORT` 可覆盖），提供读取、保存、删除、校验、全量校验与个人线文本保存接口；保存前校验失败不写盘，写入前备份旧版本到 `content/.backups/`（每项保留最近 10 份），写入后回读比对确认内容一致。
- **校验**：没有引入 zod，`validate.mjs` 用原生 JS 实现与 `EventDef` / `ConditionSpec` / `EventEffects` 对齐的规则（ID 唯一与格式、说话人白名单、个人线章节 1–5 且两字段成对、location/stage/属性/学科/角色枚举、effects 白名单与嵌套字段、条件字段与 flag 一致性警告、主线单句 ≤92 字为错误等），供服务端、CLI 与 `node:test` 共用。
- **前端**：`ui/` 为零构建 Vue 3 页面，直接复用 `node_modules/vue/dist/vue.esm-browser.prod.js`；不新增任何 npm 依赖。除 M0–M3 的计划功能外，还实现了：
  - JSON 源码模式与应用到表单；
  - 左侧按分类/学段/角色/地点筛选，搜索覆盖台词/选项/flag；
  - 个人线卷首与后日谈文本编辑页签；
  - 内置 VN 风格预览（复用项目背景图与立绘资源，但不依赖 5173 的 dev server 或 iframe）；
  - 自动校验（输入后 0.9s 防抖）、未保存提醒、`Ctrl+S`、另存为副本与丢弃草稿。
- **命令**：`npm run editor`（启动）、`npm run editor:validate`（全量校验 CLI）、`npm run editor:test`（校验器测试）。
- **验收**：手工/脚本验证了错误 `speakerId`、未知 `effects.foo`、`routeChapter=6` 均被 400 拦截且不破坏旧文件；新建、更新（生成备份）、删除、索引更新正常；无头 Chrome 验证了列表、主线章节载入、预览推进、JSON 视图、全量校验、个人线文本与新建保存流程。
