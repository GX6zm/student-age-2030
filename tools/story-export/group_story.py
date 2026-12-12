# -*- coding: utf-8 -*-
"""按 id 前缀分组统计，给最终导出定结构。"""
import os
import re
from collections import Counter, defaultdict

STORY = r'C:\Users\高新一中\Documents\deepseek-harness\default-workspace\_ui-tools\orig\story'
rows = []
with open(os.path.join(STORY, 'index.tsv'), encoding='utf-8-sig') as f:
    f.readline()
    for line in f:
        p = line.rstrip('\n').split('\t')
        if len(p) >= 7:
            rows.append((int(p[0]), int(p[1]), p[2], p[3], p[4], p[5], p[6]))

g = defaultdict(list)
for r in rows:
    lo = r[2]
    key = lo[:4] if len(lo) >= 4 else ('短' + lo[0])
    g[key].append(r)

print(f'分片 {len(rows)}  分组 {len(g)}')
for k in sorted(g, key=lambda x: (len(x), x)):
    lst = sorted(g[k], key=lambda r: r[2])
    nodes = sum(r[1] for r in lst)
    who = Counter()
    for r in lst:
        for m in re.finditer(r'([^、×]+)×(\d+)', r[4]):
            who[m.group(1)] += int(m.group(2))
    top = '、'.join(f'{a}{c}' for a, c in who.most_common(3))
    print(f'  {k:<6} 分片{len(lst):>4}  节点{nodes:>5}  id {lst[0][2]}..{lst[-1][3]}  {top[:40]}')
