# Student Age 2030 — 项目说明与开发断点（Checkpoint）

> 仓库：https://github.com/GX6zm/student-age-2030  
> 在线试玩：https://gx6zm.github.io/student-age-2030/  
> 当前里程碑：**v0.3.5（卷一 9 章主线落地 + 存档可靠性/占位告白修复 + 个人线占位提示精简 + 重置入口与新游戏覆盖确认；工作区含 2026-12-15 未发布修复）**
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
   -  `TitleScreen.vue` + `SaveLoadModal.vue`：标题页读取 `package.json` 版本号；有自动存档时开新游戏先确认覆盖；存档面板逐项二次确认读取/覆盖/删除；标题页与存档面板均可「清空本机存档」（保留跨周目档案）。
   - v0.3.1 UI 视觉重制：采用「奶油纸面 + 木纹描边 + 胶带标签 + 书法标题 + 场景化 HUD」，标题页改为场景式主菜单 + 两步入学卡，顶栏改为浮动胶囊 HUD，场景页为立绘舞台 + 底部三段式 HUD + 右侧行动板，全部弹窗统一纸面木框与胶带标题，剧情弹窗改为视觉小说式对话框。设计规范见 `UI_STYLE_GUIDE.md`，改动记录见 `CHANGELOG.md`。
4. **男性向 6 女 + 2 男角色与 40 幕个人线结构（20 幕完整 + 20 幕占位）**：
   - `lin_zhixia`（林知夏，小学起）、`su_wanqing`（苏晚晴，高中起）：完整 5 幕个人线 + 表白 + 恋爱亲密度（`0..520`）。
   - `heroine_3`（许桃，卷一已登场）、`heroine_4`（待定）、`heroine_5`（温宁，卷一已登场）、`heroine_6`（待定）：`isPlaceholder: true`、剪影占位立绘、各 3 个空 CG 槽位及 5 幕占位剧情；占位角色已禁止表白/恋爱，旧档与跨周目记录中的占位恋爱会迁移清理；个人线入口不再显示「x/5」进度条/标签。
   - 主线进度：卷一（小学）9 章 / 34 场 / 148 句 / 18 选项已实装；卷二（7 章）与卷三（8 章）仅存大纲于 `docs/全文写作提示词.txt`，24 章中已完成 9 章。
   - `lu_chenzhou`（陆沉舟）、`chen_ran`（陈燃）：锁定为纯兄弟线（`canRomance: false`），已移除恋爱选项并修正代词。

---

## 2. 数值验收基线（78 回合自动模拟）

最近一次验证（2026-12-15）命令均退出码 `0`：`npm run typecheck` / `npm run test`（10 文件 54 用例）/ `npm run build` / `npm run build:single`（单文件 6,380,796 字节，约 6.09 MiB）。78 回合模拟测试保留在 `balanceSimulation.test.ts` 中，最新一次高考分：休闲 `428` / 均衡 `632` / 硬核 `743`。

> 下表为 v0.3.1 断点记录的历史基线（用于对照变化；其中均衡为旧值 `621`，最新模拟为 `632`，以测试输出为准）：

| 玩法流派 | T12 数学 | 小升初得分率 | 中考得分率 | 2030 高考分 | 终局智力 |
| --- | --- | --- | --- | --- | --- |
| 休闲（每回合仅学 1 次，不做作业） | 55 | 60.75% | 54.80% | **428 / 750** | 156.5 |
| 均衡（作业 + 2 次学习 + 定期复习） | 70 | 78.75% | 60.40% | **621 / 750** | 483.7 |
| 硬核（作业 + 3 次热区学习 + 策略装备） | 93 | 100.00% | 93.33% | **743 / 750** | 1245.8 |

---

## 3. 下一步待办（断点续接清单）

1. **实机体验与 UI 细节打磨**：运行 `npm run dev` 或直接打开 `dist-single/index.html`，重点检查大地图坐标偏移、各弹窗在 1080p/小屏下的排布、标题页/存档面板确认弹窗，以及立绘缩放比例；其余体验差距见 `docs/UI_GAP_VS_ORIGINAL.md`。
2. **补充 4 位预留女主（`heroine_3` ~ `heroine_6`）内容**：
   - 确定人设、姓名、性格、擅长科目与常驻城区 → 修改 `src/data/characters.ts`（并将 `isPlaceholder` 设为 `false`）及 `src/data/avatarThemes.ts`；许桃、温宁已在卷一登场，可优先定稿。
   - 生成透明 `.webp` 立绘与事件 CG → 放入 `src/assets/art/sprites/` 与 `src/assets/art/`，在 `src/assets/art/index.ts` 绑定 `CHARACTER_SPRITES` 与 CG 图。
   - 编写 5 幕个人剧情与 2030 结局后日谈 → 替换 `src/data/characterRoutes.ts` 中 `route_h3_*` ~ `route_h6_*` 的占位文本，并按需补充约会场景（`src/data/romance.ts`）。
3. **补充林知夏 / 苏晚晴 6 张事件 CG**：对应 `cg_lin_1~3`、`cg_su_1~3`（已在画廊页预留展示位）。
4. **主线续写**：按 `docs/全文写作提示词.txt` 的卷二 7 章、卷三 8 章大纲继续写入 `src/data/storyMain.ts`（当前 24 章仅完成卷一 9 章）；卷一 `vol1_has_watch` / `vol1_photo_given` / `vol1_photo_kept` 等 flag 尚无消费方，可在后续章节回收。
5. **剧情润色与事件扩充**：按需在 `src/data/events.ts`、`src/data/dialogues.ts` 扩展 2018–2030 年代细节与城区专属偶遇事件；补齐报纸/年代新闻、可回复朋友圈等 `UI_GAP` 中的高优先体验项。
6. **发布前检查**：同步 `CHANGELOG.md` / `README.md` / `PROJECT_CHECKPOINT.md` / `UI_GAP` 基线版本；跑四命令；提交并推送工作区改动（当前多轮修复仍未 commit/push）。

---

## 4. 关键目录与命令速查

- 核心引擎：`src/engine/`（`turnEngine.ts` / `academicEngine.ts` / `studentAgeEngine.ts` / `negotiationEngine.ts` / `examBoardEngine.ts` / `endingEngine.ts`）
- 剧情与配置：`src/data/`（`storyMain.ts` / `characters.ts` / `characterRoutes.ts` / `events.ts` / `romance.ts` / `locations.ts` / `studentAgeRules.ts` / `actions.ts`）
- 界面组件：`src/components/`（`CityMapView.vue` / `LocationSceneView.vue` / `GrowthNotebookModal.vue` / `TopHeader.vue` 等）
- 文档：`CHANGELOG.md`（更新日志）/ `PROJECT_CHECKPOINT.md`（本文件）/ `UI_STYLE_GUIDE.md`（UI 风格规范）/ `docs/UI_GAP_VS_ORIGINAL.md`（v0.3.3 基线差距对照）/ `docs/全文写作提示词.txt`（24 章大纲）
- 常用命令：
  ```bash
  npm install
  npm run dev           # 本地开发预览
  npm run typecheck     # TypeScript 类型检查
  npm run test          # Vitest 单元测试（含 78 回合平衡模拟）
  npm run build         # 生产构建（GitHub Pages 自动部署源）
  npm run build:single  # 单文件离线 HTML（dist-single/index.html）
  ```
