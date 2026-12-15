# 剧情分场格式（一章 = 一个事件 = 3–6 场）

把小说正文切成游戏场景时用这份约定。样板：`src/data/storyMain.ts` 的 `story_e1_ch01_coin`（第一章 4 场 27 句 2 选项）。

## 1. 数据形状

```ts
{
  id: 'story_e1_ch01_coin',        // story_卷_章_场 -> 一个事件就是一整章
  title: '第一章　掉在地上的五毛硬币',
  stage: 'elementary',             // elementary | middle | high
  sceneTag: '老街 · 小卖部门口',    // 整章默认场景（第一场）
  once: true,
  priority: 99,                    // 越大越优先；世界线主线事件用 2–5
  condition: { exactTurn: 1 },     // 回合条件，见第 4 节
  speakerId: 'narrator',
  lines: [
    { speakerId: 'narrator', speakerName: '旁白', scene: '老街 · 小卖部门口', text: '…' },
    { speakerId: 'mom', speakerName: '梁慧芳', text: '…' },   // 不带 scene＝沿用上一场
    …
  ],
  choices: [ { id, label, hint, resultText, effects } ]
}
```

- **一场 = 一个地点 + 一段时间 + 2–4 个说话人**。场数 3–6，超出就拆成两章。
- 每场第一句必须写 `scene`；同一场后续句子不写，由 `src/ui/sceneLabel.ts` 的 `resolveSceneLabel()` 往回找最近场次（不要退回 `sceneTag`，否则标签会在每场结束后闪回第一章）。
- 场景标签控制在 14 个汉字内，写法统一成「地点 · 具体位置」（例：`一（2）班 · 课间`），时间写进第一句旁白。
- `speakerId` 只能是 `player` / `narrator` / 已有立绘的角色 id（`lin_zhixia`、`mom`、`dad`、`teacher`…），`speakerName` 写显示名。
- `mood` 可选 `normal | happy | tired | shock | determined`，只在情绪确实变化的那句标。

## 2. 文本要求

- **单句 ≤ 92 字**，超过就拆句或改成两句台词；对话框按 16px / 1.78 行高排，超过会滚动。
- 旁白只做「看不见的信息」（时间、动作、道具），能让人物说出来的就别用旁白。
- 一段叙述 → 拆成「旁白一句 + 人物一句」的节奏，不要连续三句以上旁白。
- 保留原文的物件与数字（五毛硬币、一百二十步、绿豆冰棍），它们是年代锚点。

## 3. 选项

- 一章 1–2 个岔口，每个岔口 2 个选项；`label` 是一句人话（≤ 24 字），`hint` 写清数值代价。
- `resultText` 是选完之后的短结算（≤ 60 字），写成原文笔法的收尾句，不要写「你获得了 X 点好感」。
- `effects` 只用引擎已有字段：`money / affinity / vitals / stats / mastery / setFlag / unlockStrategyId / grantKeepsake`。
- 好感差控制在 3–8 之间，别一章给 20；钱最多动 10 块（小学生）。

## 4. 触发条件（两条轨，别混）

| 轨 | 用途 | 写法 |
| --- | --- | --- |
| 世界线 | 网课、双减、小中考、选科、高考、高铁通车这类年级事件 | `condition: { exactTurn: N }`，一回合只可能有一个 |
| 关系线 | 和某个同学走近才会发生的章 | `condition: { stage: 'elementary', minTurn, maxTurn, minAffinity: { lin_zhixia: 30 } }`，正文不写年月 |

- 回合 1 无法被自动事件池选中（引擎在 `state.turn += 1` 之后才判定），所以**开学第一天这类序章要手动推**：`storyMain.ts` 导出 `OPENING_EVENT_ID`，`useGameStore.startNewGame()` 建完档就把它塞进 `pendingEventId`。
- 关系线错过就降级，不补播；所以正文里不能出现「这是唯一一次」这种不可错过的承诺。

## 5. 切一章的流程

1. 通读小说章，在稿子上标出 3–6 个「换地点 / 换时间 / 换在场人」的断点。
2. 每段先抽对话，再把剩下的叙述压成 1–3 句旁白。
3. 找出章内那个真正的岔口（主角做的选择），做成 2 个选项 + 两条 `resultText`。
4. 写进 `STORY_EVENTS`，跑 `vitest run src/engine/__tests__/storyMain.test.ts`（会校验场次顺序、单句长度、说话人、触发与结算）。
5. 打开 dev server 走一遍：场景标签应逐场切换、选项结算后回到场景页。

## 6. 自检清单

- [ ] 场数 3–6，每场第一句带 `scene`，标签格式统一
- [ ] 单句 ≤ 92 字；没有连续三句旁白
- [ ] `speakerId` 都在立绘名单里；`speakerName` 与角色卡一致（周叙 / 梁慧芳 / 周建国 / 林知夏 / 赵敏）
- [ ] 选项两个、结果文案是两个不同的人生走向，不是同一个意思
- [ ] 好感增量 3–8，花钱 ≤ 10
- [ ] 章尾没有「全知剧透」和年份播报

## 7. 卷一落地情况（v0.3.5）

卷一 9 章已全部切完，见 `src/data/storyMain.ts`：34 个场景标签 / 148 句台词 / 18 个选项。

| 章 | 事件 id | 触发 | 场景数 | 关键结算 |
| --- | --- | --- | --- | --- |
| ① 掉在地上的五毛硬币 | `story_e1_ch01_coin` | 回合 1（开局手动推） | 4 | 请冰棍 −5 元 / 林知夏 +8；或存钱 自律 +2 |
| ② 碰一碰的红表带 | `story_e1_ch02_watch` | `exactTurn: 3` | 3 | 买表 −20 元、陈燃 +6、`vol1_has_watch`；或蹭表 陈燃 +4 林知夏 +4 |
| ③ 屏幕那头的算术声 | `story_e1_ch03_online_class` | `exactTurn: 4` | 3 | 去隔壁打游戏 心情 +5 自律 −2；或抄错题本 智力 +3 |
| ④ 玻璃罐里的彩色弹珠 | `story_e1_ch04_marbles` | 学段窗口 7–8（第 7 回合先于⑤） | 3 | 还弹珠 陈燃 +8；或请汽水 −2 元 |
| ⑤ 空了一半的四点半教室 | `story_e1_ch05_afterschool` | `exactTurn: 7` | 3 | 入队 许桃 +6 心情 +6；或回家看店 亲子 +4 |
| ⑥ 阁楼上的旧电子琴 | `story_e1_ch06_piano` | 学段窗口 8–10 | 3 | 保密 温宁 +7；或劝她坦白 温宁 +3 情商 +2 |
| ⑦ 少了一箱货的账本 | `story_e1_ch07_ledger` | `exactTurn: 10` | 3 | 帮爸爸盘账 亲子 +5；或去问林知夏 她 +6 |
| ⑧ 退色的星星贴纸 | `story_e1_ch08_sticker` | 学段窗口 11–12 | 3 | 道歉 −8 元 林知夏 +8；或悄悄送 林知夏 +3 |
| ⑨ 同学录与没递出的合影 | `story_e1_ch09_yearbook` | `exactTurn: 12` | 3 | 双岔：A 需好感 ≥ 60 → `vol1_photo_given`；B 无门槛 → `vol1_photo_kept` |

说明：

- ④⑥⑧ 是主线章节，不再挂 `routeCharacterId` 或好感门槛：陈燃、温宁在小学阶段尚未正式登场，原门槛不可达，三章会被自动事件池排除。现在改为纯学段窗口触发；若同回合还有普通事件（如第 7 回合⑤、第 11 回合毕业事件），会在章节结算后自动接续播放，避免普通事件被挤掉。
- 许桃 / 温宁目前用 `heroine_3` / `heroine_5` 的 id 出场，显示名写在每句的 `speakerName` 里；`src/data/characters.ts` 的占位名尚未替换，等个人线文本一起改。
- 三个 `setFlag`（`vol1_has_watch` / `vol1_photo_given` / `vol1_photo_kept`）留给卷二回收：例如高三的「旧手表」一段可以按 `vol1_photo_given` 决定林知夏是否先开口。
- 卷二（初中 7 章）与卷三（高中 8 章）目前只有目录与小传，正文到手后按同一流程追加 `story_e2_*` / `story_e3_*`。
