# 更新日志 / Changelog

本项目的所有重要改动都会记录在此文件中。
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [未发布] — 2026-12-15

**新增：图形化剧情 / 文本编辑器（2026-12-16）**

### 新增（Added）

- **图形化剧情 / 文本编辑器**：新增 `tools/story-editor/` 本地编辑器（零第三方依赖的 Node 服务 + 零构建 Vue 3 页面），`npm run editor` 启动后访问 `http://127.0.0.1:4600`。
  - 事件列表按分类（主线 / 日常节点 / 角色个人线）、学段、角色、地点筛选，搜索覆盖标题、id、台词、选项与 flag；顶部显示各分类数量。
  - 可视化编辑事件基本信息、触发条件 `condition`（学段/回合/属性/好感/flag 等）、台词序列（增删、上移下移、复制、说话人自动补全、92 字提示）、选项与 `effects`（数值/属性/状态/学科/好感/倾向/flag/消息/动态/关系模式等分组表单）。
  - 支持 JSON 源码视图（应用 JSON 到表单、复制/重置）、新建事件草稿、另存为副本、丢弃草稿、删除事件（先备份）。
  - 保存前服务端校验：拦截错误 `speakerId`、未知 `effects` 字段、`routeChapter` 越界或缺少配对、非法枚举/数值等，错误可定位到字段路径；同一规则可用于 `npm run editor:validate` 全量校验。
  - 每次保存/删除自动备份旧文件到 `content/.backups/`（每个事件保留最近 10 份，已加入 `.gitignore`）；保存后回读比对确保写入完整。
  - 内置 VN 风格剧情预览（逐句播放、场景标签、复用背景图与立绘、选项结果与效果摘要），不依赖 dev server 或 iframe。
  - “个人线文本”页签可编辑 8 位角色的路线标题、五幕章节名与四档 2030 后日谈文本（`content/route-summaries.json`）。
  - 新增 `npm run editor:test`（校验器 7 条 node:test 用例）。

### 变更（Changed）

- **剧情内容单一真源迁移到 JSON**：原 `src/data/events.ts`（19 个事件）、`src/data/storyMain.ts`（9 个主线章节）、`src/data/characterRoutes.ts`（40 个个人线事件 + 卷首/后日谈）全部导出为 `content/events/<id>.json` 共 68 个文件；分类与排序记在 `content/index.json`，卷首/后日谈记在 `content/route-summaries.json`。
- 新增 `src/data/contentEvents.ts` 通过 Vite `import.meta.glob` 加载并分类事件；`src/data/events.ts`、`src/data/storyMain.ts`、`src/data/characterRoutes.ts` 改为只做类型化转出，运行时行为与数据内容保持不变。
- `README.md` 新增编辑器使用说明与数据布局；`PROJECT_CHECKPOINT.md` 与 `docs/STORY_EDITOR_PLAN.md` 标记编辑器已交付并补充实现调整说明。

### 验证（Verified）

- `npm run typecheck`：0 错误。
- `npm run test`：10 个测试文件、54 条用例全部通过（6.21s）。
- `npm run build`：✓；`assets/index-BQRSLWGk.js` 584.05 kB、`assets/index-DO5U5pMa.css` 163.05 kB；`dist/` 中不含编辑器文件。
- `npm run build:single`：✓；`dist-single/index.html` 6,116,051 字节（约 5.83 MiB）。
- `npm run editor:test`：7/7 通过；`npm run editor:validate`：68 个事件，0 错误、8 个既有格式提示。
- 接口回归：错误 `speakerId` / 未知 `effects.foo` / `routeChapter=6` 均返回 400 且旧文件未被改写；新建、更新（生成备份）、删除与 `index.json` 同步正常。
- 无头 Chrome 交互回归：列表载入 68 个事件、主线第一章 27 句台词、预览推进、JSON 视图、全量校验、个人线文本表单与新建事件保存流程均通过。

**体验：UI 向《学生时代》原作靠拢（标题页 / 顶栏 / 手账 / AVG / 场景热点）**

### 变更（Changed）

- **标题页**：改用教室实景背景 + 木框墨绿黑板粉笔标题；主菜单收敛为四行留白项（新生入学 / 继续上次 / 时光档案馆 / 设置）；右上两枚纸片图标（档案馆 / 设置）；设置纸片收纳演出模式、毕业名人堂、重置本机存档与版本号；保留左下鸡哥巡校。移除旧宣传图式布局与多余 chrome，菜单加柔和暗晕、禁用项提升可读性。
- **主场景顶栏**：精简为「日期胶囊（年份 / 年龄 / 学段学期）+ 精力 + ¥零花钱 + 手账 / 信息 / 菜单」；把动力、热情、心情、信任、智力、情商、体魄、学业、倒计时与查分 / 小店 / 静音收进「信息」纸片弹层；菜单保留存档管理 / 切换动效 / 返回主菜单。
- **成长手账**：新增左侧 6 枚金属装订环与纸孔、右下翻角；窄屏（≤880px）隐藏装订环。
- **AVG 事件弹窗**：新增快捷条「隐藏对话 / 日志」（快捷键 `H` / `L`）；日志弹层展示已读台词，`Esc` 或点击空白关闭；减弱背景模糊与压暗，让场景保持可见；剧情演出期间隐藏主场景与顶栏，避免常驻立绘在背景里形成重影。保留原有打字机、选项与键盘操作。
- **场景热点**：在教学楼等场景里新增 4 个浮动行动图标（主动学习 / 完成作业 / 阶段复习 / 基础巩固，与右侧行动板同源），点击直接执行或打开学科选择；窄屏隐藏、支持 `prefers-reduced-motion`。
- **场景切换**：背景切换新增淡入缩放过渡；`GameIcon` 新增 `eye` / `eyeOff` 图标。

### 文档与进度（Docs）

- `PROJECT_CHECKPOINT.md`：更新当前里程碑与最新提交 `372c0df`；补齐 2026-12-15 UI 升级说明、四命令与构建/单文件实测数据、线上部署验证；重写第 3 节为按 P0/P1/P2 分级的下一步路线图（多立绘/表情差分 → 声音与设置 → 商店/手机/报纸/名人堂 → 预留女主/CG/卷二卷三 → 测试与编辑器）。
- `README.md`：同步当前版本与线上批次、界面新特性、当前内容进度、尚未完成清单与路线图入口。
- `docs/UI_GAP_VS_ORIGINAL.md`：顶部补充 2026-12-15 UI 进展与“仍待处理”清单，避免继续把已解决项按旧基线引用。

### 验证（Verified）

- `vue-tsc --noEmit`：0 错误；`vitest run`：10 个文件 54 条用例全通过（5.16s）；`vite build`：✓ 3.84s，`index-zlfy4uMM.js` 587.84 kB（gzip 208.38 kB）、`index-DO5U5pMa.css` 166.96 kB（gzip 30.96 kB）。
- `vite build`（singlefile）：✓ 6.29s，`dist-single/index.html` 6,105,824 字节（约 5.82 MiB）。
- 无头 Edge 逐屏截图复核（1440×900）：标题 / 设置 / 开场 AVG / 日志 / 隐藏对话 / 主场景 / 信息弹层 / 手账 / 手机 / 地图 / 商店 / 菜单；热点点击「主动学习」可打开学科选择器，点击「完成作业」可执行并弹出结果 toast。
- 推送 `372c0df` 后 GitHub Pages 工作流成功，线上 https://gx6zm.github.io/student-age-2030/ 已更新为 `assets/index-Cr8oVbGR.js` / `index-C0rSmg4h.css`，并确认新包包含「隐藏对话 / 对话日志 / 场景热点 / 成长状态 / 重置本机存档 / 主动学习」等本轮文案。
- 仍待后续：多立绘与说话者高亮、立绘表情差分、BGM/环境音、商店木货架与手机拟物、报纸/名人堂/设置引导、CG 正式画稿与占位角色正式化。

**修复：卷一三条「死线」章节可正常触发**

### 修复（Fixed）

- **三章关系回改回自动触发**：`story_e1_ch04_marbles` / `story_e1_ch06_piano` / `story_e1_ch08_sticker` 原先挂 `routeCharacterId` 被自动事件池排除，且好感门槛在小学阶段不可达（陈燃、温宁首次登场在初中/高中）。现移除 `routeCharacterId` 与好感门槛，改为纯学段窗口：第 7–8 / 8–10 / 11–12 回合；解锁提示同步改为学段与时间描述。
- **自动事件接续排队**：抽出 `getEligibleAutoEvents` 统一自动事件池；主线章节结算后，若本回合还有可触发的自动事件（如第 7 回合接第五章、第 11 回合接毕业事件），立即排入待播放队列，避免普通事件被主线章节挤掉。
- **结果**：小学 12 回合内卷一 9 章按 1→9 顺序全部触发，原有 4 个小学普通事件也保留；按本轮要求未新增 78 回合模拟测试。

### 验证（Verified）

- `vitest run`：9 个文件 44 条用例全通过（`storyMain` 18 条：更新三章触发断言，新增第 7 回合 ch04→ch05 接续断言）。
- `vue-tsc --noEmit`：0 错误。

**修复：存档可靠性与占位告白漏洞**

### 修复（Fixed）

- **自动存档补漏**：`useGameStore` 中送礼物、买装备/消耗品、切地点偶遇、开启个人剧情、点赞/评论/已读消息/领红包、刷新成就、切换策略、进入考场、关闭表白等此前只改内存不进 `auto` 存档的动作全部补上落盘；新增 `enterExam()` 与 `closeConfession()`，消除组件直接改 `store.state` 的两处入口。`runExam` 仍故意不在结果页前落盘，刷新后回到考场重做，避免重复记分。
- **旧存档迁移加固**：`migrateSaveState` 补全 40+ 个旧版缺失字段；清除无效的 `pendingExamTurn` / `pendingEventId` / `pendingSubjectSelect` / `pendingConfessionId`，旧档不再卡在空事件、空考试或选科弹窗；`subjectSelection` 缺失时回退默认 3+1+2，避免第 44 回合后 `getActiveSubjectsForTurn` 崩溃；占位角色残留的 `romance` 一律降为 `bestie` 并清理占位表白 CG；`saveToSlot` / `deleteSlot` / `importSaveJson` 对存储异常与损坏 JSON 返回失败/中文错误提示，不再抛未捕获异常。
- **占位告白漏洞封堵**：`attemptConfession` 对 `isPlaceholder` 角色直接拒绝且不扣心情/信任；事件 `promptConfessionId` 与 `setRelationMode: romance` 不再把占位角色设为恋爱对象；`getRomancePartnerId` 与结局候选过滤占位角色；地点菜单隐藏占位表白、旧存档/跨周目 CG 记录同步清理。

### 验证（Verified）

- 新增 `src/engine/__tests__/saveReliability.test.ts`（10 条：旧档迁移、缺字段、选科/考试/事件挂起态、导入导出、存储失败、占位告白与 CG 清理、清空全部存档并保留跨周目档案）。
- `vitest run`：10 个文件 54 条用例全通过；`vue-tsc --noEmit`：0 错误。

**体验：精简个人线进度提示、补全重置/覆盖确认与版本文档同步**

### 变更（Changed）

- **移除「个人剧情 1/5」类提示**：AVG 事件弹窗去掉「专属个人线 · 第 N/5 幕」tape 标签；校园手账羁绊页去掉「剧情进度 N/5」数字与进度条；毕业结局后日谈去掉「剧情 N/5」；保留「下一幕」「开启第 N 幕」等入口文案。
- **新游戏覆盖确认**：标题页存在自动存档时，点击「新生入学」先弹出确认，明确提示会覆盖自动存档且手动位 1–3 不受影响；确认后才进入入学卡。
- **重置本机存档**：标题页主菜单与存档面板均新增「清空本机存档」；二次确认后调用 `clearAllSaves()` 清空自动与手动存档位（保留 `MetaProfile` 跨周目档案与荣誉/CG 记录）。
- **存档面板二次确认**：覆盖已有存档、读取非当前存档、删除存档均改为先弹窗确认；存储失败时给出明确提示。
- **欢迎 toast 届别修正**：新游戏欢迎语由 `${birthYear} 届` 改为 `${birthYear + 18} 届`（2030 届显示 2030，2029 届显示 2029）。

### 文档与版本（Docs）

- `TitleScreen.vue` 改为从 `package.json` 读取版本号，避免标题页版本与包版本漂移；`package-lock.json` 根版本由 `0.2.0` 同步为 `0.3.5`。
- `README.md` 增加「当前内容进度（v0.3.5）」、默认 2030 届/可选 2029 届、占位角色说明、默认标准动效与目录指引更新。
- `PROJECT_CHECKPOINT.md` 更新至 v0.3.5（含 2026-12-15 未发布修复）：新测试/构建计数、13 张背景、17 张立绘、存档增强、占位角色状态与待办清单；78 回合数值表标注为 v0.3.1 历史基线。
- `docs/UI_GAP_VS_ORIGINAL.md` 顶部增加版本说明与计数校正（6 档大学 + 8 专业组 + 8 职业、12 成就、10 书 + 10 珍视物、40 幕 = 20 完整 + 20 占位等），避免 v0.3.3 基线计数继续误导。

### 验证（Verified）

- 新增 `clearAllSaves` 清空与跨周目档案保留用例：`saveReliability.test.ts` 由 9 条增至 10 条。
- `vitest run`：10 个文件 54 条用例全通过（5.25s）。
- `vue-tsc --noEmit`：0 错误。
- `vite build`：✓ 3.42s；`index-DDL2cEiW.js` 574.82 kB（gzip 203.66 kB）、CSS 151.43 kB（gzip 27.89 kB）。
- `vite build`（singlefile）：✓ 3.98s；`dist-single/index.html` 6,380.80 kB（gzip 4,384.33 kB，6,380,796 字节）。

## [0.3.5] — 2026-12-12

**卷一 9 章全部落地**：把小说卷一（小学 2018–2024）一次切成 9 个可跑事件、34 个场景、148 句台词、18 个选项。世界线按回合卡点，关系线按「学段窗口 + 好感门槛」放行，末章双岔 A 路要心动、B 路永远可选。

### 新增（Added）

- **卷一事件**：`src/data/storyMain.ts` 的 `STORY_EVENTS` 从 1 章扩到 9 章——①掉在地上的五毛硬币（回合 1）②碰一碰的红表带（回合 3）③屏幕那头的算术声（回合 4）④玻璃罐里的彩色弹珠（陈燃线，好感 ≥ 25）⑤空了一半的四点半教室（回合 7）⑥阁楼上的旧电子琴（温宁线，好感 ≥ 20）⑦少了一箱货的账本（回合 10）⑧退色的星星贴纸（林知夏线，好感 ≥ 45）⑨同学录与没递出的合影（回合 12，双岔）。
- **两套触发**：世界线用 `condition.exactTurn`（1/3/4/7/10/12）；关系线用 `condition: { stage:'elementary', minTurn, maxTurn, minAffinity }` + `routeCharacterId` + `unlockHint`，好感不到就不进池、过了最晚窗口自然错过。
- **双岔结局**：第九章 `ch09_chase_her` 要求林知夏好感 ≥ 60（心动）才出现，成功后写入 `setFlag: 'vol1_photo_given'`；`ch09_keep_photo` 无门槛，写入 `vol1_photo_kept`，供卷二回收。
- **新手期铺垫**：第二章写入 `setFlag: 'vol1_has_watch'`（买了手表）；各章结算只动 `stats / vitals / money / affinity / parentBond / setFlag`，单次好感增量 3–8、花钱 ≤ 20，避免打乱数值曲线。

### 变更（Changed）

- **预留角色出场**：许桃、温宁在事件里先用 `speakerId: 'heroine_3'` / `'heroine_5'` + 明确的 `speakerName` 出场；`src/data/characters.ts` 里的占位名（「待定女角色 ③/④/⑤/⑥」）本次**未改**——改名会牵动个人线文本、首次登场学段与存档，留作单独一步。
- **Vite watcher**：`vite.config.ts` 的 `server.watch.ignored` 补 `**/*~RF*.TMP`、`**/*.TMP`，修掉工具写入临时文件时 dev server 报 `EBUSY: resource busy or locked` 退出的问题。

### 验证（Verified）

- `vitest run`：9 个文件 43 条用例全通过（storyMain 由 9 条扩到 17 条：章数/回合卡点/关系线门槛/场次上限/单句 ≤92 字/说话人白名单/双岔门槛/结算安全）。
- `vue-tsc --noEmit`：0 错误。
- `vite build`：✓ 3.29s。
- `_ui-tools/compile-check.mjs`：26/26 模块编译通过（无浏览器）。

## [0.3.4] — 2026-12-12

**剧情分场样板**：把小说稿落成能跑的游戏事件——一章＝一个事件，内部按「地点 + 时间」切成 3–6 场，AVG 界面顶部的场景标签随台词逐场切换，开头自动播序章。第一章「掉在地上的五毛硬币」作为端到端样板。

### 新增（Added）

- **分场字段**：`src/types/game.ts` 的 `DialogueLine` 增加可选 `scene`；`src/ui/sceneLabel.ts` 新增 `resolveSceneLabel()`，按当前台词往回找最近一个带 `scene` 的句子，整章第一句之前退回事件的 `sceneTag`（避免每场结束后标签闪回首场）。
- **第一章样板**：新增 `src/data/storyMain.ts`，导出 `STORY_EVENTS`（第一章：老街小卖部门口 → 河堤路口石墩 → 一（2）班教室 → 课间，27 句）与 `OPENING_EVENT_ID`；两个选项 `ch01_treat_icebar`（花钱请冰棍，好感 +8 / 心情 +6）与 `ch01_keep_money`（攥着不花，好感 +3 / 自律 +2）。
- **序章推送**：`useGameStore.startNewGame()` 建完档即把 `OPENING_EVENT_ID` 写进 `pendingEventId`（回合 1 落在“回合推进后才判事件”的窗口外，只能手动推），自动存档里也带上，读档继续播。
- **事件池**：`src/engine/turnEngine.ts` 的 `ALL_EVENTS` 追加 `...STORY_EVENTS`；普通事件仍按 `priority` 取最高的一个。
- **测试**：新增 `src/engine/__tests__/storyMain.test.ts`（9 条）——场次顺序、单句 ≤ 92 字、说话人白名单、场景标签逐场切换/句子沿用、回合 1 可触发且第 2 回合不再进池、两个选项的结算数值。

### 文档（Docs）

- 新增 `docs/STORY_FORMAT.md`：小说章 → 游戏事件的切分约定（数据形状、单句长度、选项与结算、世界线/关系线两套触发、切一章的五步流程、自检清单）。

### 验证（Verified）

- `vitest run`：9 个文件 35 条用例全通过（新增 9 条）。
- `vue-tsc --noEmit`：0 错误。
- `vite build`：✓ 3.80s。
- 无浏览器验收：场景标签解析、触发与结算由单元测试覆盖；另用 SSR 渲染真实 store 走「新开局 → 序章弹出」，断言场景标签 / 标题 / 名牌 / 对话框 14 条（不启动截图进程）。

## [0.3.3] — 2026-12-12

**小屏遮挡修复**：窗口调小后立绘会压到「下一回合 / 手表 / 地点胶囊」和右侧行动按钮上，点击也会被吃掉。这次让立绘随视口缩放，并把剧场的图层顺序、点击穿透一并理顺。只动场景页表现层，玩法 / 数值 / 存档不变。

### 修复（Fixed）

- **立绘尺寸写死**：`LocationSceneView.vue` 里主角 272 / 同学 248 / 访客 252 是常量，窗口一小就溢出舞台。改为按视口计算的 `spriteScale`（夹在 `0.52–1`）乘以基准值，得到 `heroSize / npcSize / guestSize`；宽度基准会区分两种布局（>1020px 扣掉常驻的 286px 行动面板，≤1020px 面板已下移、不再占宽），同时受可用高度约束（留出顶栏与 HUD 的安全区）。按公式推算的档位：≥1152×648 仍是原尺寸 272；1024×640 → 0.75（主角 203）；900×600 → 0.67（181）；390×844 → 下限 0.52（141）。
- **图层顺序**：舞台本身是 `position: relative` 的定位元素，非定位的底部 HUD 按 CSS 绘制顺序反而排在它下面，于是溢出的人物画在了按钮之上。给 `.action-panel` 补 `z-index: 30`、`.scene-bottom` 补 `z-index: 40`，HUD 与行动面板永远压在人物之上。
- **点击穿透兜底**：`.characters-stage` 设 `pointer-events: none`，只让 `.npc-col / .npc-sprite-btn / .npc-menu` 重新接管事件 —— 即使人物视觉上还探过来，按钮也一定点得动。

### 变更（Changed）

- 新增「小屏守则」媒体查询：`max-height: 820px` 收窄立绘间距与气泡尺寸；`max-width: 1020px` 舞台改为居中收底；`max-width: 760px` 舞台 `overflow: hidden` 兜底（宁可裁掉一点衣角，也不许盖住 HUD），气泡收到 208px，HUD 改为居中排列。
- 复核了剧情弹窗 `AvgEventModal.vue`：`.vn-dialogue-zone` 自带 `z-index: 3`，台词框本来就在立绘之上，无需改动。

### 验证（Verified）

- `vue-tsc --noEmit`：0 错误
- `vitest run`：8 文件 / 26 用例全通过
- `vite build`：通过
- `_ui-tools/compile-check.mjs`：26/26 模块编译通过
- 视口档位模拟（1920×1080 / 1440×900 / 1366×768 / 1280×720 / 1152×648 / 1024×640 / 900×600 / 820×620 / 768×1024 / 390×844）：立绘尺寸单调收缩、无跳变，最小不低于 141px

### 文档（Docs）

- 新增 `docs/UI_GAP_VS_ORIGINAL.md`：**《学生时代》原作 vs 本项目的体验差距全量对照**。基于对 Steam 版安装目录的逆向取证（`data.unity3d` 6352 objects、`cfgs_assets_*` **303 张配置表**、`action_*`/`study_*` SpriteAtlas 52+67 张、`fonts_assets_*` 8 个字体、18 个 UI prefab bundle）+ 8 张实机截图，逐屏给出「原作证据 → 我们现在的实现 → 差距分级（P0/P1/P2）」，并附内容体量对照表（行动 246 vs 23、事件 677 vs 19、台词 68MB vs 6KB、结局碎片 1028 vs 26 档、新闻 183 vs 0、教程 314 步 vs 0、快捷键 46 vs 1…）、原作 UI 材质原件清单。
- 该文档**只陈述事实对照，不含改法、建议、排期与验收标准**（按反馈删除了全部「改法 / 验收」段落、优先级工时表与"不要做的事"章节，正文由 743 行降至 559 行）。
- 章节 3.16 / 3.17 专门补了两处之前漏掉的大项：**NPC 阵容**（原作 `PersonCfg` 380 人 —— 路人 193 / 普通 46 / 次要 36 / 主要 11，含 `#319 小卖部老板`、`#325 书店老板`、`#341 李校长`、各科老师 12 人，131 人有立绘、266 人有两套；本项目只有 8 个同学对象、无店主/老师/路人实体）与**立绘表情差分**（原作 `PersonFaceCfg` 28 种情绪 × 20 个角色位 ≈ 560 个表情映射、帧号 0–7、13 个 `fat` 体型差分；本项目 17 张静态立绘，`mood` 只改角标文字）。
- 该文档只做分析不含实现，执行侧（Gemini）可按节取用；同时把原文里的若干数字改成实测值（事件 19、结局 26 大学档 + 8 职业结局、书籍 21、成就定义 14、个人线 40 个事件 / 219 行台词、组件 23 / 数据 17 / 引擎 10 个文件）。
- 新增 `docs/CHARACTER_CARDS.md`：**立绘跑图规格书**，排版为"**左侧贴现有立绘、右侧写人设与 prompt**"的卡片（HTML `<table>`，图片走 `../src/assets/art/sprites/*.webp` 相对路径，GitHub 与 VSCode 预览可直接显示）。覆盖现有 11 个有立绘的角色（玩家双性别 × 3 学段、林知夏 × 3、苏晚晴 1、陆沉舟 × 2、陈燃 × 2、妈妈/爸爸/老师各 1，共 17 张 webp）：身份与人设（取自 `characters.ts` 的 `bioByStage` / `roleTag` / 专长 / 送礼偏好）、现有立绘文件名与尺寸、外观记忆点（星星发夹、红领巾、酒红领结、黑框眼镜、运动发带、耳机…）、可直接复制的中英混合 prompt 片段，并给出统一规格（832×1216、七分身、透明底、暖调赛璐璐）、命名落盘约定（`{charId}_{stage}_{mood}.webp`，mood 与 `game.ts:260` 的 5 种对齐）与跑图清单（P0 40 张 / 全量 92 张）。4 个预留女角色按现有 `appearance` 字段给出可跑草案。
- 新增 **PNG 版角色卡** `docs/cards/`（13 张 1320×734~1056 的单卡 + 2190×4533 总览 `all-cards.png`，合计 1.5MB）：左列立绘（三学段并排、按可用宽度自适应缩放并垂直居中、图下标注真实像素）、右列人设与外观记忆点；按角色给左侧强调色条与 `角色卡 NN` 编号。生成器 `tools/cards/render_cards.py`（纯 Pillow，零依赖新增）**直接从 `docs/CHARACTER_CARDS.md` 解析**（`<table>` 里的 `<div>/<ul>`），不重复维护文案；含中英混排折行（英文单词不截断、CJK 逐字折行）、双字体回退（Consolas + 微软雅黑）、256 色量化压到单卡约 100KB。改完文案执行 `python tools/cards/render_cards.py --sheet` 即重出。
- **卡面不带 prompt**（按反馈）：13 段英文 prompt 从 `docs/CHARACTER_CARDS.md` 与 PNG 中移除，原文归档到 `docs/CHARACTER_PROMPTS.md`（含 13 个卡片标题，需要重跑时从那里取）；`docs/CHARACTER_CARDS.md` §0 里的公共正向尾缀 / 负向词两段一并删除，§10 的"锁参数"改为不依赖 prompt 的表述。
- 新增 `docs/ICON_REVIEW.md`：**第一批 32 枚 UI 图标验收记录**。素材来自 `Desktop/myicon` 的 4 张拼版（2048×2048 ×2、2880×1440、2496×1664），切片脚本 `_ui-tools/slice_icons.py`（四角取背景色去底 → alpha 裁边 → 补正方形 → 512）。结论：32/32 齐全且顺序与 `obj-*` 命名对齐、透明底与居中全部正确；48px 下 26 张一眼可辨、3 张偏轻（cert/general/notebook）、1 张偏弱（sports 口哨）、2 张不成立（club 旗杆、phone 奶油机身在奶白底上消失）；系统性问题 3 条（视觉重量 36%–86% 不齐、描边实测 1.6% 远低于规格 8%、浅色物件与奶油底同色）。附逐张判定表与 UI 侧兜底方案（统一 `.item-icon` 纸片底可救浅色件，未改代码）。
- **32 枚物件图标原地换图**：`src/assets/icons/obj-*.png` 全部用新一批切片覆盖（同名、256px、256 色量化），**1.74MB → 0.30MB（−83%）**。链路未改一行代码——仍是 `src/ui/iconAssets.ts` + `UiIcon.vue`，在 `TopHeader`(6) / `LocationSceneView`(3) / `GrowthNotebookModal`(1) / `ScoreAppModal`(1) 生效；缺图仍回退 `GameIcon`。`vue-tsc --noEmit` exit 0、`vite build` 通过，dist 32 张全部打包（`obj-club` 3.4KB 低于内联阈值，进 JS 不落独立文件）。中途新增的并行模块 `src/assets/ui/icons/` 与 3 处组件改动已撤回，避免两套系统并存。
- 新增 `docs/原作文字拆解.md`：**原作文本的定性 + 定量拆解**，用于给续写/移植定标准。数据面基于 `TalkCfg` 全量 **88,748 句**（旁白 36.7%、主角 22,589 句且有 10.3% 是 ≤3 字应答、完全重复句 19,980 条、选择点约 700 处、男女双视角同位置正文相同率 37.1%），结论是"生活流极强、戏剧流偏弱"（考据 8.5 / 人物 8 / 结构 6.5 / 文笔 7，综合 7.5）。分五块展开并逐条附台词 id：**人物声音**（爸爸 `310104006`、肖清雅 `320201029`、薛诗蕾 `320102039`、主角 `311228129`，判据是"遮住名字能认出是谁"）、**细节密度**（辣条算术 `310102005`、绿皮火车 vs 高铁 `320291012`、10086「回 999 办理」、K 圈六种网络语体、改名真事 `袁农神/杨立伟/刀狼`）、**情绪推进**（生日段用魔法糖果与摩天轮"证人"替代告白 vs 节日打卡升温）、**结构兑现**（选项真分叉 `32020101/32020102`、罚抄一百遍 `320201020` 在两个场景内兑现代价）、**反面清单**（旁白润滑剂/定性盖章句/抽象名词替代动作/主角应答填充等 6 条症状 + 替代写法）。收尾给 10 条可勾选的写作清单和 3 个可套用模板。
- 新增 `tools/story-export/`：**原作剧情文本导出脚本归档**（`dump_cfgs.py` 用 UnityPy 把 303 张配置表 JSON 化 → `export_story.py` 用并查集分片 + DFS 还原场景）。脚本按 9 位 id 规则（`31/32xx` 男生版、`71/72xx` 女生版、第 5 位是角色线槽位）还原出 `00_全量台词.tsv` / 278 条剧情线 / 两条个人线 / 选项表 / 其他文本，本次产出 302 个文件 17.4MB。路径改为可用 `SA_AA` / `SA_CFG` / `SA_OUT` 环境变量覆盖，附 `README.md` 说明链路、规则与已知限制（含 UnityPy 读 `data.unity3d` 贴图报 `Expected to read 144 bytes, but only read 120 bytes` 的绕行方案）。
- 新增 `docs/STORY_EDITOR_PLAN.md`：**剧情编辑器规划（仅方案，未实现）**。核对现状（`events.ts:3` 19 个主线事件、`characterRoutes.ts:13/128` 8 条个人线 40 个事件 219 行台词、`turnEngine.ts:87` 合并、`types/game.ts:320` 的 `EventDef` 与 30 个字段的 `EventEffects`），给出三种形态选型与推荐方案（`tools/story-editor/` 本地 Node 小服务 + 浏览器 UI + `content/*.json` 单一真源，零新增运行时依赖）、数据模型示例、M0–M3 分期（M0 只读导出 → M1 台词/选项 → M2 条件与效果表单 → M3 iframe 预览 + 校验报告）、4.5 人日估算、风险与 5 条验收标准。

---

## [0.3.2] — 2026-12-12

**手绘物件图标接入**：给行动面板、六城区、学科卡、查分账页与顶栏按钮换上自己画的教材插画风图标（32 张 `obj-*`），线性图标退居兜底。只动表现层，玩法 / 数值 / 存档结构不变。

### 新增（Added）

- `src/assets/icons/`：32 张自绘图标（透明底、去边补正方形、统一 256×256），分三组 —— 学科 17（语文 / 数学 / 英语 / 物理 / 化学 / 生物 / 政治 / 历史 / 地理 / 信息 / 体育 / 音乐 / 美术 / 心理 / 综合 / 考试 / 手账 / 荣誉，其中「考试 / 手账 / 荣誉」同时当系统图标用）、系统 8（零花钱 / 地图 / 菜单 / 存档 / 证书 / 志愿表 / 毕业 / 设备）、地点 6（学校 / 操场 / 图书馆 / 社团 / 商业街 / 家里）。
- `src/ui/iconAssets.ts`：图标表 + 三张语义映射（行动 23 条、地点 6 条、学科 11 条），导出 `actionIcon()` / `locationIcon()` / `subjectIcon()` / `objIcon()`；学科 `pe → sports`、`general → general` 单独覆写。
- `src/components/UiIcon.vue`：手绘图标 + `GameIcon` 兜底。`chip` 模式给图标套一枚纸片底托（`#fffaf0 → #eeddbd` 径向渐变 + `#d8b98a` 描边 + 内亮线）—— 既拉平各图标的视觉体量（填充率实测 0.20–0.48 差 2.4 倍），也把白色物件从奶油纸背景上托起来。
- `ICON_PROMPTS.md` / `ICON_PROMPTS_OBJECTS.md` / `ICON_PROMPTS_CHARACTER.md`：出图提示词与规范（物品走拼版、4 张拼版的 `--names` 顺序表、角色必须逐张 image-to-image）。
- 配套工具（仓库外 `_ui-tools/`）：`slice_sheet.py` 拼版切图（等分切 → alpha 去边 → 补正方形 → 统一缩放，空格子会 WARN 提示压格）、`review_icons.py` 切图 + 边缘检测、`preview_icons.py` 48 / 64 / 96 三档验收预览、`icon-map-check.mjs` 映射覆盖自检。

### 接入（Changed）

- **场景页** `LocationSceneView.vue`：行动面板每个行动左侧 20px 带底托图标（学习类走学科图标，其余走系统 / 地点语义）；学科点选器每行 16px 学科图标；底部地点胶囊条每颗 15px 地点图标。
- **小城地图** `CityMapView.vue`：纸片标签上的彩色圆点换成 24px 地点图标。
- **手账** `GrowthNotebookModal.vue`：标题换 22px 书本图标；学业页每张学科卡左上 18px 带底托学科图标。
- **查分档案** `ScoreAppModal.vue`：科目账页行首纯色圆点换成 17px 学科图标，赋分角标保留。
- **顶栏** `TopHeader.vue`：零花钱 / 手账 / 查分 / 小店 / 存档 / 返回主菜单换成对应手绘图标。
- `main.css` 新增 `.ui-icon-img` / `.ui-icon-chip` 两个全局原语。

### 已知（Known）

- 「社团」（旗杆太细，48px 几乎淹没）与「设备」（空心手机对比度低）是自评偏弱的两张，接口已就绪，替换同名文件即生效。
- 图标实际线宽约为物件的 2%（提示词里写的是画布 8%，被模型理解成整张拼版的线宽），**40px 以下细节会丢**，界面里统一按 ≥16px 使用；下一批重画时已把要求改成「物件最大宽度的 6%、内部细节不超过 5 条」。

### 验证（Verified）

- `vue-tsc --noEmit`：0 错误
- `vitest run`：8 文件 / 26 用例全通过
- `vite build`：4.10s 通过，`dist/assets` 正确产出 32 张 `obj-*`
- `_ui-tools/icon-map-check.mjs`：23 项行动 + 6 个地点 + 11 个学科共 40 条映射全部命中素材，0 缺失
- `_ui-tools/compile-check.mjs`：26/26 模块编译通过
- 拼版验收：逐格边缘检测无压格（最小留白 ≥2px）、32/32 透明底、无多余文字；48px 档 24 张直接通过、6 张偏弱、2 张建议重画

---

## [0.3.1] — 2026-12-12

**UI 视觉重制**：整体界面从"米色卡片风"重做为《学生时代》风格的 **奶油纸面 + 木纹描边 + 胶带标签 + 书法标题 + 场景化 HUD**。本次只动表现层，**没有修改任何玩法、数值、存档结构或剧情文本**。

### 重制（Changed）

- **全局设计系统**：`src/styles/main.css` 全量重写（837 行）
  - 新增设计令牌：纸面色阶、木纹描边、胶带、琥珀/玫瑰强调色、学段主题色（小学橙 / 初中蓝 / 高中靛）、书法字体栈。
  - 新增可复用原语：`.modal-panel`、`.tape-label`、`.icon-square`、`.btn-scene`、`.hud-chip`、`.res-chip`、`.attr-mark`、`.progress-track`、`.vn-box`（视觉小说对话框）、`.choice-chip`、`.divider-dash` 等。
  - 旧类名全部保留兜底，保证未被改到的组件不塌陷。
- **标题页** `TitleScreen.vue`
  - 场景化主菜单：书法「学生时代」+ `SCHOOL DAYS` 副标 + 竖排五项（新生入学 / 继续上次 / 时光档案馆 / 毕业名人堂 / 切换动效），配暗场径向渐变与落叶。
  - 「新生入学」改为两步向导：拍立得选性别（蓝 / 粉相纸 + 胶带）→ 难度 / 家庭氛围 / 可折叠天赋 → 开始游戏；姓名、届别、学段预览同屏可见。
  - 时光档案馆、毕业名人堂改为带胶带标签的纸面弹窗。
- **顶栏 HUD** `TopHeader.vue`
  - 改为浮在场景上的胶囊条：日期 / 年级学期 / 回合数、精力条、距小升初回合数、动力·热情·心情·信任四枚资源胶囊、智·情·体属性角标与学业排名、零花钱、手账入口（未读角标）、查分 / 小店 / 静音、菜单。
  - 心情偏低时胶囊自动转警示色。
- **场景页** `LocationSceneView.vue`
  - 主角 / 同班 / 家长老师立绘居中成组，带地面投影、胶囊名牌、点击后的互动浮层（聊天 / 吃饭 / 送礼 / 表白）。
  - 右侧行动面板改为"可做的事"卡片：图标 + 标题 + 一句说明 + 右侧消耗角标；课堂提问、任务卡（进入考场 / 回答提问）常驻左上。
  - 底部改为三段式：左侧玩家卡（圆头像 + 智 / 情 / 体三条带数值的属性条 + 学业段位）、中部地点胶囊条与小城地图入口、右侧设备入口与琥珀色「下一回合」。
- **剧情结算卡** `App.vue`：套用胶带标题 + 纸面正文 + 标签行 + 底部提示，不再吞掉 `resultText` 的排版细节。
- **手账** `GrowthNotebookModal.vue`：土黄色"文件夹标签页"（档案 / 学业 / 构筑 / 羁绊 / 书架 / 画廊 / 手账，选中页压住内容区顶边），内容改为纸面卡 + 木纹边 + 左侧装订虚线，页内滚动、底部固定「合上手账」；`RankTrendChart.vue` 与 `SubjectRadarChart.vue` 改为暖色虚线网格 + 蓝主色折线 / 雷达 + 橙点奶白描边，与纸面对齐。
- **查分档案** `ScoreAppModal.vue`：卷宗抬头 + 编号 + 学年徽章，大号总分书法体 + 纸面红圆章（待进 / 合格 / 良好 / 优秀），科目账页六行、涨绿跌红与水分数角标，雷达 / 排名走势 / 班主任诊断并排；空档案给出「待考」占位纸片。
- **考场棋盘** `ExamBoardGame.vue`：5×5 纸面考卷格，顶部四张状态卡（剩余思路 / 考场得分 / 同科连击 / 预期加成）+ 进度条，压轴真题改为皇冠卡与选项胶囊，右下交卷；点击与键盘行为保持原样。
- **选科登记** `SubjectSelectModal.vue`：胶带抬头 + 分班红印章，首选 / 再选卡片带科目色点、掌握度进度条与打勾角标，下方组合档案联动显示覆盖率与竞争度。
- **剧情视觉小说** `AvgEventModal.vue`：全屏暗场 + 场景化构图，居中偏下立绘（360px）配地面投影与暖光晕，底部半透明奶油纸对话框、左上名牌（旁白弱化）、右上「剧情 n/N」、右下「点击继续 · 空格 / 点选回应 · 1–N」，选项竖排胶囊。
- **表白** `ConfessionModal.vue`：暖粉信纸（玫瑰棕描边 + 内亮环），左侧拍立得立绘，右侧成功率大数字 + 进度条 + 代价胶囊与 win/lose 结果条，主按钮玫瑰色系。
- **荣誉证书** `AchievementRewardModal.vue`：金色双线内框 + 四角金饰 + 壹 / 贰 / 叁 金印与「成长见证」斜章，人生观分支改为两列信条卡。
- **找错小游戏** `AiSpotErrorModal.vue`：放大镜纸面，大号计时胶囊（≤10s 转红）、推理样本卡、四个步骤按钮（对绿错红）、结论与错因解析框。
- **小店** `ShopModal.vue`：分类标签页 + 旋转价签（`.price-ticket`）+ 货架购买按钮，礼品卡带赠礼对象胶囊，余额与「营业中」常驻标题右侧。
- **存读档** `SaveLoadModal.vue`：2×2 书签卡（左侧书签带 + 色条 + 双细线），自动 / 当前进度贴小胶带，JSON 备份区改为虚线纸面输入框。
- **父母对话 / 家庭议事** `ParentsModal.vue`、`NegotiationModal.vue`：立绘台 + 默契进度卡 + 视觉小说式对白；议事页比分条、出牌卡与技能胶囊、结果胶带与对战日志。
- **设备抽屉** `DeviceCompanion.vue`：394px 深色机身 + 浅色屏幕，顶部状态条（信号 / 刘海 / 电量 / 回合），三段式标签页与底部手势条。
- **小城地图** `CityMapView.vue`：木纹外框包住全图，地点改为纸片标签 + 圆点（悬停上浮微旋、副标题展开），当前地点贴琥珀「我在」胶带，在场同学头像叠排，底部「当前所在」导览条。
- **结局与志愿** `EndingModal.vue`：志愿阶段是毕业照白边相纸 + 红章分数 + 六志愿表（虚线内框、序号、悬停抬起）；结局阶段是录取通知书（金框双线、「录 取 通 知」宽字距）+ 生涯胶囊 + 尾声纸卡 + 同学去向 + 三个数据印章 + 排名走势。
- **头像组件** `CharacterAvatar.vue`：心情贴纸改为暖色描边 + 轻旋转，补齐"惊讶"配色。
- **原版素材对齐**（对着原版游戏截图再校一轮，底图改为从原版资源包解出的位图）
  - 弹窗与纸卡不再用 CSS 描边模拟，改**位图九宫格**：`.modal-panel` 铺 `panel-frame`（木边 + 米色纸面 + 左下折角，slice `34` + `fill`），`.paper-panel` 铺 `sheet-card`（金色细边 + 底层露出的青蓝纸，slice `26` + `fill`）；圆角收到 3px，恢复原版“方角纸片”而不是圆角卡片。
  - `.card` / `.notebook-card` / `.glass-card` / `.paper-texture` / `.res-chip` / `.attr-mark` / `.vn-box` 叠一层 `paper-grain` 真实纸纹；场景页的 `.quest-card` 与 `.npc-nameplate` 同步换成同一纸纹。
  - 新增 `.note-sticky`（卷角便签）与 `.page-holed`（带装订孔的活页纸）两个可复用原语，留给后续需要“贴纸 / 活页”的界面。
  - 表白弹窗（玫瑰纸）与找错小游戏（方格纸）显式重置 `border-image`，避免被全局木框的 `fill` 盖住各自的专用纸面。

### 新增（Added）

- `UI_STYLE_GUIDE.md`：设计基调、可复用原语清单、弹窗规范模板、HUD 规范与验收清单，后续新增界面按此执行。
- `CHANGELOG.md`：即本文件。
- `src/assets/ui/`：6 张界面位图 —— `panel-frame.png`（弹窗外框）、`sheet-card.png`（卡片纸）、`paper-grain.png`（纸纹平铺）、`note-sticky.png`（卷角便签）、`page-holes.png`（活页纸）、`wood-cabinet.png`（木柜，暂未引用）。均由原版游戏资源包解出后裁剪，**仅用于视觉还原，版权归原项目所有；正式发布前请替换为自绘纹理**。
- `vite.config.ts` 增加 `server.watch.ignored`，忽略编辑器临时目录（`*.tmpdir/`、`.*.tmp`），修复开发服务器偶发 `EBUSY: resource busy or locked, watch ...` 崩溃。

### 修复（Fixed）

- 入学卡第二步指示文字被右上角关闭键遮挡。
- 场景右侧行动面板被网格拉伸到整屏高度，长列表出现大片空白。
- 玩家卡属性条只有色条没有数值，难以判断当前进度。
- 标题页菜单在高亮场景图上对比度不足，加暗场与文字阴影。
- 剧情弹窗半透明遮罩下，场景里同一角色的立绘会透出来形成"重影"，遮罩改为重度模糊 + 压暗。

### 验证（Verified）

- `npm run typecheck`：0 错误
- `npm run test`：8 文件 / 26 用例全部通过
- `npm run build`：生产构建通过
- 位图素材改造后重跑：`vue-tsc --noEmit` 0 错误、`vite build` 3.42s 通过，`dist/assets` 正确产出 `panel-frame` / `sheet-card` / `paper-grain` / `note-sticky` / `page-holes` 五个位图，产物 CSS 中引用 13 处
- SFC 编译自检：dev server 逐个转换 `main.ts`、`App.vue`、`styles/main.css` 与 22 个组件，25/25 通过
- Vite SSR 渲染断言：以真实 `useGameStore()` 渲染弹窗并断言结构与文案（查分 / 棋盘 / 选科 56 项，剧情 / 表白 / 证书 / 找错 119 项，全部通过）
- 1440×900 下逐屏截图核对过初版界面（标题页、入学向导两步、场景页 HUD、手账、小店、大地图、剧情对话、证书等）

---

## [0.3.0] — 2026-12（基线）

《学生时代》框架重构：三维属性 11 级阈值与联动封顶、全加算倍率、精力 / 动力 / 热情三轨约束、心情衰减与学习压力、双分支对数平时分、12 档学业段位、3+1+2 赋分、父母三回合议价、5×5 升学大考棋盘、v1→v2 存档迁移、零依赖 WebAudio 音效、6 城区大地图、40 幕角色路由骨架与手账七页签。

## [0.2.0] — 更早

首个可玩版本：单线校园养成、基础考试与存档。基线备份分支 `backup/v0.2-pre-studentage`（commit `dc25b65`）。
