# Student Age 2030 — 项目说明与开发断点（Checkpoint）

> 仓库：https://github.com/GX6zm/student-age-2030  
> 在线试玩：https://gx6zm.github.io/student-age-2030/  
> 当前里程碑：**v0.3.5 + 2026-12-15 批次（卷一 9 章主线 + 存档可靠性/占位告白修复 + 重置入口与确认 + UI 还原度升级；已推送并部署）**
> 最新提交：`372c0df`（2026-12-15，`main`，GitHub Pages 已部署成功）
> 备份基线：分支 `backup/v0.2-pre-studentage`（commit `dc25b65`）

---

## 1. 项目定位与当前进度

一款基于 **Vue 3 + TypeScript + Vite 6** 的 2018–2030 十二年校园养成与轻策略网页游戏，核心玩法、数值曲线与交互体验参照《学生时代》（StudentAge）重做，主线为男性向（主角默认男生，6 位可攻略女角色 + 2 位纯男兄弟）。

### 已完成模块（已通过 typecheck / 10 个测试文件 54 条单测 / 生产与单文件打包）
1. **美术资源管线（30 项 Web 素材）**：`src/assets/art/`
   - 13 张 `1280×720` JPG 场景图：居家客厅、阳光操场、街头商店、图书馆、考场、标题页、毕业典礼、寒假雪夜、社团教室、6 城区大地图 `bg-campus-map.jpg` 等。
   - 17 张透明 `.webp` 人物立绘：主角男/女各 3 学段（6 张）、林知夏 3 张、陆沉舟 2 张、陈燃 2 张、苏晚晴 1 张、妈妈/爸爸/班主任各 1 张。
2. **《学生时代》数值与机制引擎**：
   - `src/data/studentAgeRules.ts` & `src/engine/studentAgeEngine.ts`：
     - 三维属性 11 级阈值（`25..1300`，突破极限 `1600`）与联动封顶；体魄 Lv.6+ 扩展体力恢复上限。
     - 全加算倍率公式（剧情难度 `+50%`、心情每 10 点 `+1%` 三维、六维性格 100 档被动、人格倾向、成就激励、价值观、探索树、书籍主题、人生观）。
     - 精力/动力/热情三轨约束、社交容量计算与超载扣热情、心情 5% 自然衰减与高年级学习压力 `studyPressure`。
     - 对数表白成功率公式（上限 `90%`）与表白心情/信任消耗。
   - `src/engine/academicEngine.ts`：双分支对数平时分 `estimateSubjectScore` + 教学基准 `Xt(turn)`、12 档学业段位、`reviewBonus` 复习提炼、学段跃迁重置与 3+1+2 等级赋分。
   - `src/engine/negotiationEngine.ts`：父母三回合议价博弈（逻辑/情感/毅力三角克制、护盾/加注、连败半价重试）。
   - `src/engine/examBoardEngine.ts`：5×5 升学大考棋盘（相邻线索、洞察标雷、压轴题与同伴透视）。
   - `src/engine/saveManager.ts`：v1→v2 存档自动迁移（40+ 字段回填、挂起态清理、占位 `romance` 与占位 CG 清理）+ `MetaProfile` 跨周目荣誉商店与 CG 解锁；`saveToSlot` / `deleteSlot` / `importSaveJson` 对存储异常与损坏 JSON 返回失败或中文错误；`clearAllSaves()` 清空全部本机存档。
   - `src/engine/soundEngine.ts`：零依赖 WebAudio 校园交互音效。
3. **6 城区大地图 & 校园手账 UI**：
   - `CityMapView.vue` + `LocationSceneView.vue` + `src/data/locations.ts`：教学楼、图书馆、阳光操场、社团与活动室（初中解锁）、街区与商店、温暖的家；支持在场角色气泡互动、偶遇事件与单步切换城区。
   - `TopHeader.vue` + `GrowthNotebookModal.vue`（档案 / 学业 / 构筑 / 羁绊 / 书架 / 画廊 / 手账 7 页签）+ `ConfessionModal.vue` / `NegotiationModal.vue` / `AchievementRewardModal.vue`。
   - `TitleScreen.vue` + `SaveLoadModal.vue`：标题页读取 `package.json` 版本号；有自动存档时开新游戏先确认覆盖；存档面板逐项二次确认读取/覆盖/删除；标题页与存档面板均可「清空本机存档」（保留跨周目档案）。
   - v0.3.1 UI 视觉重制：采用「奶油纸面 + 木纹描边 + 胶带标签 + 书法标题 + 场景化 HUD」，全部弹窗统一纸面木框与胶带标题，剧情弹窗改为视觉小说式对话框。设计规范见 `UI_STYLE_GUIDE.md`，改动记录见 `CHANGELOG.md`。
   - 2026-12-15 UI 还原度升级（提交 `372c0df`，已上线）：标题页改为教室实景 + 黑板粉笔标题 + 四行留白菜单（新生入学 / 继续上次 / 时光档案馆 / 设置）+ 右上纸片图标 + 设置纸片；主场景顶栏精简为「日期胶囊 + 精力 + 零花钱 + 手账/信息/菜单」，其余数值与查分/小店/静音收进信息弹层；成长手账新增左侧 6 枚装订环与右下翻角；AVG 新增「隐藏对话 / 日志」快捷条（`H`/`L`）并减轻背景遮罩；场景新增 4 个浮动行动热点（与行动板同源）；场景切换增加淡入过渡；剧情演出期间隐藏场景与顶栏避免立绘重影。
4. **男性向 6 女 + 2 男角色与 40 幕个人线结构（20 幕完整 + 20 幕占位）**：
   - `lin_zhixia`（林知夏，小学起）、`su_wanqing`（苏晚晴，高中起）：完整 5 幕个人线 + 表白 + 恋爱亲密度（`0..520`）。
   - `heroine_3`（许桃，卷一已登场）、`heroine_4`（待定）、`heroine_5`（温宁，卷一已登场）、`heroine_6`（待定）：`isPlaceholder: true`、剪影占位立绘、各 3 个空 CG 槽位及 5 幕占位剧情；占位角色已禁止表白/恋爱，旧档与跨周目记录中的占位恋爱会迁移清理；个人线入口不再显示「x/5」进度条/标签。
   - 主线进度：卷一（小学）9 章 / 34 场 / 148 句 / 18 选项已实装；卷二（7 章）与卷三（8 章）仅存大纲于 `docs/全文写作提示词.txt`，24 章中已完成 9 章。
   - `lu_chenzhou`（陆沉舟）、`chen_ran`（陈燃）：锁定为纯兄弟线（`canRomance: false`），已移除恋爱选项并修正代词。

---

## 2. 数值验收基线（78 回合自动模拟）

最近一次验证（2026-12-15，提交 `372c0df`，UI 改造后）命令均退出码 `0`：

- `npm run typecheck`：0 错误。
- `npm run test`：10 个测试文件、54 条用例全部通过（5.16s）。
- `npm run build`：3.84s；`index-zlfy4uMM.js` 587.84 kB（gzip 208.38 kB）、`index-DO5U5pMa.css` 166.96 kB（gzip 30.96 kB）。
- `npm run build:single`：6.29s；`dist-single/index.html` 6,105,824 字节（约 5.82 MiB）。
- 线上部署：`372c0df` 触发 GitHub Pages 工作流成功，https://gx6zm.github.io/student-age-2030/ 已更新为 `assets/index-Cr8oVbGR.js` / `index-C0rSmg4h.css`。

78 回合模拟测试保留在 `balanceSimulation.test.ts` 中，最新一次高考分：休闲 `428` / 均衡 `632` / 硬核 `743`。

> 下表为 v0.3.1 断点记录的历史基线（用于对照变化；其中均衡为旧值 `621`，最新模拟为 `632`，以测试输出为准）：

| 玩法流派 | T12 数学 | 小升初得分率 | 中考得分率 | 2030 高考分 | 终局智力 |
| --- | --- | --- | --- | --- | --- |
| 休闲（每回合仅学 1 次，不做作业） | 55 | 60.75% | 54.80% | **428 / 750** | 156.5 |
| 均衡（作业 + 2 次学习 + 定期复习） | 70 | 78.75% | 60.40% | **621 / 750** | 483.7 |
| 硬核（作业 + 3 次热区学习 + 策略装备） | 93 | 100.00% | 93.33% | **743 / 750** | 1245.8 |

---

## 3. 下一步规划与待办

> 2026-12-15 已交付并推送：卷一死线修复与接续排队、存档可靠性加固、占位告白封堵、个人线提示精简、重置/覆盖确认、标题页/顶栏/手账/AVG/场景热点/场景淡入 UI 升级；进度与差异文档已同步。
> 当前线上为 `v0.3.5 + 2026-12-15 未发布批次`（提交 `372c0df`）；正式发版前再统一升版本号并把 `CHANGELOG` 的 `[未发布]` 转为版本段。

### P0 · 体验密度（下一步优先）
1. **多立绘与演出**：AVG 支持同屏 2–3 个立绘、非说话者压暗、立绘入场/退场与轻微呼吸；补 `3.5` 的说话者高亮与长按快进。
2. **表情差分与立绘**：当前 17 张静态立绘、表情差分为 0；至少给林知夏/苏晚晴/主角补 3–5 档表情，或先以角标 + 缩放/抖动做低成本差分。
3. **声音与设置**：接入各地点 BGM、翻页/点击/下雨等环境音与音量设置；补设置面板（音量/演出模式/文字速度/存档/回标题）、新手引导与快捷键表（`3.15`、`4.x`）。
4. **场景还原**：在现有行动热点层之上，补细粒度可点家具（书架/电视/钢琴/门/窗等弹小气泡）；商店改木货架 + 价签棉线（`3.8`）；手机改直板机机身（`3.10`）；补年代报纸（`3.11`）、名人堂（`3.12`）、手账表格化/奖状墙（`3.7`）。

### P1 · 内容与角色
5. **4 位预留女主正式化**：确定人设、姓名、性格、擅长科目与常驻城区 → 改 `src/data/characters.ts`（`isPlaceholder: false`）与 `src/data/avatarThemes.ts`；许桃、温宁已在卷一登场，优先定稿。
   - 生成透明 `.webp` 立绘与事件 CG → 放入 `src/assets/art/sprites/` 与 `src/assets/art/`，在 `src/assets/art/index.ts` 绑定 `CHARACTER_SPRITES` 与 CG 图。
   - 编写 5 幕个人剧情与 2030 结局后日谈 → 替换 `src/data/characterRoutes.ts` 中 `route_h3_*` ~ `route_h6_*` 的占位文本，并按需补充约会场景（`src/data/romance.ts`）。
6. **林知夏 / 苏晚晴 6 张事件 CG**：对应 `cg_lin_1~3`、`cg_su_1~3`（已在画廊页预留展示位）。
7. **主线续写**：按 `docs/全文写作提示词.txt` 的卷二 7 章、卷三 8 章大纲继续写入 `src/data/storyMain.ts`（当前 24 章仅完成卷一 9 章）；卷一 `vol1_has_watch` / `vol1_photo_given` / `vol1_photo_kept` 等 flag 尚无消费方，可在后续章节回收。
8. **事件与年代细节扩充**：按需在 `src/data/events.ts`、`src/data/dialogues.ts` 扩展 2018–2030 年代细节与城区专属偶遇事件；补齐可回复朋友圈、短信互动、年代新闻等 `UI_GAP` 高优先项；补学科题库缺口与阶段事件。

### P2 · 工程与发布
9. **测试补强**：现覆盖 10 文件 54 条（含存档迁移/导入/占位告白 10 条）；仍需补 store 动作、条件求值、结局、商店、谈判与组件级测试；评估加 lint 与 CI PR 检查。
10. ~~**剧情编辑器**~~（**2026-12-16 已交付**）：`tools/story-editor/` 本地 Node 服务 + 零构建 Vue 3 浏览器 UI + `content/*.json` 单一真源；支持事件浏览筛选、基本信息/条件/台词/选项与 effects 可视化编辑、JSON 源码模式、个人线卷首与后日谈文本编辑、保存前服务端校验与字段级定位、自动备份（`content/.backups/`）、内置 VN 风格预览与全量校验。原有 68 个事件（19 日常 + 9 主线 + 40 个人线）已迁移到 `content/events/*.json`，`src/data/events.ts` / `storyMain.ts` / `characterRoutes.ts` 改为从 `content/` 读取；命令：`npm run editor`、`npm run editor:validate`、`npm run editor:test`。详见 `docs/STORY_EDITOR_PLAN.md` 第 9 节。
11. **发布前检查**：升版本号并同步 `package.json` / `package-lock.json` / `CHANGELOG` / `README` / `PROJECT_CHECKPOINT` / `UI_GAP`；跑四命令；检查 `dist-single` 离线包；提交推送并确认 Pages 部署成功。

---

## 4. 关键目录与命令速查

- 核心引擎：`src/engine/`（`turnEngine.ts` / `academicEngine.ts` / `studentAgeEngine.ts` / `negotiationEngine.ts` / `examBoardEngine.ts` / `endingEngine.ts`）
- 剧情与配置：`src/data/`（`storyMain.ts` / `characters.ts` / `characterRoutes.ts` / `events.ts` / `romance.ts` / `locations.ts` / `studentAgeRules.ts` / `actions.ts`）
- 界面组件：`src/components/`（`CityMapView.vue` / `LocationSceneView.vue` / `GrowthNotebookModal.vue` / `TopHeader.vue` 等）
- 文档：`CHANGELOG.md`（更新日志）/ `PROJECT_CHECKPOINT.md`（本文件，进度与路线图）/ `UI_STYLE_GUIDE.md`（UI 风格规范）/ `docs/UI_GAP_VS_ORIGINAL.md`（v0.3.3 基线差距对照，顶部含 2026-12-15 UI 进展说明）/ `docs/全文写作提示词.txt`（24 章大纲）/ `docs/STORY_EDITOR_PLAN.md`（剧情编辑器规划与实现说明）
- 剧情内容（单一真源）：`content/events/*.json`（一个事件一个文件）/ `content/index.json`（分类排序）/ `content/route-summaries.json`（个人线卷首/后日谈）；图形化编辑器：`tools/story-editor/`（`npm run editor` 启动，默认 http://127.0.0.1:4600）
- 常用命令：
  ```bash
  npm install
  npm run dev           # 本地开发预览
  npm run typecheck     # TypeScript 类型检查
  npm run test          # Vitest 单元测试（含 78 回合平衡模拟）
  npm run build         # 生产构建（GitHub Pages 自动部署源）
  npm run build:single  # 单文件离线 HTML（dist-single/index.html）
  npm run editor        # 启动图形化剧情 / 文本编辑器
  npm run editor:validate  # 命令行校验全部剧情内容
  ```
