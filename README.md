# 学生时代 2030 (Student Age 2030)

> 在线试玩：https://gx6zm.github.io/student-age-2030/

一款以当代中国 **2018–2030 十二年 K-12 求学之路** 为舞台的校园养成与轻策略模拟游戏（v0.3 起全面对标《学生时代》框架、数值曲线与校园手账 UI，详见 [开发断点与进度说明](./PROJECT_CHECKPOINT.md)）。你将从小学一年级背上书包起步，历经小升初、新高考 `3+1+2` 选科与 2030 届高考志愿，在成长、友情、青春恋爱与时代浪潮之间走出属于自己的结局。

## 核心玩法与特色

- **2018–2030 真实年代成长线与 6 城区大地图**
  - **78 回合学段推演**：小学（12 回合）→ 初中（24 回合）→ 高中（42 回合），不同年代还原对应生活方式与学习工具（小学用电话手表与纸质积累，初中以后迎来拍照搜题与生成式大模型）。
  - **6 城区自由探索**：教学楼、图书馆、阳光操场、社团与活动室（初中解锁）、街区与商店、温暖的家；角色分布于对应城区并可触发气泡对话与偶遇事件。
- **《学生时代》数值构筑与三轨资源**
  - **11 级核心三维 + 全加算倍率**：**体魄**决定体力恢复上限，**智力**与**情商**联动学习效率、社交容量（11 级、`1300/1600` 突破上限）与方法论/价值观解锁，搭配心情衰变、高年级学习压力与精力/动力/热情三轨管理。
  - **双分支对数平时分 & 父母三回合博弈**：基于随堂进度、主动学习与阶段复习提炼预测平时分，并支持和父母进行逻辑/情感/毅力三回合议价博弈。
- **有思考的日常学习循环与 5×5 考场棋盘**
  - **今日灵感热区 & 举一反三**：文理交替触发额外思维收益，连续死磕同科存在边际疲劳；学习中偶发硬核提问与 **AI 找茬**（揪出模型推导幻觉，挤干虚假掌握度）。
  - **升学大考 5×5「脑洞翻格连线」**：串联同科格叠加连击、踩灵光格翻倍得分、借同伴透视破雾并挑战压轴真题，冲击交卷铃结算发挥加成。
- **男性向「6 女主角 + 2 男兄弟」成长羁绊**
  - **核心已实装线**：**林知夏**（发小，小学起）、**苏晚晴**（理性转校生，高中起）含完整 5 幕个人剧情、对数概率表白与恋爱亲密度；**陆沉舟**、**陈燃**为纯兄弟挚友线。
  - **预留扩充槽位**：已为 4 位待定女角色（`heroine_3` ~ `heroine_6`）预留角色卡、3 格 CG 画廊槽位及 5 幕占位剧情架构。
- **校园手账 7 页签界面 · 跨周目继承 · 流畅离线**
  - 统一暖纸校园手账风格整合 档案 / 学业 / 构筑 / 羁绊 / 书架 / 画廊 / 手账 7 大页签，支持跨周目荣誉商店、默认流畅模式及单文件离线 HTML 打包。

## 技术栈

- **前端框架**：Vue 3 + TypeScript + Vite 6
- **测试套件**：Vitest + `vue-tsc`
- **单文件打包**：`vite-plugin-singlefile`

## 本地开发与构建

```bash
# 1. 安装依赖（推荐使用 Node 20 / 22）
npm install

# 2. 启动开发服务器
npm run dev

# 3. 类型检查与单元测试
npm run typecheck
npm run test

# 4. 生产构建（输出到 dist/）
npm run build

# 5. 构建单文件离线 HTML（输出到 dist-single/index.html）
npm run build:single
```

## GitHub Pages 自动部署说明

仓库已内置 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 工作流，每次推送到 `main` 分支后会自动完成依赖安装、类型检查、单元测试与构建，并部署 `dist/` 目录：

1. 将本仓库推送至 GitHub 的 `main` 分支；
2. 打开仓库页面 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**；
3. 等待工作流运行完成后，即可通过 GitHub Pages 生成的公开链接直接在线游玩。

## 以后怎么更新内容

### 1. 本机修改并自动发布线上版本

改完代码或新增剧情后，建议先本地验证再推送到 `main`，GitHub Actions 会自动测试、重新构建并刷新在线网页：

```bash
# 本地校验类型检查与单元测试
npm run typecheck
npm run test

# 提交并推送到 GitHub（会触发自动构建部署）
git add .
git commit -m "feat: update game content"
git push
```

### 2. 换电脑继续开发

```bash
git clone https://github.com/GX6zm/student-age-2030.git
cd student-age-2030
npm install
npm run dev
```

### 3. 常见内容扩展目录指引

- `PROJECT_CHECKPOINT.md`：当前断点说明、平衡测试基线与后续待办清单
- `src/data/characters.ts` / `src/data/characterRoutes.ts`：6 女 + 2 男角色定义、40 幕个人线章节与 2030 后日谈
- `src/data/locations.ts` / `src/data/actions.ts`：6 城区地图锚点与分地点行动列表
- `src/data/studentAgeRules.ts`：三维阈值、社交容量、学习压力与对数公式常数表
- `src/data/events.ts`：各学段日常随机与节点 AVG 事件
- `src/data/booksAndKeepsakes.ts`：书店藏书与珍视物品收藏柜定义
- `src/data/minigameBank.ts`：随堂提问、大考压轴题与 AI 找茬题库
- `src/data/parents.ts`：和爸妈交流话题与各阶段家庭对话

