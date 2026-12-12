# -*- coding: utf-8 -*-
"""从原作配置表还原剧情文本。

数据来源：StudentAge/StudentAge_Data 里的 cfg 表（已由 dump 脚本导成 JSON）
    TalkCfg      台词节点（content / roleIds / nextTalk / option）
    OptionCfg    选项（content + talkId 分支）
    PersonCfg    人物（id → name）
    EvtCfg       事件（触发入口，用于给分片起名）

输出：
    out_dir/talk_all.tsv          全量台词（id, 说话人, 文本），可直接 grep
    out_dir/scenes/NNNN_*.txt     按连通分片还原的成篇剧情
    out_dir/index.tsv             分片清单（编号/节点数/出场角色/首句）
"""
import json
import os
import re
import sys
from collections import Counter, defaultdict, deque

BASE = r'C:\Users\高新一中\Documents\deepseek-harness\default-workspace\_ui-tools\orig\cfg'
OUT = r'C:\Users\高新一中\Documents\deepseek-harness\default-workspace\_ui-tools\orig\story'

TAG_RE = re.compile(r'<[^>]+>')


def load(name):
    with open(os.path.join(BASE, name), encoding='utf-8') as f:
        return json.load(f)


def clean(text):
    if not text:
        return ''
    text = TAG_RE.sub('', str(text))
    return text.replace('\\n', '\n').strip()


def main():
    talk = load('TalkCfg')
    opt = load('OptionCfg')
    person = load('PersonCfg')

    names = {int(k): (v.get('name') or f'人物{k}') for k, v in person.items()}
    names[-1] = '旁白'
    nodes = sorted(int(k) for k in talk)
    node_set = set(nodes)

    # ---------- 边（台词流） ----------
    fwd = defaultdict(list)   # talk -> 后续 talk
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

    # ---------- 并查集 ----------
    parent = {n: n for n in nodes}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    for i, outs in fwd.items():
        for j in outs:
            union(i, j)

    comps = defaultdict(list)
    for n in nodes:
        comps[find(n)].append(n)

    # ---------- 全量 TSV ----------
    os.makedirs(OUT, exist_ok=True)
    tsv = os.path.join(OUT, 'talk_all.tsv')
    with open(tsv, 'w', encoding='utf-8-sig', newline='') as f:
        f.write('id\t说话人\t文本\n')
        for n in nodes:
            v = talk[str(n)]
            who = '、'.join(names.get(int(r), str(r)) for r in (v.get('roleIds') or []) if int(r) >= 0)
            if not who and (v.get('roleName') or '').strip():
                who = str(v['roleName']).strip()
            txt = clean(v.get('content'))
            if not txt and not who:
                continue
            f.write(f'{n}\t{who}\t{txt.replace(chr(10), " / ")}\n')

    # ---------- 分片还原 ----------
    scene_dir = os.path.join(OUT, 'scenes')
    os.makedirs(scene_dir, exist_ok=True)
    index = []
    ranked = sorted(comps.values(), key=len, reverse=True)
    for sid, comp in enumerate(ranked, 1):
        comp_set = set(comp)
        # 起点：分量内没有前驱的节点（按 id 升序，先讲早期剧情）
        has_pred = set()
        for i in comp:
            for j in fwd.get(i, ()):
                has_pred.add(j)
        roots = sorted(n for n in comp if n not in has_pred) or [min(comp)]

        order, seen = [], set()
        for r in roots:
            dq = deque([r])
            while dq:
                x = dq.popleft()
                if x in seen:
                    continue
                seen.add(x)
                order.append(x)
                for y in sorted(fwd.get(x, ())):
                    if y not in seen:
                        dq.append(y)
        for n in comp:          # 兜底：孤岛
            if n not in seen:
                order.append(n)
                seen.add(n)

        lines = []
        for n in order:
            v = talk[str(n)]
            who = '、'.join(names.get(int(r), str(r)) for r in (v.get('roleIds') or []) if int(r) >= 0)
            if not who and (v.get('roleName') or '').strip():
                who = str(v['roleName']).strip()
            if not who:
                who = '旁白'
            txt = clean(v.get('content'))
            if txt:
                lines.append(f'{who}：{txt}')
            for oid in (v.get('option') or []):
                o = opt.get(str(int(oid)))
                if o and clean(o.get('content')):
                    lines.append(f'　【选项】{clean(o.get("content"))}')

        actor = Counter()
        for n in order:
            for r in (talk[str(n)].get('roleIds') or []):
                if int(r) > 0:
                    actor[names.get(int(r), str(r))] += 1
        lead = '、'.join(f'{a}×{c}' for a, c in actor.most_common(3)) or '旁白'
        head = next((l for l in lines if not l.startswith('　【选项】')), '')
        title = re.sub(r'[\\/:*?"<>|\r\n\t]', ' ', head[:40]).strip() or f'片段{sid}'
        fname = f'{sid:04d}_{min(comp)}-{max(comp)}_{title[:24]}.txt'
        with open(os.path.join(scene_dir, fname), 'w', encoding='utf-8') as f:
            f.write(f'# 分片 {sid}｜{len(comp)} 节点｜id {min(comp)}..{max(comp)}\n')
            f.write(f'# 出场：{lead}\n# 首句：{head[:80]}\n\n')
            f.write('\n\n'.join(lines))
            f.write('\n')
        index.append((sid, len(comp), min(comp), max(comp), lead, head[:60], fname))

    with open(os.path.join(OUT, 'index.tsv'), 'w', encoding='utf-8-sig', newline='') as f:
        f.write('编号\t节点数\tid起\tid止\t出场\t首句\t文件\n')
        for row in index:
            f.write('\t'.join(str(x) for x in row) + '\n')

    print(f'节点 {len(nodes)}  分片 {len(ranked)}  最大分片 {[len(c) for c in ranked[:10]]}')
    print(f'输出 {OUT}')
    for row in index[:12]:
        print(f'  {row[0]:>4}  {row[1]:>6}  {row[2]}..{row[3]}  {row[4][:30]}')


if __name__ == '__main__':
    sys.setrecursionlimit(10000)
    main()
