# 图标提示词索引

两批分开，先做物品。

| 批次 | 文件 | 张数 | 生成方式 |
|---|---|---|---|
| **① 纯物品**（先做） | [ICON_PROMPTS_OBJECTS.md](./ICON_PROMPTS_OBJECTS.md) | 26 + 6 可选 | **拼版生成，4 次出完**，脚本自动切图 |
| **② 有角色**（后做） | [ICON_PROMPTS_CHARACTER.md](./ICON_PROMPTS_CHARACTER.md) | 33 | 一张一张生成，必须用设定图做参考 |

## 为什么物品能拼版、角色不能

物品之间不要求"长成同一个东西"，只要画风一致，拼在一张里反而**更统一**（同一束光、同一套线宽）。角色不行：一张 1024 拼 9 格，脸只剩一百来像素，最容易崩的就是脸；而且角色要靠 image-to-image 逐张对齐，拼版等于一次赌 9 次。

## 切图命令

拼版存下来后跑一次：

```
python _ui-tools/slice_sheet.py --sheet 拼版1.png --rows 3 --cols 3 \
  --out student-age-2030/src/assets/icons \
  --names obj-chinese,obj-math,obj-english,obj-physics,obj-chemistry,obj-biology,obj-politics,obj-history,obj-geography
```

四张拼版的 `--names` 顺序：

| 拼版 | rows×cols | names |
|---|---|---|
| 1 学科上 | 3×3 | `obj-chinese,obj-math,obj-english,obj-physics,obj-chemistry,obj-biology,obj-politics,obj-history,obj-geography` |
| 2 学科下 | 3×3 | `obj-computer,obj-sports,obj-music,obj-art,obj-psychology,obj-general,obj-exam,obj-notebook,obj-honor` |
| 3 系统 | 4×2 | `obj-money,obj-map,obj-menu,obj-save,obj-cert,obj-form,obj-grad,obj-phone` |
| 4 地点 | 3×2 | `obj-school,obj-playground,obj-library,obj-street,obj-home,obj-club` |

脚本会自动去边、补正方形、统一缩放；某格是空的会直接报出来（说明物品压到邻格了）。

## 两批的共同点

- 出图 **1024×1024**、PNG、透明底，游戏内缩到 32 / 48 / 64 使用。
- 风格规范每张都要粘一遍（两个文件里都有，起点各不相同，别混用）。
- 线宽 8%、单层平涂阴影、7 色配色板、不要文字。
- **验收就一条**：缩到 48×48 一眼能认出画的是什么。

## 命名

| 前缀 | 用途 | 例子 |
|---|---|---|
| `obj-` | 纯物品 | `obj-math.png`、`obj-map.png` |
| `act-` | 角色做动作（行动板） | `act-study.png`、`act-run.png` |
| `soc-` | 角色社交事件 | `soc-gift.png`、`soc-chat.png` |

放进 `src/assets/icons/` 即生效；缺图期间界面自动回落到现有线性图标，不会留空位。
