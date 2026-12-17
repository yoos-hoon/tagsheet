#!/usr/bin/env python3
"""Generate guide pages, guides index, privacy/terms pages, sitemap.xml and robots.txt.

Usage:  python3 build/build.py --base-url https://<user>.github.io/<repo>/
Run from the site folder. Re-run whenever guides.py changes.
"""
import argparse, datetime, html, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from guides import GUIDES  # noqa: E402

TODAY = datetime.date.today().isoformat()


def page(title, desc, body, depth, extra_head=""):
    up = "../" * depth
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)} | Tagsheet</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="stylesheet" href="{up}css/style.css">
{extra_head}
</head>
<body>
<header class="top">
  <a class="brand" href="{up}"><span class="mark" aria-hidden="true">▦</span> Tagsheet</a>
  <nav><a href="{up}#tool">Generator</a><a href="{up}#pricing">Pricing</a><a href="{up}guides/">Guides</a><a href="{up}#faq">FAQ</a></nav>
</header>
<main class="article">
{body}
</main>
<footer class="foot">
  <p>Tagsheet · <a href="{up}guides/">Guides</a> · <a href="{up}privacy.html">Privacy</a> · <a href="{up}terms.html">Terms</a></p>
  <p class="hint">"QR Code" is a registered trademark of DENSO WAVE INCORPORATED. Avery is a trademark of its owner; Tagsheet is not affiliated with Avery.</p>
</footer>
</body>
</html>
"""


CTA = """<div class="cta"><b>Make yours now.</b> Paste a column from your spreadsheet into the
<a href="../#tool">free generator</a>: no sign-up, nothing uploaded, codes that never expire.</div>"""


def build_guides():
    os.makedirs(os.path.join(SITE, "guides"), exist_ok=True)
    for i, g in enumerate(GUIDES):
        related = [x for x in GUIDES if x["slug"] != g["slug"]][i % 4: i % 4 + 3] or GUIDES[:3]
        rel = "".join(f'<li><a href="{r["slug"]}.html">{html.escape(r["title"])}</a></li>' for r in related)
        ld = json.dumps({"@context": "https://schema.org", "@type": "Article", "headline": g["title"],
                         "description": g["desc"], "dateModified": TODAY}, ensure_ascii=False)
        body = (f"<h1>{html.escape(g['title'])}</h1>\n<p class=\"hint\">Updated {TODAY}</p>\n"
                f"{g['body']}\n{CTA}\n<h2>Related guides</h2><ul>{rel}</ul>")
        out = page(g["title"], g["desc"], body, 1,
                   f'<script type="application/ld+json">{ld}</script>')
        with open(os.path.join(SITE, "guides", g["slug"] + ".html"), "w", encoding="utf-8") as f:
            f.write(out)
    items = "".join(f'<li><a href="{g["slug"]}.html">{html.escape(g["title"])}</a><p>{html.escape(g["desc"])}</p></li>'
                    for g in GUIDES)
    idx = page("QR Code Guides", "Practical guides to bulk QR codes, label sheets, asset tags and printing.",
               f"<h1>Guides</h1><ul class=\"guide-list\">{items}</ul>", 1)
    with open(os.path.join(SITE, "guides", "index.html"), "w", encoding="utf-8") as f:
        f.write(idx)


PRIVACY = """<h1>Privacy</h1>
<p>Tagsheet runs entirely in your web browser. The content you paste or upload, the codes, ZIP files and PDFs are created on your device and are never sent to us or anyone else.</p>
<p><b>Licensing.</b> If you activate Pro, your license key is stored in your browser's local storage and sent to our payment provider, Polar (polar.sh), to check that your subscription is active. Payments are handled entirely by Polar under its own privacy policy; we never see your card details.</p>
<p><b>Hosting.</b> The site is served as static files by its hosting provider, which may keep standard server logs (such as IP address and pages requested) under its own policy.</p>
<p><b>No tracking.</b> Tagsheet uses no cookies, analytics or advertising trackers.</p>
<p>Questions: see the support address on the home page.</p>"""

TERMS = """<h1>Terms</h1>
<p><b>Use.</b> You may use Tagsheet for personal and commercial purposes. You own the codes and files you create.</p>
<p><b>Pro subscription.</b> Pro is billed monthly through Polar (polar.sh), which acts as merchant of record. You can cancel at any time from the customer portal; Pro features stay available until the end of the paid period. Codes you've already created keep working after you cancel.</p>
<p><b>No warranty.</b> Tagsheet is provided "as is". Always test-scan and print a test sheet before printing in quantity. We aren't liable for misprints, wasted labels or codes that fail to scan in your conditions.</p>
<p><b>Changes.</b> We may update these terms or the service; material changes will be posted on this page.</p>"""


def build_static():
    for name, body, title in (("privacy.html", PRIVACY, "Privacy"), ("terms.html", TERMS, "Terms")):
        with open(os.path.join(SITE, name), "w", encoding="utf-8") as f:
            f.write(page(title, f"Tagsheet {title.lower()}.", body, 0))


def build_sitemap(base):
    urls = ["", "guides/", "privacy.html", "terms.html"] + [f"guides/{g['slug']}.html" for g in GUIDES]
    entries = "".join(f"<url><loc>{html.escape(base + u)}</loc><lastmod>{TODAY}</lastmod></url>" for u in urls)
    with open(os.path.join(SITE, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{entries}</urlset>\n')
    with open(os.path.join(SITE, "robots.txt"), "w", encoding="utf-8") as f:
        f.write(f"User-agent: *\nAllow: /\nSitemap: {base}sitemap.xml\n")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--base-url", default="https://YOUR-GITHUB-USERNAME.github.io/tagsheet/")
    a = ap.parse_args()
    base = a.base_url if a.base_url.endswith("/") else a.base_url + "/"
    build_guides(); build_static(); build_sitemap(base)
    print(f"Built {len(GUIDES)} guides + index, privacy, terms, sitemap for {base}")
