# 原作剧情文本导出脚本（归档）

从 Steam 版《学生时代》(StudentAge) 的资源里把**全部剧情文本**还原成可读文档的一组脚本。
本次产出在 `C:\Users\高新一中\Desktop\原作剧情文本`（302 个文件 / 17.4 MB），产物结构见该目录 `README.md`。

## 链路

```
StudentAge_Data\StreamingAssets\aa\**\cfgs_assets_*.bundle
  └─ dump_cfgs.py      UnityPy 逐个 TextAsset(m_Script) 落盘为 JSON
        └─ <cfg 目录>\TalkCfg / OptionCfg / PersonCfg / EvtCfg ...
              └─ export_story.py   并查集分片 + DFS 还原 → 00_全量台词.tsv / 01_全部剧情 / 02_个人线 / 03_选项 / 04_其他文本
```

- `dump_cfgs.py`：读 `data.unity3d` 里的 `cfgs_assets_*` bundle，把每张配置表导出成 JSON（303 张表）。
- `extract_story.py`：早期的连通分量尝试（O(n²)，已被 `export_story.py` 取代，仅作历史记录保留）。
- `analyze_story.py`：抽样 / 统计 / 找关键台词（开发时的探针脚本）。
- `group_story.py`：按 id 前缀给场景分组，产出索引用。
- `export_story.py`：**主脚本**，产出全部成品。

## 用法

```bash
# 1) 依赖：Python 3.11+、UnityPy（pip install UnityPy）
# 2) 从游戏资源 dump 配置表
set SA_AA=C:\path\to\StudentAge_Data\StreamingAssets\aa
set SA_CFG=C:\path\to\cfg-json
python dump_cfgs.py

# 3) 还原成文档
set SA_OUT=C:\path\to\输出目录
python export_story.py
```

路径都可用环境变量覆盖：`SA_AA`（游戏资源目录）、`SA_CFG`（配置表 JSON 目录）、`SA_OUT`（输出目录）。不设置时用脚本内的默认路径。

## 核心规则（还原逻辑，改脚本前先读）

- 台词 id 为 9 位时形如 `AABBCDDDD`：`31xx`/`32xx` 是**男生版**，`71xx`/`72xx` 是**女生版**；第 5 位是角色线槽位（1 薛诗蕾、2 肖清雅、3 谭梓君、4 罗晓纯、5 林嘉宇、6 孟怀安、7 程良）；末尾是线内场景序号。
- 场景 = 台词图的一个连通分量（`nextTalk` / `nextTalk2` / `option → talkId` / `talkId2` 连边），并查集求分量。
- 分量内必须用 **DFS** 走：选项处输出 `　【选项 id】文本`，分支缩进一层。BFS 会把两条分支的文字交错成一段。
- `{0}` / `{1}` 是主角名（替换成默认名「白雨」）；`{2}{3}{5}{7}{8}{9}` 是亲属称呼/昵称，运行时由玩家设定替换，保留原样。
- 纯 UI 选项（「确定 / 好的 / 继续」等无分支项）丢弃。

## 已知限制

- UnityPy 1.25.4 读 `data.unity3d` 里的 Texture2D 会报 `Expected to read 144 bytes, but only read 120 bytes`，所以贴图是绕开 data 走 `aa` 下的 bundle 解出来的；文本不受影响。
- 少数台词里残留 `{93104}` / `{95104}` 这类未解析占位符（约 270 处，另一种命名空间），按原样输出未做映射。
- 只导出文本，不含立绘、语音、CG。
