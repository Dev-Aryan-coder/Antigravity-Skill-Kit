"""Builds CODING-HANDBOOK.md and .pdf from the same files Antigravity reads.
Run: python handbook/build.py      Needs: Chrome or Edge, and `pip install pymupdf`"""
import html, os, re, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
KIT = HERE.parent
SK = KIT / "kit" / ".agents" / "skills"
read = lambda p: p.read_text(encoding="utf-8").replace("\r\n", "\n").strip()


def body(p):  # without frontmatter
    return re.sub(r"\A---\n.*?\n---\n", "", read(p), flags=re.S).strip()


def shift(md, by):  # move headings down, but not inside code fences
    out, fence = [], None
    for line in md.split("\n"):
        m = re.match(r"\s*(`{3,})", line)
        if m:
            if fence is None: fence = m[1]
            elif len(m[1]) >= len(fence): fence = None
        elif fence is None and re.match(r"#{1,5} ", line):
            line = "#" * by + line
        out.append(line)
    return "\n".join(out)


chapters = sorted((SK / "field-guide" / "references").glob("[0-9][0-9]-*.md"))
parts = [
    ("Start here", [HERE / "intro.md", KIT / "MASTER-PROMPT.md"]),
    ("The method", [SK / "start-project/references/hidden-needs.md", SK / "start-project/references/phases.md",
                    SK / "start-project/references/choose-stack.md"]),
    ("Knowledge", chapters),
    ("Build and check lists", sorted((SK / "check-app" / "references").glob("*.md")) + [SK / "design-tests/references/edge-cases.md"]),
    ("Templates", sorted((SK / "field-guide" / "templates").glob("*.md"))),
]


def inline(s):
    keep = []
    def stash(h): keep.append(h); return f"\x00{len(keep)-1}\x00"
    s = re.sub(r"(`+)(.+?)\1", lambda m: stash(f"<code>{html.escape(m[2].strip())}</code>"), s)
    s = html.escape(s, quote=False)
    s = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", lambda m: stash(f'<a href="{html.escape(m[2])}">{m[1]}</a>'), s)
    s = re.sub(r"\[([^\]]+)\]\([^)\s]+\.md\)", r"\1", s)
    s = re.sub(r"(?<!\w)(https?://[^\s<|)]+[^\s<|).,;:])", lambda m: stash(f'<a href="{m[1]}">{m[1]}</a>'), s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"(?<![\w*])\*(?!\s)([^*]+?)(?<!\s)\*(?![\w*])", r"<i>\1</i>", s)
    while "\x00" in s: s = re.sub("\x00(\\d+)\x00", lambda m: keep[int(m[1])], s)
    return s


def cells(row):
    row = row.strip()
    if row.startswith("|"): row = row[1:]
    if row.endswith("|") and not row.endswith("\\|"): row = row[:-1]
    out, cur, code, i = [], "", False, 0
    while i < len(row):
        if row[i:i+2] == "\\|": cur += "|"; i += 2; continue
        if row[i] == "|": out.append(cur.strip()); cur = ""; i += 1; continue
        cur += row[i]; i += 1
    return out + [cur.strip()]


def convert(md, toc, prefix):
    L, out, i, para = md.split("\n"), [], 0, []
    def flush():
        if para: out.append("<p>" + inline(" ".join(para)) + "</p>"); para.clear()
    item = re.compile(r"^(\s*)([-*]|\d+[.)])\s+(.*)")
    def lst(i, indent):
        tag = "ol" if item.match(L[i])[2][0].isdigit() else "ul"
        start = int(re.match(r"\d+", item.match(L[i])[2])[0]) if tag == "ol" else 1
        h = f'<{tag}{f" start={start}" if start > 1 else ""}>'
        while i < len(L):
            m = item.match(L[i])
            if not m:
                j = i
                while j < len(L) and not L[j].strip(): j += 1
                n = item.match(L[j]) if j < len(L) else None
                if j > i and n and len(n[1]) >= indent and (n[2][0].isdigit() == (tag == "ol")): i = j; continue
                break
            ind = len(m[1])
            if ind < indent: break
            if ind == indent and (m[2][0].isdigit() != (tag == "ol")): break
            t, i = m[3], i + 1
            sub = ""
            while i < len(L) and L[i].strip():
                n = item.match(L[i])
                if n and len(n[1]) > ind: s, i = lst(i, len(n[1])); sub += s; continue
                if n or not L[i].startswith(" "): break
                if L[i].strip().startswith("```"): break
                t += " " + L[i].strip(); i += 1
            box = re.match(r"\[( |x)\]\s+(.*)", t)
            t = ('<span class="box"></span>' + inline(box[2])) if box else inline(t)
            h += f'<li{" class=check" if box else ""}>{t}{sub}</li>'
        return h + f"</{tag}>", i
    while i < len(L):
        s = L[i]
        f = re.match(r"\s*(`{3,})", s)
        if f:
            flush(); buf = []; i += 1
            while i < len(L) and not re.match(rf"\s*`{{{len(f[1])},}}\s*$", L[i]): buf.append(L[i]); i += 1
            out.append(("<pre class=keep>" if len(buf) <= 24 else "<pre>") + html.escape("\n".join(buf)) + "</pre>"); i += 1; continue
        h = re.match(r"(#{1,6}) (.*)", s)
        if h:
            flush(); n = len(h[1]); ident = f"{prefix}-{len(toc)}"
            toc.append((n, h[2], ident)); out.append(f'<h{n} id="{ident}">{inline(h[2])}</h{n}>'); i += 1; continue
        if s.lstrip().startswith("|") and i + 1 < len(L) and re.match(r"^\s*\|?[\s:|-]+\|[\s:|-]*$", L[i+1]):
            flush(); head = cells(s); i += 2; rows = []
            while i < len(L) and L[i].lstrip().startswith("|"): rows.append(cells(L[i])); i += 1
            bad = [r for r in rows if len(r) != len(head)]
            if bad: sys.exit(f"Table with a wrong number of cells in {prefix}: {bad[0]}")
            rows = rows or [["\u00a0"] * len(head)] * 3  # empty template table: lines to write on
            say = ' class="say"' if head[-1].lower().startswith("say this") and len(head) == 3 else ""
            out.append(f"<table{say}><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr></thead><tbody>" +
                       "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in rows) + "</tbody></table>"); continue
        if item.match(s): flush(); t, i = lst(i, len(item.match(s)[1])); out.append(t); continue
        if s.startswith(">"):
            flush(); q = []
            while i < len(L) and L[i].startswith(">"): q.append(L[i][1:].strip()); i += 1
            out.append("<blockquote>" + inline(" ".join(q)) + "</blockquote>"); continue
        if not s.strip(): flush()
        elif re.match(r"^-{3,}$", s): flush()
        else: para.append(s.strip())
        i += 1
    flush(); return "\n".join(out)


CSS = """
@page{size:A4;margin:18mm 16mm 18mm;@bottom-right{content:counter(page);font:9pt 'Segoe UI';color:#5b6b66}@bottom-left{content:'The Coding Handbook';font:9pt 'Segoe UI';color:#5b6b66}}
@page:first{margin:0;@bottom-right{content:''}@bottom-left{content:''}}
*{box-sizing:border-box}body{font:10pt/1.5 'Segoe UI',Arial,sans-serif;color:#1d2624;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.cover{height:297mm;background:#0f3d36;color:#fff;padding:52mm 22mm 20mm;break-after:page}.cover h1{font:700 44pt/1.05 'Segoe UI';margin:0 0 10mm;color:#fff;break-before:auto}.cover p{font-size:15pt;line-height:1.5;max-width:135mm;margin:0 0 6mm}.cover small{position:absolute;top:262mm;font-size:10.5pt;color:#bfe0d8}
.part{break-before:page;padding-top:85mm;break-after:page}.part h1{font-size:34pt;margin:0;break-before:auto}.part p{font-size:12pt;color:#40514c}
h1{font:700 22pt/1.2 'Segoe UI';color:#0f3d36;break-before:page;margin:0 0 5mm}h2{font:700 14.5pt/1.3 'Segoe UI';color:#0f3d36;margin:8mm 0 2.5mm}h3{font:700 11.5pt/1.3 'Segoe UI';margin:5mm 0 1.5mm}h4,h5{font:700 10.5pt/1.3 'Segoe UI';margin:4mm 0 1mm}
h1,h2,h3,h4,h5{break-after:avoid;overflow-wrap:anywhere}p{margin:0 0 2.5mm;orphans:3;widows:3}ul,ol{margin:0 0 3mm;padding-left:6mm}li{margin:0 0 1mm}li.check{list-style:none;margin-left:-5mm}.box{display:inline-block;width:3mm;height:3mm;border:.35mm solid #0f3d36;margin-right:2mm;vertical-align:-.3mm}
table{border-collapse:collapse;width:100%;margin:1mm 0 5mm;font-size:8.9pt;line-height:1.42}th{background:#0f3d36;color:#fff;text-align:left;font-weight:600}th,td{padding:1.5mm 2mm;border:.2mm solid #c3d0cc;vertical-align:top;overflow-wrap:break-word}thead{display:table-header-group}tr{break-inside:avoid}tbody tr:nth-child(even){background:#f3f7f6}
.say td:nth-child(1){width:19%;font-weight:600}.say td:nth-child(2){width:32%}.say td:nth-child(3){background:#fdf6e3}
code{font:8.7pt Consolas,monospace;background:#e9f0ee;padding:.2mm .8mm;border-radius:.6mm;overflow-wrap:anywhere}pre{font:8.3pt/1.42 Consolas,monospace;background:#f3f7f6;border:.2mm solid #c3d0cc;padding:3mm;white-space:pre-wrap;overflow-wrap:anywhere;margin:1mm 0 4mm;break-inside:auto}pre.keep{break-inside:avoid}p:has(+pre),p:has(+table),p:has(+ul),p:has(+ol){break-after:avoid}.flow h1{break-before:auto;margin-top:14mm}.flow:first-of-type h1{margin-top:0}
blockquote{margin:0 0 3mm;padding:2.5mm 4mm;background:#eef5f3}a{color:#0b6b5a}
.toc h1{break-before:page}.toc a{display:flex;color:#1d2624;text-decoration:none;padding:.7mm 0}.toc a i{flex:1;border-bottom:.2mm dotted #8fa39d;margin:0 2mm 1.2mm}.toc .p{font-weight:700;color:#0f3d36;margin-top:3.5mm}
"""


def main():
    assert len(chapters) == 22, f"expected 22 chapters, found {len(chapters)}"
    md, doc, toc = ["# The Coding Handbook\n\nThe same knowledge that Antigravity reads, in one file. Made by `handbook/build.py`; edit the chapters, not this file.\n\n## Contents\n"], [], []
    for title, files in parts:
        md[0] += f"\n**{title}**\n\n"; ident = f"part-{len(toc)}"; toc.append((0, title, ident))
        doc.append(f'<div class="part"><h1 id="{ident}">{title}</h1></div>'); md.append(f"\n# {title}\n")
        for f in files:
            text = body(f); name = re.match(r"# (.*)", text)[1]
            slug = re.sub(r"[^\w\- ]", "", name.lower()).replace(" ", "-"); md[0] += f"- [{name}](#{slug})\n"
            md.append("\n" + shift(text, 1) + "\n"); t = []; page = convert(text, t, f.parent.name + f.stem); doc.append(f'<div class="flow">{page}</div>' if title == 'Build and check lists' else page); toc.append((1, name, t[0][2]))
    (HERE / "CODING-HANDBOOK.md").write_text("\n".join(md), encoding="utf-8", newline="\n")

    import fitz
    browser = next((b for b in (r"C:\Program Files\Google\Chrome\Application\chrome.exe", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
                                "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium") if os.path.exists(b)), None)
    if not browser: sys.exit("The MD file is ready. For the PDF, install Chrome or Edge.")
    pages, pdf = {}, HERE / "CODING-HANDBOOK.pdf"
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        for _ in range(2):  # the second pass knows the page numbers
            lines = "".join(f'<a class="{"p" if n == 0 else "c"}" href="#{x}">{inline(t)}<i></i>{pages.get(x, "000")}</a>' for n, t, x in toc)
            page = f"""<!doctype html><html lang="en"><meta charset="utf-8"><title>The Coding Handbook</title><style>{CSS}</style><body>
<div class="cover"><h1>The Coding Handbook</h1><p>The words, questions, prompts and checks for building any software, from a small script to a large system.</p><p>For you, and for your AI agent.</p><small>Part of the Antigravity kit</small></div>
<div class="toc"><h1>Contents</h1>{lines}</div>{"".join(doc)}</body></html>"""
            src, raw = Path(tmp) / "h.html", Path(tmp) / "h.pdf"
            src.write_text(page, encoding="utf-8")
            subprocess.run([browser, "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={tmp}/u", "--no-pdf-header-footer", f"--print-to-pdf={raw}", src.as_uri()],
                           check=True, capture_output=True, timeout=180)
            d = fitz.open(raw); names = d.resolve_names(); links = {}
            for p in d:
                for l in p.get_links():
                    n = l.get("nameddest") or l.get("name")
                    if n: links[n] = names.get(n, {}).get("page", l.get("page", -1)) + 1
            pages = {x: links.get(x) or (names.get(x, {}).get("page", -2) + 1) for _, _, x in toc}
            assert all(v > 0 for v in pages.values()), "page numbers not found"
            if _ == 1:
                d.set_toc([[n + 1, t.replace("`", ""), pages[x]] for n, t, x in toc]); d.set_metadata({"title": "The Coding Handbook"}); d.save(pdf, garbage=4, deflate=True)
            count = len(d); d.close()
    print(f"Built: {len(chapters)} chapters, {count} pages, {pdf.stat().st_size // 1024} KB PDF, {sum(1 for l in ''.join(md).splitlines())} lines MD")


if __name__ == "__main__": main()
