# -*- coding: utf-8 -*-
"""把 docs/CHARACTER_CARDS.md 直接渲染成 PNG 角色卡（只有左侧立绘 + 右侧人设说明，卡面不带 prompt）。

单一真源仍是 md：本脚本解析 md 里的 <table> 卡片，不重复维护文案。
运行：python render_cards.py            生成 docs/cards/*.png
      python render_cards.py --sheet    额外拼一张总览

用法：在仓库根执行 python tools/cards/render_cards.py --sheet
"""
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
MD = os.path.join(REPO, 'docs', 'CHARACTER_CARDS.md')
OUT = os.path.join(REPO, 'docs', 'cards')

S = 2  # 超采样倍率

FONT_DIR = os.path.join(os.environ.get('WINDIR', r'C:\Windows'), 'Fonts')


def _pick(*names):
    for n in names:
        p = os.path.join(FONT_DIR, n)
        if os.path.exists(p):
            return p
    return names[0]


F_REG = _pick('msyh.ttc', 'msyh.ttf', 'simhei.ttf')
F_BOLD = _pick('msyhbd.ttc', 'msyhbd.ttf', 'simhei.ttf')
F_MONO = _pick('consola.ttf', 'cour.ttf')

CREAM = (255, 249, 239)
PAPER = (250, 241, 224)
INK = (58, 44, 30)
MUTED = (122, 104, 82)
LINE = (214, 194, 166)
PROMPT_BG = (243, 231, 211)
PROMPT_INK = (86, 68, 46)

ACCENTS = {
    'boy': (78, 127, 176),
    'girl': (196, 122, 140),
    'lin_zhixia': (201, 118, 47),
    'su_wanqing': (107, 79, 168),
    'lu_chenzhou': (47, 93, 140),
    'chen_ran': (217, 130, 43),
    'mom': (201, 138, 91),
    'dad': (74, 111, 165),
    'teacher': (122, 106, 85),
    'heroine': (154, 139, 117),
}

_font_cache = {}


def font(path, size):
    key = (path, size)
    if key not in _font_cache:
        _font_cache[key] = ImageFont.truetype(path, size)
    return _font_cache[key]


RUN_RE = re.compile(r'<(/?)(b|code|i)>')


def strip_tags(text):
    return RUN_RE.sub('', text)


def parse_runs(text):
    runs, pos, style = [], 0, ''
    for m in RUN_RE.finditer(text):
        chunk = text[pos:m.start()]
        if chunk:
            runs.append((chunk, style))
        closing, tag = m.group(1) == '/', m.group(2)
        style = '' if closing else ('b' if tag == 'b' else 'code')
        pos = m.end()
    if pos < len(text):
        runs.append((text[pos:], style))
    return runs or [('', '')]


def char_font(ch, size, style, mono=False):
    if style == 'b':
        return font(F_BOLD, size)
    if ch.isascii() and (style == 'code' or mono):
        return font(F_MONO, size)
    return font(F_REG, size)


def runs_width(runs, size, mono=False):
    total = 0.0
    for text, style in runs:
        for ch in text:
            total += char_font(ch, size, style, mono).getlength(ch)
    return total


def draw_runs(d, x, y, runs, size, color, mono=False, bold_color=None):
    for text, style in runs:
        for ch in text:
            f = char_font(ch, size, style, mono)
            d.text((x, y), ch, font=f, fill=bold_color if (style == 'b' and bold_color) else color)
            x += f.getlength(ch)
    return x


TOK_RE = re.compile(r'[A-Za-z0-9][A-Za-z0-9#._/+\-%:]*|\s+|.', re.S)


def tokenize_runs(runs):
    out = []
    for text, style in runs:
        for tok in TOK_RE.findall(text):
            out.append((tok, style))
    return out


def wrap_runs(runs, size, max_w, mono=False):
    """按「英文单词 / 空白 / 单字」切词折行，避免把 ponytail 拆成 ponytai+l。"""
    toks = tokenize_runs(runs)
    lines, cur, cur_w = [], [], 0.0
    for tok, style in toks:
        w = sum(char_font(ch, size, style, mono).getlength(ch) for ch in tok)
        if tok.isspace():
            if cur:
                cur.append((tok, style))
                cur_w += w
            continue
        if cur_w + w > max_w and cur:
            while cur and cur[-1][0].isspace():
                cur_w -= sum(char_font(ch, size, cur[-1][1], mono).getlength(ch) for ch in cur[-1][0])
                cur.pop()
            lines.append(cur)
            cur, cur_w = [], 0.0
        if w > max_w and len(tok) > 1:
            buf, bw = '', 0.0
            for ch in tok:
                cw = char_font(ch, size, style, mono).getlength(ch)
                if bw + cw > max_w and buf:
                    lines.append([(buf, style)])
                    buf, bw = '', 0.0
                buf += ch
                bw += cw
            if buf:
                cur.append((buf, style))
                cur_w = bw
            continue
        cur.append((tok, style))
        cur_w += w
    if cur:
        lines.append(cur)
    return lines


def wrap_plain(text, size, max_w, mono=True):
    lines = wrap_runs([(text, 'code')], size, max_w, mono=mono)
    return [''.join(t for t, _ in ln).rstrip() for ln in lines] or ['']


IMG_RE = re.compile(r'<img src="([^"]+)"')


def slug_from_images(imgs):
    if not imgs:
        return ''
    base = os.path.splitext(os.path.basename(imgs[0]))[0]
    return re.sub(r'_(elementary|middle|high|\d)$', '', base)


def parse_md():
    text = open(MD, encoding='utf-8').read()
    heads = list(re.finditer(r'^## +(\d+)\. +(.+)$', text, re.M))
    cards = []
    for i, m in enumerate(heads):
        head = m.group(2).strip()
        if head.startswith('0'):
            continue
        body_end = heads[i + 1].start() if i + 1 < len(heads) else len(text)
        body = text[m.end():body_end]
        tables = re.findall(r'<table>(.*?)</table>', body, re.S)
        if not tables:
            continue

        head_title = re.sub(r'（.*?）$', '', head).strip()
        rows_per_table = [re.findall(r'<tr>(.*?)</tr>', tb, re.S) for tb in tables]
        multi = sum(len(r) for r in rows_per_table) > 1

        for rows in rows_per_table:
            for row in rows:
                cells = re.findall(r'<td[^>]*>(.*?)</td>', row, re.S)
                if len(cells) < 2:
                    continue
                left, right = cells[0], cells[1]
                imgs = IMG_RE.findall(left)
                caption = ''
                cap = re.search(r'<sub>(.*?)</sub>', left, re.S)
                if cap:
                    caption = strip_tags(cap.group(1)).replace('<br>', ' ').strip()

                blocks = []
                for node in re.findall(r'(<div>.*?</div>|<ul>.*?</ul>|<pre>.*?</pre>)', right, re.S):
                    if node.startswith('<div>'):
                        blocks.append(('p', node[5:-6]))
                    elif node.startswith('<ul>'):
                        items = re.findall(r'<li>(.*?)</li>', node, re.S)
                        blocks.append(('ul', items))
                    else:
                        blocks.append(('pre', node[5:-6].rstrip('\n')))

                title, tag = head_title, ''
                if blocks:
                    first_raw = blocks[0][1]
                    mb = re.match(r'\s*<b>(.+?)</b>', first_raw)
                    if multi and mb:
                        title = strip_tags(mb.group(1)).strip()
                        tag = strip_tags(first_raw)[len(title):].strip(' ·，,')
                    else:
                        tag = strip_tags(first_raw).strip()
                    blocks = blocks[1:]

                cards.append({
                    'head': head,
                    'title': title,
                    'tag': tag,
                    'imgs': imgs,
                    'caption': caption,
                    'blocks': blocks,
                    'slug': slug_from_images(imgs) or 'placeholder',
                })
    return cards


def accent_for(slug):
    for key, color in ACCENTS.items():
        if key in slug:
            return color
    return ACCENTS['heroine']


def render_card(card, index):
    title, tag, accent = card['title'], card['tag'], accent_for(card['slug'])

    base_w, pad, left_w = 660, 26, 262
    right_x = pad + left_w + 24
    right_w = base_w - right_x - pad
    tag_lines = wrap_runs(parse_runs(tag), 11, right_w) if tag else []
    head_h = 80 + 16 * len(tag_lines)

    # ---- 右侧正文（<pre> 里的 prompt 不画：卡面只要立绘 + 人设） ----
    para_size = 13
    layout, y = [], 0
    prompt_src = None
    for kind, payload in card['blocks']:
        if kind == 'p':
            lines = wrap_runs(parse_runs(payload), para_size, right_w)
            layout.append(('p', lines, y))
            y += len(lines) * (para_size + 7) + 6
        elif kind == 'ul':
            for item in payload:
                lines = wrap_runs(parse_runs('· ' + strip_tags(item)), para_size, right_w - 8)
                layout.append(('li', lines, y))
                y += len(lines) * (para_size + 7) + 4
            y += 6
        else:
            continue
    body_right_h = y

    # ---- 左侧立绘（按可用宽度缩放 + 垂直居中） ----
    gap = 10 * S
    sources = []
    for rel in card['imgs']:
        p = os.path.normpath(os.path.join(REPO, 'docs', rel))
        if os.path.exists(p):
            sources.append(Image.open(p).convert('RGBA'))

    target_h = 300 if len(sources) == 1 else 240
    k = (target_h * S) / max(1, max(im.height for im in sources)) if sources else 1.0
    avail_w = (left_w - 8) * S
    while sources:
        total_w = sum(int(im.width * k) for im in sources) + gap * max(0, len(sources) - 1)
        if total_w <= avail_w:
            break
        k *= 0.92
    frames = [im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.LANCZOS)
              for im in sources]
    drawn_h = frames[0].height if frames else 0
    body_left_h = (drawn_h / S + (18 if card['caption'] else 0)) if frames else 200

    body_h = int(round(max(body_right_h, body_left_h))) + 1
    prompt_w = (base_w - 2 * pad - 34) * S
    prompt_lines = []
    if prompt_src:
        for raw in prompt_src.split('\n'):
            prompt_lines.extend(wrap_plain(raw, 10, prompt_w))
    prompt_h = (34 + len(prompt_lines) * 15) if prompt_lines else 0

    base_h = int(head_h + body_h + prompt_h + 34)

    img = Image.new('RGBA', (base_w * S, base_h * S), CREAM + (255,))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, base_w * S - 1, base_h * S - 1], radius=14 * S,
                        fill=CREAM, outline=LINE, width=2 * S)
    d.rounded_rectangle([0, 0, 10 * S, base_h * S - 1], radius=6 * S, fill=accent)

    # 头部
    tx = (pad + 8) * S
    ty = 16 * S
    d.text((tx, ty), title, font=font(F_BOLD, 24 * S), fill=INK)
    y_tag = ty + 36 * S
    for ln in tag_lines:
        draw_runs(d, tx, y_tag, ln, 11 * S, MUTED)
        y_tag += 16 * S
    note = f'角色卡 {index:02d}   ·   ' + (f'{len(card["imgs"])} 张立绘' if card['imgs'] else '暂无立绘')
    d.text((tx, (58 + 16 * len(tag_lines)) * S), note, font=font(F_REG, 9 * S), fill=accent)
    d.line([tx, (head_h - 6) * S, (base_w - pad) * S, (head_h - 6) * S], fill=LINE, width=S)

    # 左列立绘
    lx = (pad + 2) * S
    if frames:
        total_w = sum(f.width for f in frames) + gap * (len(frames) - 1)
        x = lx + max(0, (left_w * S - total_w) // 2)
        block_h = drawn_h + (18 * S if card['caption'] else 0)
        top = (head_h + 6) * S + max(0, (body_h * S - block_h) // 2)
        for f in frames:
            img.alpha_composite(f, (int(x), int(top)))
            x += f.width + gap
        if card['caption']:
            f_cap = font(F_REG, 9 * S)
            cap_w = f_cap.getlength(card['caption'])
            d.text((lx + max(0, int((left_w * S - cap_w) / 2)), int(top) + drawn_h + 8 * S),
                   card['caption'], font=f_cap, fill=MUTED)
    else:
        box = [lx, (head_h + 50) * S, lx + (left_w - 14) * S, (head_h + 180) * S]
        d.rounded_rectangle(box, radius=10 * S, outline=LINE, width=2 * S, fill=PAPER)
        f_ph = font(F_REG, 13 * S)
        txt = '暂无立绘'
        d.text((box[0] + (box[2] - box[0]) / 2 - f_ph.getlength(txt) / 2, box[1] + 46 * S),
               txt, font=f_ph, fill=MUTED)

    # 右列正文
    x0 = right_x * S
    y0 = (head_h + 8) * S
    for _kind, lines, by in layout:
        yy = y0 + by * S
        for ln in lines:
            draw_runs(d, x0, yy, ln, 13 * S, INK, bold_color=(38, 26, 16))
            yy += 20 * S

    # 页脚 prompt
    if prompt_lines:
        top = (head_h + body_h + 14) * S
        bottom = top + (prompt_h - 8) * S
        d.rounded_rectangle([pad * S, top, (base_w - pad) * S, bottom],
                            radius=10 * S, fill=PROMPT_BG, outline=(226, 210, 182), width=S)
        d.text((tx, top + 8 * S), 'PROMPT（可直接复制）', font=font(F_BOLD, 9 * S), fill=(168, 138, 96))
        yy = top + 28 * S
        for ln in prompt_lines:
            draw_runs(d, tx, yy, [(ln, 'code')], 10 * S, PROMPT_INK, mono=True)
            yy += 15 * S

    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, f'{index:02d}-{card["slug"][:32]}.png')
    img.convert('RGB').quantize(colors=256, method=Image.Quantize.MEDIANCUT,
                                dither=Image.Dither.FLOYDSTEINBERG).save(path, optimize=True)
    return path, (base_w * S, base_h * S)


def main():
    cards = parse_md()
    paths = []
    for i, c in enumerate(cards, start=1):
        path, size = render_card(c, i)
        paths.append(path)
        print(f'{os.path.basename(path):40s} {size[0]}x{size[1]}  {c["title"]}')

    if '--sheet' in sys.argv:
        scale, cols, gap = 0.8, 2, 26
        ims = [Image.open(p).resize((int(Image.open(p).width * scale),
                                     int(Image.open(p).height * scale)), Image.LANCZOS) for p in paths]
        col_w = max(i.width for i in ims)
        rows = (len(ims) + cols - 1) // cols
        col_h = [gap] * cols
        for idx, im in enumerate(ims):
            col_h[idx % cols] += im.height + gap
        sheet = Image.new('RGB', (col_w * cols + gap * (cols + 1), max(col_h) + gap), (228, 219, 204))
        y = [gap] * cols
        for idx, im in enumerate(ims):
            c = idx % cols
            sheet.paste(im, (gap + c * (col_w + gap), y[c]))
            y[c] += im.height + gap
        sp = os.path.join(OUT, 'all-cards.png')
        sheet.quantize(colors=256, method=Image.Quantize.MEDIANCUT,
                       dither=Image.Dither.FLOYDSTEINBERG).save(sp, optimize=True)
        print('sheet', sp, sheet.size)


if __name__ == '__main__':
    main()
