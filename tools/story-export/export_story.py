# -*- coding: utf-8 -*-
"""原作《学生时代》(StudentAge) 剧情文本导出器。

输入：已 dump 的配置表 JSON（TalkCfg / OptionCfg / PersonCfg ...）
输出：
    <OUT>/00_全量台词.tsv              89k 行，id + 说话人 + 文本（可直接 grep）
    <OUT>/01_全部剧情/<前缀>_<标签>.txt  按 id 前缀分组的成篇剧情
    <OUT>/02_个人线/肖清雅.txt
    <OUT>/02_个人线/薛诗蕾.txt
    <OUT>/03_选项.tsv
    <OUT>/04_其他文本/<表名>.tsv
    <OUT>/README.md
"""
import json
import os
import re
from collections import Counter, defaultdict, deque

# 归档版：路径可用环境变量覆盖（SA_CFG 指向配置表 JSON 目录，SA_OUT 指向输出目录）
BASE = os.environ.get('SA_CFG') or r'C:\Users\高新一中\Documents\deepseek-harness\default-workspace\_ui-tools\orig\cfg'
OUT = os.environ.get('SA_OUT') or r'C:\Users\高新一中\Desktop\原作剧情文本'

TAG_RE = re.compile(r'<[^>]+>')
# 运行时常量：{0}/{1} 固定是主角名，其余 {n} 是亲属/昵称占位
PLACEHOLDER = {'{0}': '白雨', '{1}': '白雨'}
# 纯 UI 选项（确定 / 关闭 …），没有分支时直接丢弃
UI_OPTIONS = {'确定', '好的', '继续', '知道了', '关闭', '返回', '取消', '是', '否', '下一步', '上一页'}
# 个人线角色：名字 -> 需要的 id 前缀（男生/女生视角两套）
ROUTES = {
    '肖清雅': ['3202'],
    '薛诗蕾': ['3201', '7201'],
}
# 额外收进个人线的小卡（小学日常闲聊卡）
ROUTE_EXTRA = {
    '肖清雅': ['1005'],
    '薛诗蕾': ['1055'],
}

# (表名, [字段...], 中文标签) —— 按顺序取第一个非空字段
OTHER_TABLES = [
    ('EndingPartCfg', ['title', 'desc'], '结局片段'),
    ('NewsCfg', ['title', 'content'], '新闻'),
    ('NewsCommentCfg', ['content'], '新闻评论'),
    ('KZoneContentCfg', ['content'], 'K圈动态'),
    ('KZoneCommentCfg', ['content'], 'K圈评论'),
    ('PhoneMsgCfg', ['content'], '手机短信'),
    ('AchievementCfg', ['name'], '成就'),
    ('ChronologyCfg', ['title', 'desc'], '人生轨迹'),
    ('MottoCfg', ['desc'], '格言'),
    ('BookCfg', ['name', 'desc'], '书籍'),
    ('MovieCfg', ['name', 'talks'], '电影'),
    ('TVCfg', ['name'], '电视节目'),
    ('ItemCfg', ['name', 'desc'], '物品'),
    ('GuideCfg', ['tips'], '新手引导提示'),
    ('WikiCfg', ['name', 'contents'], '百科'),
    ('CGCfg', ['name'], 'CG'),
    ('TextCfg', ['text'], '机制说明'),
    ('LoadingTxtCfg', ['txt'], '加载提示'),
]


def load(name):
    p = os.path.join(BASE, name)
    if not os.path.exists(p):
        return None
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def clean(text):
    if not text:
        return ''
    t = TAG_RE.sub('', str(text)).replace('\\n', '\n')
    for k, v in PLACEHOLDER.items():
        t = t.replace(k, v)
    return t.strip()


def main():
    talk = load('TalkCfg')
    opt = load('OptionCfg')
    person = load('PersonCfg')
    names = {int(k): (v.get('name') or f'人物{k}') for k, v in person.items()}
    names[-1] = '旁白'
    names[0] = names.get(0, '主角')

    nodes = sorted(int(k) for k in talk)
    node_set = set(nodes)

    # ---------- 台词图 ----------
    fwd = defaultdict(list)
    for k, v in talk.items():
        i = int(k)
        for key in ('nextTalk', 'nextTalk2'):
            for t in (v.get(key) or []):
                t = int(t)
                if t in node_set:
                    fwd[i].append(t)
        for oid in (v.get('option') or []):
            o = opt.get(str(int(oid)))
            if not o:
                continue
            for key in ('talkId', 'talkId2'):
                for t in (o.get(key) or []):
                    t = int(t)
                    if t in node_set:
                        fwd[i].append(t)

    def speaker(v):
        who = '、'.join(names.get(int(r), str(r)) for r in (v.get('roleIds') or []) if int(r) >= 0)
        if not who and (v.get('roleName') or '').strip():
            who = str(v['roleName']).strip()
        return who or '旁白'

    os.makedirs(OUT, exist_ok=True)

    # ---------- 00 全量台词 ----------
    with open(os.path.join(OUT, '00_全量台词.tsv'), 'w', encoding='utf-8-sig', newline='') as f:
        f.write('id\t说话人\t文本\n')
        for n in nodes:
            v = talk[str(n)]
            txt = clean(v.get('content'))
            if not txt:
                continue
            f.write(f'{n}\t{speaker(v)}\t{txt.replace(chr(10), " / ")}\n')

    # ---------- 03 选项 ----------
    with open(os.path.join(OUT, '03_选项.tsv'), 'w', encoding='utf-8-sig', newline='') as f:
        f.write('id\t选项文本\n')
        for k, v in sorted(opt.items(), key=lambda kv: int(kv[0])):
            c = clean(v.get('content'))
            if c:
                f.write(f'{k}\t{c.replace(chr(10), " ")}\n')

    # ---------- 04 其他文本 ----------
    other_dir = os.path.join(OUT, '04_其他文本')
    os.makedirs(other_dir, exist_ok=True)
    for old in os.listdir(other_dir):
        os.remove(os.path.join(other_dir, old))
    for table, fields, label in OTHER_TABLES:
        d = load(table)
        if not d:
            continue
        rows = []
        for k, v in sorted(d.items(), key=lambda kv: kv[0]):
            if not isinstance(v, dict):
                continue
            parts = []
            for field in fields:
                raw = v.get(field)
                if isinstance(raw, list):
                    raw = ' '.join(clean(x) for x in raw if clean(x))
                txt = clean(raw)
                if txt:
                    parts.append(txt)
            if parts:
                rows.append((k, ' ｜ '.join(parts).replace('\n', ' ')))
        if not rows:
            continue
        with open(os.path.join(other_dir, f'{table}_{label}.tsv'), 'w', encoding='utf-8-sig', newline='') as f:
            f.write('id\t文本\n')
            for k, val in rows:
                f.write(f'{k}\t{val}\n')
        print(f'  {table}: {len(rows)} 行')

    # ---------- 并查集分片 ----------
    parent = {n: n for n in nodes}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for i, outs in fwd.items():
        for j in outs:
            ri, rj = find(i), find(j)
            if ri != rj:
                parent[rj] = ri

    comps = defaultdict(list)
    for n in nodes:
        comps[find(n)].append(n)

    # ---------- 逐片还原 ----------
    scenes = []      # (min_id, max_id, lines, actors)
    for comp in comps.values():
        has_pred = set()
        for i in comp:
            for j in fwd.get(i, ()):
                has_pred.add(j)
        roots = sorted(n for n in comp if n not in has_pred) or [min(comp)]
        lines, actors = [], Counter()
        seen = set()

        def walk(n, depth):
            """深度优先，选项分支单独缩进，避免两条分支的文字交错。"""
            if n in seen:
                return
            seen.add(n)
            pad = '　' * depth
            v = talk[str(n)]
            for r in (v.get('roleIds') or []):
                if int(r) > 0:
                    actors[names.get(int(r), str(r))] += 1
            txt = clean(v.get('content'))
            if txt:
                lines.append(f'{pad}{speaker(v)}：{txt}')
            opts = []
            for oid in (v.get('option') or []):
                o = opt.get(str(int(oid)))
                if o:
                    opts.append((oid, o))
            if opts:
                for oid, o in opts:
                    c = clean(o.get('content'))
                    branches = []
                    for key in ('talkId', 'talkId2'):
                        for t in (o.get(key) or []):
                            t = int(t)
                            if t in node_set:
                                branches.append(t)
                    if not branches and c in UI_OPTIONS:
                        continue
                    lines.append(f'{pad}　【选项 {oid}】{c}')
                    for t in branches:
                        walk(t, depth + 1)
            else:
                for t in sorted(fwd.get(n, ())):
                    walk(t, depth)

        for r in roots:
            walk(r, 0)
        for n in sorted(comp):
            if n not in seen:
                walk(n, 0)
        if not lines:
            continue
        scenes.append((min(comp), max(comp), lines, actors))

    scenes.sort(key=lambda s: s[0])

    # ---------- 01 按前缀分组 ----------
    all_dir = os.path.join(OUT, '01_全部剧情')
    os.makedirs(all_dir, exist_ok=True)
    groups = defaultdict(list)
    for s in scenes:
        sid = str(s[0])
        groups[sid[:4] if len(sid) >= 4 else f'短{sid}'].append(s)

    index_rows = []
    used = set()
    for key in sorted(groups, key=lambda k: (len(k), k)):
        lst = groups[key]
        who = Counter()
        for s in lst:
            who.update(s[3])
        top = '、'.join(a for a, _ in who.most_common(3)) or '旁白'
        label = re.sub(r'[\\/:*?"<>|\s]', '', top)[:12] or '杂项'
        fname = f'{key}_{label}.txt'
        n = 2
        while fname in used:
            fname = f'{key}_{label}_{n}.txt'
            n += 1
        used.add(fname)
        with open(os.path.join(all_dir, fname), 'w', encoding='utf-8') as f:
            f.write(f'# 前缀 {key}｜{len(lst)} 个场景｜出场：{top}\n')
            for s in lst:
                head = next((l for l in s[2] if not l.startswith('　【选项】')), '')
                f.write(f'\n\n===== 场景 {s[0]}..{s[1]}｜{head[:60]} =====\n\n')
                f.write('\n'.join(s[2]))
            f.write('\n')
        index_rows.append((key, len(lst), sum(len(s[2]) for s in lst), top, fname))

    with open(os.path.join(OUT, '01_全部剧情_索引.tsv'), 'w', encoding='utf-8-sig', newline='') as f:
        f.write('前缀\t场景数\t行数\t主要出场\t文件\n')
        for r in index_rows:
            f.write('\t'.join(str(x) for x in r) + '\n')

    # ---------- 02 个人线 ----------
    route_dir = os.path.join(OUT, '02_个人线')
    os.makedirs(route_dir, exist_ok=True)
    summary = []
    for name, prefixes in ROUTES.items():
        picked, seen_body, dup = [], set(), 0
        for s in scenes:
            sid = str(s[0])
            in_route = any(sid.startswith(p) for p in prefixes) or any(
                sid.startswith(p) for p in ROUTE_EXTRA.get(name, []))
            if not in_route:
                continue
            body = '\n'.join(s[2])
            # 32xx / 72xx 是同一段剧情的两个视角版本：文案完全相同的不重复收录
            if sid.startswith('72') or sid.startswith('71'):
                if body in seen_body:
                    dup += 1
                    continue
            else:
                seen_body.add(body)
            picked.append(s)
        picked.sort(key=lambda s: s[0])
        with open(os.path.join(route_dir, f'{name}.txt'), 'w', encoding='utf-8') as f:
            f.write(f'# {name} 个人线（按 id 顺序）\n')
            f.write(f'# 前缀 {", ".join(prefixes + ROUTE_EXTRA.get(name, []))}｜{len(picked)} 个场景')
            f.write(f'（另有 {dup} 个女生视角场景与男生视角文案完全相同，已跳过）\n')
            for s in picked:
                head = next((l for l in s[2] if not l.startswith('　【选项】')), '')
                f.write(f'\n\n===== 场景 {s[0]}..{s[1]}｜{head[:60]} =====\n\n')
                f.write('\n'.join(s[2]))
            f.write('\n')
        lines = sum(len(s[2]) for s in picked)
        summary.append((name, len(picked), lines, dup))
        print(f'{name}: {len(picked)} 场景 / {lines} 行（跳过重复 {dup}）')

    # ---------- README ----------
    with open(os.path.join(OUT, 'README.md'), 'w', encoding='utf-8') as f:
        f.write('# 原作《学生时代》(StudentAge) 剧情文本导出\n\n')
        f.write('数据来自 Steam 版游戏资源里的配置表（`StudentAge_Data` → `TalkCfg` 等 303 张表），')
        f.write('用 UnityPy 读取 `data.unity3d` 后 JSON 化，再按台词图的连通关系还原成场景。\n\n')
        f.write(f'- 台词节点：**{len(nodes)}**\n- 还原场景：**{len(scenes)}**\n')
        f.write(f'- 前缀分组：**{len(groups)}**\n\n')
        f.write('## 目录\n\n')
        f.write('| 文件 | 内容 |\n| --- | --- |\n')
        f.write('| `00_全量台词.tsv` | 全部台词，`id / 说话人 / 文本`，可 grep |\n')
        f.write('| `01_全部剧情/` | 按 id 前缀分组的成篇文本，一个文件 = 一条剧情线/一组场景 |\n')
        f.write('| `01_全部剧情_索引.tsv` | 上面的清单（前缀、场景数、行数、主要出场） |\n')
        f.write('| `02_个人线/` | 肖清雅、薛诗蕾（“搞数学”的那位）个人线全文 |\n')
        f.write('| `03_选项.tsv` | 全部选项文本 |\n')
        f.write('| `04_其他文本/` | 新闻、K 圈动态、短信、结局片段、成就、人生轨迹等 |\n\n')
        f.write('## id 规则（观察所得）\n\n')
        f.write('台词 id 为 9 位时形如 `AABBCDDDD`：`32xx` / `72xx` 是同一条线的**两个视角版本**')
        f.write('（男生版 / 女生版，部分场景文案完全相同，部分因配角不同而不同），')
        f.write('第 5 位为角色线槽位（1 薛诗蕾、2 肖清雅、3 谭梓君、4 罗晓纯、5 林嘉宇、6 孟怀安、7 程良），')
        f.write('末尾为该线内的场景序号。\n\n')
        f.write('## 阅读提示\n\n')
        f.write('- **双视角**：同一个场景常有两份（`32xx` 男生版 / `72xx` 女生版），文案多数相同、少量因配角不同而不同，')
        f.write('两份都保留，文件名前缀即可区分。\n')
        f.write('- **选项**：形如 `　【选项 id】文本`，其后的缩进行是该选项的分支剧情；选项不唯一时分支会依次列出。\n')
        f.write('- **占位符**：`{0}` / `{1}` 是主角名（已替换为默认名「白雨」），`{2}{3}{5}{7}{8}{9}` 是亲属称呼/昵称，')
        f.write('运行时由玩家设定的称呼替换，这里原样保留。\n')
        f.write('- **说话人**：`旁白` 为无立绘的叙述；多人同说时用「、」连接（如 `白雨、肖清雅`）。\n\n')
        f.write('## 怎么用\n\n')
        f.write('```\n')
        f.write('rg "关键词" 00_全量台词.tsv            # 全库搜台词，能直接拿到 id\n')
        f.write('打开 01_全部剧情_索引.tsv              # 先看哪条线有你要的剧情\n')
        f.write('打开 01_全部剧情/3201_*.txt            # 薛诗蕾线的成篇文本\n')
        f.write('```\n\n')
        f.write('## 个人线规模\n\n')
        f.write('| 角色 | 场景 | 行数 | 说明 |\n| --- | --- | --- | --- |\n')
        for name, n, lines, dup in summary:
            f.write(f'| {name} | {n} | {lines} | 已跳过 {dup} 个与男生视角完全重复的场景 |\n')
    print(f'输出目录 {OUT}')


if __name__ == '__main__':
    main()
