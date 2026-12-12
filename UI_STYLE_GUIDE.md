# 《学生时代 2030》UI 风格指南（v0.3 重制版）

> 参考基准：`C:\Users\高新一中\Desktop\Stuimg\` 中的 8 张《学生时代》游戏截图。
> 所有 UI 改动必须贴合这套语言：**奶油纸面 + 木纹描边 + 胶带标签 + 书法标题 + 场景化 HUD**。

## 1. 设计基调

- 整体是"手账 / 牛皮纸 / 木桌"的手绘文具质感，而不是现代扁平 SaaS。
- 纸面不纯白：`--paper #fbf3e3`、卡片 `--paper-card #fffdf6`、次级纸 `--paper-soft #f5e8cd`。
- 描边统一用暖木色 `--wood #b98b57`，内部再加 `inset 0 0 0 4px rgba(255,253,246,.7)` 的亮线，形成"木框 + 纸芯"。
- 标题用书法字体 `--font-display`（STKaiti / KaiTi），正文用 `--font-sans`。
- 强调色随学段变化（`[data-stage]`）：小学橙 `#c9762f`、初中蓝 `#4e7fb0`、高中靛 `#5765b8`，用 `var(--accent)`。
- 圆角：卡片 13px，弹窗 18px，胶囊 999px。阴影带 1~4px 的"纸片厚度"实心投影。

## 2. 可复用的全局原语（都定义在 `src/styles/main.css`，不要重复造）

| 类名 | 用途 |
| --- | --- |
| `.modal-backdrop` / `.modal-panel` | 弹窗遮罩与纸面弹窗（已内置木框、亮线、入场动画）；`.modal-panel.wide` 980px |
| `.modal-header` | 弹窗标题行（虚线分隔），内部 `h2` 已是书法字体 |
| `.tape-label` / `.modal-tape` | 黄色胶带标签；放在 `position: relative` 容器左上角，自动压边 |
| `.icon-square` | 小方形图标按钮（关闭键、顶栏图标） |
| `.btn-scene` / `.btn-primary` / `.btn-ghost` / `.btn-lg` | 场景按钮 / 主行动 / 次级 / 大号；`btn-primary` 是琥珀渐变 |
| `.paper-panel` / `.notebook-card` | 纸面容器 |
| `.label-cap` | 小写全角标签（"成绩单""当月支出"） |
| `.divider-dash` | 虚线分隔 |
| `.hud-chip` / `.res-chip` / `.attr-mark` | HUD 胶囊：通用信息 / 资源数值 / 属性角标 |
| `.progress-track` / `.progress-fill` | 进度条；`.progress-fill.energy/.charm/.study` 有配色 |
| `.badge` / `.badge-buff` / `.badge-debuff` | 状态角标：中性 / 正向 / 负向 |
| `.vn-box` / `.vn-name-tab` / `.vn-text` / `.vn-hint` | 视觉小说式对话框：白色大圆角、悬浮名牌、小字提示 |
| `.choice-stack` / `.choice-chip` | 竖排选项 |
| `.scene-logo` / `.title-menu` / `.title-menu-item` | 标题页（已由 TitleScreen 使用） |

## 3. 弹窗规范模板

```vue
<div class="modal-backdrop" @click.self="close">
  <div class="modal-panel">
    <span class="tape-label modal-tape">标题</span>
    <button class="icon-square modal-close" @click="close">✕</button>
    <div class="modal-header"><h2>标题</h2><span class="label-cap">副标题</span></div>
    <div class="modal-body">…</div>
    <div class="modal-actions"><button class="btn-scene btn-primary">确定</button></div>
  </div>
</div>
```

- 弹窗宽度默认 `min(760px, 92vw)`；`wide` 变体 980px；高度 `max-height: 86vh`，**body 内部滚动**，不要让木框被撑破。
- 关闭键统一右上角 `.icon-square`，不要用文字"关闭"。

## 4. 场景 HUD 规范（游戏内主界面）

- 顶栏：浮在场景上方的胶囊条，不占布局高度，`pointer-events` 只作用在胶囊上。
- 人物立绘：居中偏下，脚底必须有椭圆投影 `::after`，名字用胶囊名牌。
- 底部：左角色卡（圆头像 + 三条属性条）、中地点胶囊条、右设备入口 + 琥珀色"下一回合"。
- 行动面板：贴右侧、纸面卡、每行"标题 + 小字说明 + 右侧消耗角标"，不超过 560px 高。
- 所有文字都要有暗底或阴影，绝不把浅色字直接压在高亮场景图上。

## 5. 文案与排版

- 标题用书法体，正文 13~15px、行高 1.75；数字一律 `font-variant-numeric: tabular-nums`。
- 正向 `#2f6b40`，负向 `#96322c`，提示 `--ink-soft`。
- 少用纯黑纯白；分隔用虚线而不是实线边框堆叠。

## 6. 组件约定

- 只改 `<template>` 与 `<style scoped>`，**业务逻辑、store 调用、props/emit 保持不变**。
- 新增样式一律写在组件 `scoped` 里；**禁止改 `src/styles/main.css`**（主 Agent 维护）。
- 不引入新依赖，不新增图片资源（现有 `public/` 里的美术资源够用）。
- 动效 0.16~0.28s，`transform/opacity` 优先。

## 6.5 图标（v0.3.2 起）

- 所有图标统一走 `UiIcon`，**不要直接 `<img src=".../obj-x.png">`**：
  ```vue
  <UiIcon name="math" :size="20" />        <!-- 学科 / 系统 / 地点语义名 -->
  <UiIcon name="money" :size="18" chip />  <!-- 小面板里需要托底时加 chip -->
  ```
- `name` 的取值：学科 `chinese math english physics chemistry biology politics history geography pe general`、系统 `money map menu save cert form grad phone notebook exam honor`、地点 `school playground library club street home`。
- 没有手绘素材时**自动回落** `GameIcon` 的线性图标（可传 `fallback` 指定名字），所以新增界面不必等美术。
- `chip` 用在小尺寸、多图标并排、或背景是奶油纸的场合；表格行、正文行内用裸图标即可。
- 尺寸约定：表格 / 正文行内 16–18，面板行首 20–24，标题 22，地图标签 24；**不要小于 16**（这批图标线宽约是物件的 2%，再小细节就糊了）。
- 出图与切图流程见 `ICON_PROMPTS.md`；验收用 `_ui-tools/preview_icons.py` 的 48/64/96 三档预览。

## 7. 验收清单

- [ ] 1440×900 无溢出、无遮挡、无横向滚动条
- [ ] 弹窗有胶带标题 + 右上关闭 + 木框纸面
- [ ] 没有残留的旧"白卡片 + 圆角 16px + 蓝色实心按钮"风格
- [ ] `node .\node_modules\vue-tsc\bin\vue-tsc.js --noEmit` 0 错误
- [ ] 截图自检通过
