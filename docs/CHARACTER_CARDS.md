# 角色卡 · 立绘跑图规格书

> **左侧 = 现有立绘（可直接右键另存当参考图），右侧 = 人设说明。卡面与本文都不含 prompt**（原始 prompt 片段另存 `CHARACTER_PROMPTS.md`）。
> 现有素材：17 张 webp，透明底，约 665px 高（宽度 267–420 不统一，这是这批图最该先修的）。代码基线 v0.3.3。
> 图片路径均相对于 `docs/`，GitHub 与 VSCode 预览都能直接显示。
>
> **已经拼成 PNG**：`docs/cards/` 下 13 张成品卡（`01-boy.png` … `13-placeholder.png`）+ 总览 `all-cards.png`（2190×4533）。
> 由 `tools/cards/render_cards.py` 从**本文件**直接渲染（左立绘 / 右文字，不带 prompt），改完文案后跑
> `python tools/cards/render_cards.py --sheet` 即可重出，不用手动截图。

---

## 0. 统一规格（所有角色共用）

| 项 | 规格 | 理由 |
| --- | --- | --- |
| 画布 | **832 × 1216**（2:3），人占高 ≈ 92% | 现有宽高不统一，固定画布后前端不用各自调偏移 |
| 构图 | 七分身（裁到大腿中段），正面偏 3/4，视线看镜头，双手自然 | 与现有 17 张一致 |
| 风格 | 日系 galgame 立绘，柔和赛璐璐 + 低饱和暖调，**无粗描边**（≤2px） | 现有素材就是这套，别换成厚描边卡片风 |
| 背景 | **纯透明**，无投影/地面/边框 | 直接叠场景 |
| 光照 | 左上 45° 柔光，发梢一圈高光 | 三张林知夏都有 |
| 输出 | PNG(透明) → WebP q90，单张 ≤120KB | 现有单张 33–51KB |
| 一致性 | 同角色必须**带参考图**跑（把该角色现有立绘当参考图 / `--cref` / IP-Adapter），固定 seed | 只靠文字描述必然漂移 |

---

## 1. 玩家（`player_boy` / `player_girl`）

<table>
<tr>
<td width="34%" align="center">
<img src="../src/assets/art/sprites/boy_elementary.webp" height="230">
<img src="../src/assets/art/sprites/boy_middle.webp" height="230">
<img src="../src/assets/art/sprites/boy_high.webp" height="230"><br>
<sub>boy 330×665 / 334×665 / 301×665</sub>
</td>
<td>
<div><b>玩家本人</b> · 男 · 2018 入学 → 2030 高考</div>
<div>默认名「林致远」，2012 年生。性别只影响剧情差分与部分对话，<b>不改能力上限</b>。</div>
<div>无固定性格，由玩家养成；家境三选一（书香自律 / 松弛有爱 / 数字创客）。台词里是"你"。</div>
<div><b>外观记忆点</b></div>
<ul>
<li>小学：黑棕短碎发、白衬衫 + <b>红领巾</b> + 蓝短裤、双肩包肩带、手表</li>
<li>初中：<b>蓝白拼色运动外套</b> + 白 T + 蓝运动裤、双手插兜</li>
<li>高中：深蓝 V 领毛背心 + 白衬衫 + <b>领带</b>、夹书</li>
</ul>
</td>
</tr>
</table>

<table>
<tr>
<td width="34%" align="center">
<img src="../src/assets/art/sprites/girl_elementary.webp" height="230">
<img src="../src/assets/art/sprites/girl_middle.webp" height="230">
<img src="../src/assets/art/sprites/girl_high.webp" height="230"><br>
<sub>girl 420×668 / 412×669 / 414×669</sub>
</td>
<td>
<div><b>玩家本人</b> · 女 · 同上</div>
<div>同一玩家的女性视角；三个学段同样要"越长越像同一人"。</div>
<div><b>外观记忆点</b></div>
<ul>
<li>小学：<b>棕红双丸子头 + 星星发夹</b>、白衬衫 + 红领巾</li>
<li>初中：棕色中长发 + 星星发夹、蓝白运动外套、抱课本</li>
<li>高中：<b>棕红长直发</b> + 星星发夹、深蓝开衫 + 白衬衫 + <b>酒红领结</b> + 百褶裙</li>
</ul>
</td>
</tr>
</table>

---

## 2. 林知夏（`lin_zhixia`，可攻略 · 青梅竹马）

<table>
<tr>
<td width="34%" align="center">
<img src="../src/assets/art/sprites/lin_zhixia_elementary.webp" height="230">
<img src="../src/assets/art/sprites/lin_zhixia.webp" height="230">
<img src="../src/assets/art/sprites/lin_zhixia_high.webp" height="230"><br>
<sub>小学 412×665 · 初中 304×665 · 高中 267×665</sub>
</td>
<td>
<div><b>同小区发小</b> · 小学同班 → 初中隔壁班 → 高中同校</div>
<div>作文/媒体向，志在传媒或汉语言。是你最稳的情绪避风港。</div>
<div><b>人设</b></div>
<ul>
<li>小学：电话手表第一批好友，总把好看的贴纸分你一半</li>
<li>初中：在班群发离谱网梗，写作文特别有灵气</li>
<li>高中：高三起伏里始终站在你这边，"稳稳的承接者"</li>
</ul>
<div><b>数值倾向</b>：情商（<code>vindicateAttr: eq</code>）· 专长语文/英语 · 喜欢奶茶 / 小说 / 挂件</div>
<div><b>记忆点（必须保留）</b>：<b>星星发夹三张都有</b>，丢掉就不像她；暖棕眼、圆脸</div>
</td>
</tr>
</table>

---

## 3. 苏晚晴（`su_wanqing`，可攻略 · 转校学霸）

<table>
<tr>
<td width="22%" align="center">
<img src="../src/assets/art/sprites/su_wanqing.webp" height="260"><br>
<sub>299×665（仅高中 1 张）</sub>
</td>
<td>
<div><b>高一转来的转校生</b> · 辩论队 + 英文阅读 + 用 AI 搭工作流</div>
<div>说话有条理、目标清晰得让人佩服。小学/初中"尚未相遇"，<b>不必画童年</b>。</div>
<div><b>数值倾向</b>：智力（<code>logic</code>）· 专长英语/政治/历史 · 喜欢咖啡 / 自动铅笔 / 小说</div>
<div><b>记忆点</b>：<b>黑长直 + 紫色蝴蝶结</b>、直刘海、格纹领结、抱平板、清冷表情</div>
<div>只有 1 张且是"冷静"基准脸 → <b>表情差分对她收益最大</b>。</div>
</td>
</tr>
</table>

---

## 4. 陆沉舟（`lu_chenzhou`，不可恋 · 竞赛兄弟）

<table>
<tr>
<td width="26%" align="center">
<img src="../src/assets/art/sprites/lu_chenzhou.webp" height="240">
<img src="../src/assets/art/sprites/lu_chenzhou_high.webp" height="240"><br>
<sub>初中 372×665 · 高中 329×665</sub>
</td>
<td>
<div><b>同桌兄弟</b> · 初一分班考前五 → 高中信息学 + 物理双线冲强基</div>
<div>嘴上"这题很简单"，笔记永远借你抄；最强对手 + 最铁搭子。</div>
<div><b>数值倾向</b>：智力 · 专长数学/物理 · 喜欢自动铅笔 / 咖啡 / 小说</div>
<div><b>记忆点</b>：<b>黑框眼镜</b>、右手扶镜框、初中运动外套 / 高中西装夹文件</div>
</td>
</tr>
</table>

---

## 5. 陈燃（`chen_ran`，不可恋 · 操场死党）

<table>
<tr>
<td width="26%" align="center">
<img src="../src/assets/art/sprites/chen_ran_middle.webp" height="240">
<img src="../src/assets/art/sprites/chen_ran.webp" height="240"><br>
<sub>初中 401×665 · 高中 370×665</sub>
</td>
<td>
<div><b>操场与社团死党</b> · 篮球场常驻、校园墙段子手</div>
<div>高二牵头办校园科技与动漫社团；全班气压最低时把兄弟们拉去操场喘口气。</div>
<div><b>数值倾向</b>：体魄 · 专长体育/生物/地理 · 喜欢奶茶 / 挂件 / 手环</div>
<div><b>记忆点</b>：<b>黄橙运动发带</b>（初中，叉腰笑）、<b>白色耳机挂颈</b>（高中，松弛）</div>
</td>
</tr>
</table>

---

## 6. 妈妈 / 爸爸 / 班主任（成人，各 1 张）

<table>
<tr>
<td width="22%" align="center">
<img src="../src/assets/art/sprites/mom.webp" height="250"><br>
<sub>292×665</sub>
</td>
<td>
<div><b>妈妈</b> · 温和务实</div>
<div>切西瓜、把热牛奶放桌角、剥橘子；"爸妈永远做你的退路"。</div>
<div><b>记忆点</b>：棕色低马尾、<b>米色针织开衫</b> + 浅粉衬衫 + 米色长裤、双手交叠、温柔微笑、细项链</div>
</td>
</tr>
</table>

<table>
<tr>
<td width="22%" align="center">
<img src="../src/assets/art/sprites/dad.webp" height="250"><br>
<sub>324×665</sub>
</td>
<td>
<div><b>爸爸</b> · 幽默开明</div>
<div>边看新闻边讲道理、爱摸头；"成绩单只是一次体检表"。</div>
<div><b>记忆点</b>：黑短发、<b>金属细框眼镜</b>、深蓝夹克 + 灰衬衫、双手插兜、放松站姿</div>
</td>
</tr>
</table>

<table>
<tr>
<td width="22%" align="center">
<img src="../src/assets/art/sprites/teacher.webp" height="250"><br>
<sub>303×665</sub>
</td>
<td>
<div><b>班主任</b> · 台词待补</div>
<div>抱文件夹、说话简短；目前只在少量事件里露面。</div>
<div><b>记忆点</b>：棕色低盘发、细框眼镜、深蓝西装套裙 + 白衬衫 + <b>胸牌</b>、抱文件夹、职业微笑</div>
</td>
</tr>
</table>

---

## 7. 4 个预留位（`heroine_3`–`heroine_6`，**草案，未定稿**）

数据里只有 `roleTag` + `appearance`（发色 / 强调色 / 发型）+ 专长科目，没有名字与剧情。**下图空位即无立绘**：

<table>
<tr>
<td width="22%" align="center"><sub>（暂无立绘）<br><code>CHARACTER_SPRITES</code> 里 default 为 null</sub></td>
<td>

<div><b>③ 元气社团少女</b> · 初中起 · 生物/体育 · 操场/社团</div>
<div><code>appearance</code>：发色 <code>#9a5b3c</code>、强调 <code>#f97316</code>、<code>ponytail</code></div>
<div><b>草案外观</b>：高马尾 + 橙色运动发圈、短袖运动服、笑起来有虎牙</div>


</td>
</tr>
<tr>
<td align="center"><sub>（暂无立绘）</sub></td>
<td>

<div><b>④ 书香同桌</b> · 初中起 · 语文/历史 · 图书馆/教室</div>
<div><code>appearance</code>：发色 <code>#4338ca</code>、强调 <code>#6366f1</code>、<code>bob</code></div>
<div><b>草案外观</b>：靛蓝齐肩 bob + 圆框眼镜、抱着旧书、安静</div>


</td>
</tr>
<tr>
<td align="center"><sub>（暂无立绘）</sub></td>
<td>

<div><b>⑤ 街角才艺少女</b> · 高中 · 地理/英语 · 商业街/社团</div>
<div><code>appearance</code>：发色 <code>#9f1239</code>、强调 <code>#ec4899</code>、<code>layered</code></div>
<div><b>草案外观</b>：酒红层次发 + 吉他拨片项链、牛仔外套、靠在书店门口</div>


</td>
</tr>
<tr>
<td align="center"><sub>（暂无立绘）</sub></td>
<td>

<div><b>⑥ 创客搭档学姐</b> · 高中 · 物理/化学 · 社团/图书馆</div>
<div><code>appearance</code>：发色 <code>#0f766e</code>、强调 <code>#14b8a6</code>、<code>ponytail</code></div>
<div><b>草案外观</b>：青绿马尾 + 格纹衬衫 + 工牌挂绳、手里拿元件盒</div>


</td>
</tr>
</table>

> 这 4 个现在是空槽，要变成真角色还需要：名字、个人线 5 章内容、立绘与表情。

---

## 8. 跑图清单（按收益 / 张数排）

| 优先级 | 内容 | 张数 | 说明 |
| --- | --- | --- | --- |
| **P0** | 林知夏 / 苏晚晴 / 陆沉舟 / 陈燃 各补 4 表情（happy / tired / shock / determined） | **16** | normal 用现有图当基准脸 |
| **P0** | 玩家 2 性别 × 3 学段 各补 4 表情 | **24** | 玩家每场都在 |
| **P1** | 妈妈 / 爸爸 / 老师 各补 4 表情 | **12** | 亲子场景观感 |
| **P2** | 4 个预留位立绘（h3/h4 初中+高中，h5/h6 高中） | **6** | 先把人画出来 |
| **P2** | 预留位表情（每人 4 张） | **16** | 取决于 P2 是否立项 |
| **P3** | CG（`cgSlots` 共 18 槽） | **18** | 横构图 1216×832，另一批 |

**合计 92 张；只做 P0 是 40 张。**

---

## 9. 命名与落盘（前端按此结构读取）

```
src/assets/art/sprites/
  {charId}_{stage}.webp            # 基准脸 = normal，如 boy_middle.webp
  {charId}_{stage}_{mood}.webp     # 表情差分，如 lin_zhixia_high_happy.webp
  {adultId}_{mood}.webp            # 成人无学段，如 mom_happy.webp
```

`mood` 取值与 `src/types/game.ts:260` 完全一致：`normal | happy | tired | shock | determined`
落盘后需在 `src/assets/art/index.ts:70-114` 的 `CHARACTER_SPRITES` 登记（现在只支持"一角色一学段一张"，加表情要再挂一层 `Record<mood, string>`，缺帧回退 `normal`）。

---

## 10. 跑图要点（避免角色漂移）

1. **先定基准**：先跑 normal，满意后拿它当参考图跑其余 4 表情；**不要拿上一张表情当下一张参考**（误差累积）。
2. **锁参数**：同角色固定 seed 与参考图，只改表情——正常 / 开心 / 疲惫 / 震惊 / 坚定 五版各跑一张，别的什么都不动。
3. **只改脸**：只动眉、眼、嘴、腮红、汗滴、泪光；身体、衣服、手臂姿势必须一致，否则叠进场景会"抽搐"。
4. **透明底**：导出后统一过一遍去背（rembg），检查发梢与手部无白边。
5. **验收**：缩到 **128px 高**排一列，同角色 5 张要"一眼同一人、五张不同情绪"；打散学段仍能认出是谁。
