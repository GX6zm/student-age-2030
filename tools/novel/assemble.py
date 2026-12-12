# -*- coding: utf-8 -*-
"""把 docs/novel/ 里的 24 章合订成一份 txt，并复制到桌面。

用法（在仓库根执行）：
    python tools/novel/assemble.py            # 体检 + 合订
    python tools/novel/assemble.py --check    # 只体检，不写文件
"""
import os
import re
import sys
import shutil

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NOVEL = os.path.join(REPO, 'docs', 'novel')
OUT_TXT = os.path.join(NOVEL, '学生时代_正文.txt')
DESKTOP = os.path.join(os.path.expanduser('~'), 'Desktop', '学生时代_正文.txt')

VOLUMES = {'卷一': 1, '卷二': 2, '卷三': 3}

NAME_RE = re.compile(r'^(卷[一二三])_第(\d{2})章_(.+?)\.md$')
HEAD_RE = re.compile(r'^第[0-9一二三四五六七八九十]+章 .+｜.+｜.+｜.+')
FOOT_RE = re.compile(r'^本章关系增量：')


def chapter_files():
    rows = []
    for name in os.listdir(NOVEL):
        m = NAME_RE.match(name)
        if not m:
            continue
        vol, num, title = m.group(1), int(m.group(2)), m.group(3)
        rows.append((VOLUMES[vol], num, title, os.path.join(NOVEL, name)))
    rows.sort(key=lambda r: (r[0], r[1]))
    return rows


def read_text(path):
    with open(path, encoding='utf-8-sig') as fh:
        return fh.read().replace('\r\n', '\n')


def natural(text):
    """粗略统计中文字数：只数汉字，不含标点与空白。"""
    return len(re.findall(r'[\u4e00-\u9fff]', text))


def analyze(rows):
    print('%-4s %-3s %-24s %6s %6s %5s %s' % ('卷', '章', '标题', '汉字', '段数', '场', '备注'))
    total = 0
    problems = []
    for vol, num, title, path in rows:
        if not os.path.exists(path):
            problems.append('缺文件：%s 第 %02d 章' % (title, num))
            continue
        raw = read_text(path)
        lines = raw.split('\n')
        body = [ln for ln in lines if ln.strip()]
        head_ok = bool(body) and bool(HEAD_RE.match(body[0]))
        foot_ok = bool(body) and bool(FOOT_RE.match(body[-1]))
        chars = natural(raw)
        scenes = ''
        m = re.search(r'场景数：(\d+)', raw)
        if m:
            scenes = m.group(1)
        notes = []
        if not head_ok:
            notes.append('缺章头')
        if not foot_ok:
            notes.append('缺章尾')
        years = re.findall(r'(?:19|20)\d{2}年', raw)
        if years:
            notes.append('出现年份:' + ','.join(years))
        banned = re.findall(r'仿佛|似乎|不禁|顿时|五味杂陈', raw)
        if banned:
            notes.append('禁用词:' + ','.join(banned))
        if chars < 2300:
            notes.append('字数偏少')
        if chars > 3500:
            notes.append('字数偏多')
        total += chars
        if notes:
            problems.append('%s 第%02d章：%s' % (title, num, '｜'.join(notes)))
        print('%-4s %-3s %-24s %6d %6d %5s %s' % (
            '卷' + '一二三'[vol - 1], '%02d' % num, title[:24], chars, len(body), scenes,
            '｜'.join(notes)))
    print('-' * 78)
    print('合计汉字：%d（约 %.1f 万字）／章数：%d' % (total, total / 10000.0, len(rows)))
    if problems:
        print('\n需要处理：')
        for p in problems:
            print(' -', p)
    return problems


def assemble(rows):
    parts = ['《学生时代》', '', '长篇成长小说 · 正文', '']
    last_vol = None
    for vol, num, title, path in rows:
        if not os.path.exists(path):
            continue
        if vol != last_vol:
            parts.extend(['', '=' * 40, '卷' + '一二三'[vol - 1], '=' * 40, ''])
            last_vol = vol
        parts.append(read_text(path).strip())
        parts.extend(['', ''])
    text = '\n'.join(parts).rstrip() + '\n'
    with open(OUT_TXT, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write(text)
    try:
        shutil.copyfile(OUT_TXT, DESKTOP)
        desk = '，已复制到桌面'
    except OSError as exc:
        desk = '，复制桌面失败：%s' % exc
    print('\n合订本：%s（%d 字节%s）' % (OUT_TXT, len(text.encode('utf-8')), desk))
    return OUT_TXT


def main():
    check_only = '--check' in sys.argv
    rows = chapter_files()
    problems = analyze(rows)
    if not check_only:
        assemble(rows)
    print('\nWARNINGS=%d' % len(problems))


if __name__ == '__main__':
    main()
