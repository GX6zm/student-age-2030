# -*- coding: utf-8 -*-
import glob, os
import UnityPy
# 归档版：路径可用环境变量覆盖（SA_AA 指向 StreamingAssets/aa，SA_CFG 指向输出目录）
aa = os.environ.get('SA_AA') or r'C:\Users\高新一中\Downloads\xssd_92011\StudentAge\StudentAge_Data\StreamingAssets\aa'
out = os.environ.get('SA_CFG') or r'C:\Users\高新一中\Documents\deepseek-harness\default-workspace\_ui-tools\orig\cfg'
os.makedirs(out, exist_ok=True)
path = glob.glob(aa + r'\**\cfgs_assets_*.bundle', recursive=True)[0]
env = UnityPy.load(path)
rows = []
for obj in env.objects:
    if obj.type.name != 'TextAsset':
        continue
    d = obj.read()
    name = getattr(d, 'm_Name', '') or str(obj.path_id)
    s = getattr(d, 'm_Script', '')
    if isinstance(s, bytes):
        s = s.decode('utf-8', 'ignore')
    safe = ''.join(ch if (ch.isalnum() or ch in '._-') else '_' for ch in name)[:60]
    with open(os.path.join(out, safe), 'w', encoding='utf-8') as f:
        f.write(s)
    rows.append((name, len(s), s[:70].replace('\n', ' | ')))
rows.sort(key=lambda r: -r[1])
print(len(rows), 'text assets ->', out)
for n, size, head in rows[:45]:
    print(f'{size:>8} {n[:36]:38} {head[:56]}')
