# -*- coding: utf-8 -*-
"""分析分片：按角色统计分片归属，确认个人线的 id 规律。"""
import os
import re
from collections import Counter, defaultdict

STORY = r'C:\Users\高新一中\Documents\deepseek-harness\default-workspace\_ui-tools\orig\story'
INDEX = os.path.join(STORY, 'index.tsv')

rows = []
with open(INDEX, encoding='utf-8-sig') as f:
    header = f.readline()
    for line in f:
        parts = line.rstrip('\n').split('\t')
        if len(parts) < 7:
            continue
        sid, n, lo, hi, actors, head, fname = parts
        rows.append((int(sid), int(n), lo, hi, actors, head, fname))

TARGETS = {'肖清雅': [], '薛诗蕾': [], '孟怀安': [], '罗晓纯': [], '谭梓君': [], '林嘉宇': [], '程良': []}
for r in rows:
    for t in TARGETS:
        m = re.search(t + r'×(\d+)', r[4])
        if m:
            TARGETS[t].append((r[0], r[1], r[2], r[3], int(m.group(1)), r[5]))
for t, lst in TARGETS.items():
    lst.sort(key=lambda x: x[2])
    tot = sum(x[4] for x in lst)
    print(f'== {t}  分片 {len(lst)}  台词 {tot}')
    for sid, n, lo, hi, c, head in lst[:14]:
        print(f'   {lo}..{hi}  {n:>4}节点  本人{c:>4}  {head[:40]}')
    if len(lst) > 14:
        print(f'   … 其余 {len(lst) - 14} 片')
    print()

# id 前缀规律
prefix = Counter()
for r in rows:
    prefix[r[2][:5]] += 1
print('分片数按前 5 位：', sorted(prefix.items())[:40])
