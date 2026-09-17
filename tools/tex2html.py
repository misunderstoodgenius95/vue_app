#!/usr/bin/env python3
"""Rende il sorgente LaTeX della relazione in HTML impaginato per la stampa.

Serve solo perche' in questo ambiente non e' installabile una distribuzione TeX
(apt e PyPI sono bloccati dalla policy di rete). Il file .tex resta la fonte
autorevole: con pdflatex produce lo stesso documento con la tipografia di TeX.

Supporta il sottoinsieme di LaTeX effettivamente usato dalla relazione e
segnala a video ogni comando che non sa tradurre, cosi' nulla sparisce in
silenzio.

Uso: python3 tools/tex2html.py docs/relazione-tecnica.tex docs/relazione-tecnica.html
"""

import html
import re
import sys

ESCAPES = {
    r'\%': '%', r'\&': '&', r'\_': '_', r'\{': '{', r'\}': '}',
    r'\$': '$', r'\#': '#',
}
KNOWN_IGNORED = {'centering', 'toprule', 'midrule', 'bottomrule', 'hline',
                 'maketitle', 'tableofcontents', 'vspace', 'noindent'}

unknown_commands = set()


def take_group(text, start):
    """Restituisce (contenuto, indice dopo la graffa chiusa) per text[start] == '{'."""
    assert text[start] == '{'
    depth, i = 0, start
    while i < len(text):
        if text[i] == '{':
            depth += 1
        elif text[i] == '}':
            depth -= 1
            if depth == 0:
                return text[start + 1:i], i + 1
        i += 1
    raise ValueError('graffa non chiusa: ' + text[start:start + 40])


def replace_command(text, name, render, arity=1):
    """Sostituisce \\name{...} (o con due argomenti) applicando render()."""
    out, i, needle = [], 0, '\\' + name + '{'
    while True:
        j = text.find(needle, i)
        if j == -1:
            out.append(text[i:])
            return ''.join(out)
        out.append(text[i:j])
        args, k = [], j + len(name) + 1
        for _ in range(arity):
            arg, k = take_group(text, k)
            args.append(arg)
        out.append(render(*args))
        i = k


def inline(text, refs=None):
    """Converte il testo corrente di un paragrafo LaTeX in HTML."""
    for token, (source, _) in zip(ESCAPES, enumerate(ESCAPES)):
        pass
    # 1. protegge i caratteri sfuggiti prima di qualunque altra elaborazione
    for n, (src, dst) in enumerate(ESCAPES.items()):
        text = text.replace(src, f'\x00{n}\x00')

    # 2. escape HTML del testo grezzo
    text = html.escape(text, quote=False)

    # 3. comandi con argomento
    text = replace_command(text, 'texttt', lambda a: f'<code>{inline(a)}</code>')
    text = replace_command(text, 'textbf', lambda a: f'<strong>{inline(a)}</strong>')
    text = replace_command(text, 'emph', lambda a: f'<em>{inline(a)}</em>')
    text = replace_command(text, 'textit', lambda a: f'<em>{inline(a)}</em>')
    text = replace_command(text, 'url', lambda a: f'<a href="{a}">{a}</a>')
    text = replace_command(text, 'href', lambda a, b: f'<a href="{a}">{inline(b)}</a>', arity=2)
    text = replace_command(text, 'ref', lambda a: f'\x01{a}\x01')
    text = replace_command(text, 'label', lambda a: '')
    text = replace_command(text, 'vspace', lambda a: '')

    # 4. tipografia
    text = text.replace('``', '\u201c').replace("''", '\u201d')
    text = text.replace('---', '\u2014').replace('--', '\u2013')
    text = text.replace('~', '\u00a0')
    text = re.sub(r'\\\\(\[[^\]]*\])?', '<br>', text)

    # 5. segnala i comandi rimasti
    for match in re.finditer(r'\\([A-Za-z]+)', text):
        if match.group(1) not in KNOWN_IGNORED:
            unknown_commands.add(match.group(1))
    text = re.sub(r'\\([A-Za-z]+)\s?', '', text)

    # 6. ripristina i caratteri sfuggiti
    for n, (src, dst) in enumerate(ESCAPES.items()):
        text = text.replace(f'\x00{n}\x00', html.escape(dst, quote=False))
    return text


def parse_options(raw):
    """Legge le opzioni di lstlisting, es. [language=JavaScript,caption={...}]."""
    options, i = {}, 0
    while i < len(raw):
        match = re.match(r'\s*([A-Za-z]+)\s*=\s*', raw[i:])
        if not match:
            break
        key, i = match.group(1), i + match.end()
        if i < len(raw) and raw[i] == '{':
            value, i = take_group(raw, i)
        else:
            end = raw.find(',', i)
            end = len(raw) if end == -1 else end
            value, i = raw[i:end], end
        options[key] = value
        while i < len(raw) and raw[i] in ', ':
            i += 1
    return options


def render_code(body, caption, index):
    lines = body.split('\n')
    while lines and not lines[0].strip():
        lines.pop(0)
    while lines and not lines[-1].strip():
        lines.pop()
    rows = '\n'.join(f'<div class="cl">{html.escape(line, quote=False) or "&nbsp;"}</div>'
                     for line in lines)
    cap = f'<figcaption>Listato {index}: {inline(caption)}</figcaption>' if caption else ''
    return f'<figure class="code"><div class="code__body">{rows}</div>{cap}</figure>'


def render_table(spec, rows, caption, index):
    widths = [c for c in spec if c in 'lcrp']
    html_rows, is_head = [], True
    for row in rows:
        if row['rule'] == 'mid':
            is_head = False
            continue
        if row['rule']:
            continue
        cells = []
        for cell in row['cells']:
            mc = re.match(r'\s*\\multicolumn\{(\d+)\}\{[^}]*\}\{(.*)\}\s*$', cell, re.S)
            if mc:
                cells.append(f'<td colspan="{mc.group(1)}" class="span">{inline(mc.group(2))}</td>')
            else:
                cells.append(f'<td>{inline(cell)}</td>')
        tag = 'th' if is_head else 'td'
        if is_head:
            cells = [c.replace('<td>', '<th>').replace('</td>', '</th>') for c in cells]
        html_rows.append('<tr>' + ''.join(cells) + '</tr>')
    body = ''.join(html_rows)
    cap = f'<figcaption>Tabella {index}: {inline(caption)}</figcaption>' if caption else ''
    return (f'<figure class="table"><table data-cols="{len(widths)}">{body}</table>{cap}</figure>')


def convert(source):
    preamble, body = source.split(r'\begin{document}', 1)
    body = body.split(r'\end{document}')[0]

    title = re.search(r'\\title\{', preamble)
    title_text, _ = take_group(preamble, title.end() - 1)
    author = re.search(r'\\author\{', preamble)
    author_text, _ = take_group(preamble, author.end() - 1)
    date = re.search(r'\\date\{', preamble)
    date_text, _ = take_group(preamble, date.end() - 1)

    lines = body.split('\n')
    out, toc, labels = [], [], {}
    chapter = section = subsection = 0
    code_index = table_index = 0
    last_number = ''
    i = 0
    paragraph = []

    def flush():
        if paragraph:
            text = ' '.join(paragraph).strip()
            if text:
                out.append(f'<p>{inline(text)}</p>')
            paragraph.clear()

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if stripped.startswith('%') or not stripped:
            flush()
            i += 1
            continue

        # --- titoli --------------------------------------------------------
        head = re.match(r'\\(chapter|section|subsection|paragraph)\{', stripped)
        if head:
            flush()
            kind = head.group(1)
            text, _ = take_group(stripped, head.end() - 1)
            if kind == 'chapter':
                chapter += 1
                section = subsection = 0
                last_number = str(chapter)
                anchor = f'ch{chapter}'
                out.append(f'<h1 id="{anchor}"><span class="num">Capitolo {chapter}</span>'
                           f'{inline(text)}</h1>')
                toc.append((1, last_number, text, anchor))
            elif kind == 'section':
                section += 1
                subsection = 0
                last_number = f'{chapter}.{section}'
                anchor = f'sec{last_number.replace(".", "-")}'
                out.append(f'<h2 id="{anchor}"><span class="num">{last_number}</span>'
                           f'{inline(text)}</h2>')
                toc.append((2, last_number, text, anchor))
            elif kind == 'subsection':
                subsection += 1
                last_number = f'{chapter}.{section}.{subsection}'
                anchor = f'sec{last_number.replace(".", "-")}'
                out.append(f'<h3 id="{anchor}"><span class="num">{last_number}</span>'
                           f'{inline(text)}</h3>')
                toc.append((3, last_number, text, anchor))
            else:
                out.append(f'<h4>{inline(text)}</h4>')
            i += 1
            continue

        if stripped.startswith(r'\label{'):
            key, _ = take_group(stripped, stripped.index('{'))
            labels[key] = last_number
            i += 1
            continue

        if stripped in (r'\maketitle', r'\tableofcontents') or stripped.startswith(r'\vspace'):
            i += 1
            continue

        # --- ambienti ------------------------------------------------------
        env = re.match(r'\\begin\{([a-z*]+)\}', stripped)
        if env:
            flush()
            name = env.group(1)

            if name == 'lstlisting':
                raw = stripped[env.end():]
                options = parse_options(raw[1:-1]) if raw.startswith('[') else {}
                block, i = [], i + 1
                while not lines[i].strip().startswith(r'\end{lstlisting}'):
                    block.append(lines[i])
                    i += 1
                code_index += 1
                out.append(render_code('\n'.join(block), options.get('caption', ''), code_index))
                i += 1
                continue

            if name in ('itemize', 'enumerate', 'description'):
                items, i = [], i + 1
                current = None
                while not lines[i].strip().startswith(r'\end{' + name + '}'):
                    text = lines[i].strip()
                    if text.startswith(r'\item'):
                        if current is not None:
                            items.append(current)
                        current = text[len(r'\item'):].strip()
                    elif current is not None:
                        current += ' ' + text
                    i += 1
                if current is not None:
                    items.append(current)
                if name == 'description':
                    rendered = []
                    for item in items:
                        match = re.match(r'\[(.*?)\]\s*(.*)', item, re.S)
                        term, body_text = (match.group(1), match.group(2)) if match else ('', item)
                        rendered.append(f'<dt>{inline(term)}</dt><dd>{inline(body_text)}</dd>')
                    out.append('<dl>' + ''.join(rendered) + '</dl>')
                else:
                    tag = 'ul' if name == 'itemize' else 'ol'
                    out.append(f'<{tag}>' + ''.join(f'<li>{inline(x)}</li>' for x in items)
                               + f'</{tag}>')
                i += 1
                continue

            if name == 'table':
                spec, rows, caption = '', [], ''
                i += 1
                while not lines[i].strip().startswith(r'\end{table}'):
                    text = lines[i].strip()
                    tab = re.match(r'\\begin\{tabular\}\{', text)
                    if tab:
                        spec, _ = take_group(text, text.index('{', len(r'\begin{tabular')))
                        i += 1
                        buffer = ''
                        while not lines[i].strip().startswith(r'\end{tabular}'):
                            row = lines[i].strip()
                            if row in (r'\toprule', r'\midrule', r'\bottomrule', r'\hline'):
                                rows.append({'rule': row.strip('\\').replace('rule', ''),
                                             'cells': []})
                            else:
                                buffer += ' ' + row
                                if row.endswith(r'\\'):
                                    cells = re.split(r'(?<!\\)&', buffer.strip()[:-2])
                                    rows.append({'rule': None,
                                                 'cells': [c.strip() for c in cells]})
                                    buffer = ''
                            i += 1
                    elif text.startswith(r'\caption{'):
                        caption, _ = take_group(text, text.index('{'))
                    i += 1
                table_index += 1
                out.append(render_table(spec, rows, caption, table_index))
                i += 1
                continue

            unknown_commands.add('begin{' + name + '}')
            i += 1
            continue

        paragraph.append(stripped)
        i += 1

    flush()
    document = '\n'.join(out)

    # riferimenti incrociati
    def resolve(match):
        key = match.group(1)
        return labels.get(key, '??')

    document = re.sub('\x01(.+?)\x01', resolve, document)

    toc_html = ''.join(
        f'<li class="toc-{level}"><a href="#{anchor}"><span class="toc-num">{number}</span>'
        f'<span class="toc-title">{inline(text)}</span></a></li>'
        for level, number, text, anchor in toc)

    cover_lines = [part.strip() for part in inline(title_text).split('<br>') if part.strip()]
    cover_classes = ['cover__line1', 'cover__line2', 'cover__line3']
    cover_html = ''.join(
        f'<div class="{cover_classes[min(n, 2)]}">{part}</div>'
        for n, part in enumerate(cover_lines))

    return TEMPLATE.format(
        title=inline(re.sub(r'\\[A-Za-z]+', '', title_text).replace('\\\\', ' ').strip()),
        title_block=cover_html,
        author=inline(author_text),
        date=inline(date_text),
        toc=toc_html,
        body=document,
    )


TEMPLATE = """<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<title>{title}</title>
<style>
@page {{ size: A4; margin: 2.6cm 2.4cm; }}

html {{ font-size: 10.5pt; }}
body {{
  font-family: 'Bitstream Charter', 'Charter', 'DejaVu Serif', Georgia, serif;
  line-height: 1.52;
  color: #14181f;
  margin: 0;
  text-align: justify;
  hyphens: auto;
}}
code, .code__body, .cl {{
  font-family: 'DejaVu Sans Mono', 'Liberation Mono', monospace;
}}

/* ---------- frontespizio ---------- */
.cover {{
  height: 23cm;
  display: flex;
  flex-direction: column;
  justify-content: center;
  text-align: center;
  page-break-after: always;
}}
.cover__title {{ line-height: 1.25; }}
.cover__line1 {{ font-size: 2.8rem; font-weight: 700; letter-spacing: -.01em; }}
.cover__line2 {{ font-size: 1.5rem; font-weight: 600; margin-top: .7rem; }}
.cover__line3 {{ font-size: 1.15rem; font-weight: 400; margin-top: .35rem; color: #333b47; }}
.cover__rule {{ width: 40%; margin: 1.4rem auto; border-top: 1.5px solid #14181f; }}
.cover__author {{ font-size: 1.1rem; margin-top: .6rem; }}
.cover__date {{ margin-top: 2.4rem; color: #444c5a; }}

/* ---------- indice ---------- */
.toc {{ page-break-after: always; }}
.toc h1 {{ page-break-before: avoid; }}
.toc ul {{ list-style: none; padding: 0; margin: 0; }}
.toc li a {{
  display: flex; gap: .6rem; text-decoration: none; color: inherit;
  padding: 1.5px 0;
}}
.toc-num {{ min-width: 2.6rem; color: #444c5a; }}
.toc-1 {{ font-weight: 700; margin-top: .55rem; }}
.toc-2 {{ padding-left: 1.4rem; font-size: .95em; }}
.toc-3 {{ padding-left: 3rem; font-size: .9em; color: #333b47; }}

/* ---------- titoli ---------- */
h1 {{
  font-size: 1.75rem; line-height: 1.2; margin: 0 0 1.5rem;
  padding-bottom: .5rem; border-bottom: 1.5px solid #14181f;
  page-break-before: always; page-break-after: avoid;
}}
h1 .num {{
  display: block; font-size: .95rem; font-weight: 400;
  letter-spacing: .09em; text-transform: uppercase; color: #5a6472;
  margin-bottom: .35rem;
}}
h2 {{ font-size: 1.22rem; margin: 1.7rem 0 .6rem; page-break-after: avoid; }}
h3 {{ font-size: 1.05rem; margin: 1.3rem 0 .45rem; page-break-after: avoid; }}
h4 {{ font-size: .98rem; margin: 1.1rem 0 .35rem; page-break-after: avoid; }}
h2 .num, h3 .num {{ color: #5a6472; margin-right: .5rem; font-weight: 400; }}

p {{ margin: 0 0 .62rem; orphans: 3; widows: 3; }}
ul, ol {{ margin: 0 0 .75rem; padding-left: 1.4rem; }}
li {{ margin-bottom: .3rem; }}
dl {{ margin: 0 0 .8rem; }}
dt {{ font-weight: 700; margin-top: .5rem; }}
dd {{ margin: .1rem 0 .1rem 1.4rem; }}

code {{
  font-size: .87em;
  background: #f1f3f7;
  padding: .5px 3px;
  border-radius: 3px;
  word-break: break-word;
}}

/* ---------- listati ---------- */
figure {{ margin: .9rem 0 1.1rem; page-break-inside: avoid; }}
figure.code .code__body {{
  background: #f6f7f9;
  border: 1px solid #e2e5eb;
  border-radius: 4px;
  padding: .55rem .7rem .55rem 0;
  counter-reset: codeline;
  font-size: .78rem;
  line-height: 1.42;
  overflow-wrap: break-word;
}}
.cl {{
  counter-increment: codeline;
  padding-left: 3.1rem;
  position: relative;
  white-space: pre-wrap;
  word-break: break-word;
}}
.cl::before {{
  content: counter(codeline);
  position: absolute; left: 0; width: 2.3rem;
  text-align: right;
  color: #98a2b3; font-size: .9em;
}}
figcaption {{
  font-size: .8rem; color: #444c5a; margin-top: .35rem; text-align: left;
}}

/* ---------- tabelle ---------- */
figure.table table {{
  width: 100%; border-collapse: collapse; font-size: .83rem;
  border-top: 1.3px solid #14181f; border-bottom: 1.3px solid #14181f;
}}
figure.table th {{
  text-align: left; padding: .3rem .45rem;
  border-bottom: .8px solid #14181f; font-weight: 700;
}}
figure.table td {{ padding: .28rem .45rem; vertical-align: top; text-align: left; }}
figure.table td.span {{ padding-top: .55rem; font-weight: 700; }}
figure.table caption {{ caption-side: bottom; }}
</style>
</head>
<body>

<section class="cover">
  <div class="cover__title">{title_block}</div>
  <div class="cover__rule"></div>
  <div class="cover__author">{author}</div>
  <div class="cover__date">{date}</div>
</section>

<section class="toc">
  <h1><span class="num">Indice</span>Contenuto del documento</h1>
  <ul>{toc}</ul>
</section>

{body}

</body>
</html>
"""


if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    with open(src, encoding='utf-8') as handle:
        result = convert(handle.read())
    with open(dst, 'w', encoding='utf-8') as handle:
        handle.write(result)
    print(f'scritto {dst} ({len(result)} byte)')
    if unknown_commands:
        print('comandi non tradotti:', ', '.join(sorted(unknown_commands)))
    else:
        print('nessun comando non tradotto')
