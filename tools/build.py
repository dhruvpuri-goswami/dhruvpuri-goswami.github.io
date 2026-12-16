"""Writes index.html, projects.html and work/*.html from content.py and catalog.py. Standard library only."""
import json
import pathlib
from html import escape as e

from catalog import CATALOG, TOTAL
from content import PROJECTS

ROOT = pathlib.Path(__file__).resolve().parent.parent
MAIL, LI, GH, LC = "dhruvpuri.j.goswami@gmail.com", "https://www.linkedin.com/in/dhruvpuri-goswami/", "https://github.com/dhruvpuri-goswami", "https://leetcode.com/u/dhruvpuri-goswami/"
CV = "Dhruvpuri-Goswami-Resume.pdf"
ARROW = '<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'


def head(title, desc, up, theme, extra=""):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="author" content="Dhruvpuri Goswami">
<meta name="theme-color" content="{theme}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="https://dhruvpuri-goswami.github.io/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{up}img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="{up}fonts/mona-sans-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{up}css/site.css">
<link rel="modulepreload" href="{up}js/vendor/three.min.js">
<script>document.documentElement.classList.add('js')</script>
{extra}</head>
'''


def nav(up, page=""):
    home = "#top" if page == "home" else up + "index.html"
    base = "" if page == "home" else up + "index.html"
    links = f'<a href="{up}projects.html"{" aria-current=page" if page == "projects" else ""}>Projects</a>' + "".join(f'<a href="{base}#{i}">{n}</a>' for i, n in (("career", "Career"), ("credentials", "Credentials"), ("contact", "Contact")))
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="nav" id="nav" data-tone="light">
  <a class="nav-name" href="{home}">Dhruvpuri Goswami</a>
  <nav aria-label="Main" class="nav-links">{links}</nav>
  <a class="btn btn-s" href="{up}{CV}" download>Résumé</a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><span></span><span></span></button>
</header>
<dialog class="menu" id="menu" aria-label="Menu"><button class="menu-x" type="button" aria-label="Close menu"><span></span><span></span></button><nav aria-label="Mobile">{links}</nav><a class="btn" href="{up}{CV}" download>Download résumé</a></dialog>
'''


def scripts(up, page):
    return f'''<script src="{up}js/vendor/gsap.min.js" defer></script>
<script src="{up}js/vendor/ScrollTrigger.min.js" defer></script>
<script src="{up}js/vendor/lenis.min.js" defer></script>
<script src="{up}js/site.js" defer></script>
<script type="module" src="{up}js/{page}.js"></script>
</body>
</html>
'''


# Certifications: name, issuer, badge image, issued, valid until, credential ID, link to verify (None when there is no public page yet)
CERTS = [("Data Engineer Professional", "Databricks Certified", "databricks-pro.webp", "10 February 2026", "10 February 2028", "173989646", "https://credentials.databricks.com/3d166690-0cad-4280-8980-432cbd20d326"),
         ("Claude Certified Developer", "Anthropic, Foundations", "claude.webp", None, None, None, None),
         ("Generative AI Engineer Associate", "Databricks Certified", "databricks-genai.webp", "18 November 2025", "18 November 2027", "166792989", "https://credentials.databricks.com/57239d2d-bc5d-4af0-82a1-03dd6c282ff3"),
         ("Data Engineer Associate", "Databricks Certified", "databricks-dea.webp", "12 May 2025", "12 May 2027", "142927744", "https://credentials.databricks.com/45f14c67-b7dd-4dad-95e7-b50b7821a964")]
WALLET = ("https://credentials.databricks.com/profile/dhruvpurigoswami253457/wallet", 48)
CAREER = [("2019 – 2022", "Diploma in Information Technology", "Dr. S. & S. S. Ghandhy College of Engineering, Surat", "Finished with a CGPA of 9.72. Served as NSS Coordinator throughout, and won first place in the GTU Techfest Webathon in 2022."),
          ("2022 – 2024", "Independent Full-Stack Developer", "30+ client projects", "Built more than 30 complete websites and apps for clients, with secure backends, REST APIs and database design. Django, .NET, PHP, WordPress, Android and Tailwind."),
          ("2022 – 2025", "B.E. in Information Technology", "L. D. College of Engineering, Ahmedabad", "Graduated with a CGPA of 9.43. Runner-up at Hack IT Sapiens in Jaipur, then second place at the VidyutAI Hackathon at IIT Gandhinagar."),
          ("2024", "AI/ML Engineer Intern", "Kothari Group", "Built computer vision that counts pipes in photos for vendor quality audits, using Python and OpenCV. Automated the model testing and inference scripts."),
          ("2025 – now", "Data Engineer", "Kenexai", "Built a metadata-driven platform that cuts multi-year migration effort by 70–80%. Runs batch and streaming pipelines for e-commerce and analytics, and works on embedding and retrieval pipelines. Employee of the Quarter.")]
TOOLS = [("Languages", "Python, SQL, PySpark, Java, JavaScript, TypeScript"), ("Data platforms", "Databricks, Snowflake, Delta Lake, Hive, Cosmos DB"), ("Pipelines", "Kafka, Airflow, Flink, Azure Data Factory, Celery"),
         ("AI", "Azure OpenAI, embeddings, RAG, OpenCV"), ("Cloud", "Azure, AWS S3, ADLS Gen2, Docker"), ("Reporting and web", "Power BI, dbt, Django, FastAPI")]
AWARDS = [("Employee of the Quarter", "Kenexai"), ("2nd place, VidyutAI Hackathon", "IIT Gandhinagar, 2025"), ("Runner-up, Hack IT Sapiens", "Poornima College of Engineering, Jaipur, 2023"), ("1st place, Webathon", "GTU Techfest, 2022"), ("Finishing School Program", "Knowledge Consortium of Gujarat, 2022")]


# The home journey. Each stop: rail label, heading, text, (figure, caption), (link text, page)
JOURNEY = [
    ("Collect", "It starts in the source systems", "A sale, a click, a support call: each becomes a record. I connect the places where data begins: CRM systems, Kafka streams and operational databases.", None, ("See Customer 360", "customer-360")),
    ("Connect", "Every source joins one line", "Batch loads and change data capture bring those sources into a single platform, through Azure Data Factory, Kafka and Airflow.", ("40%", "less processing time after integrating the sources"), ("See Employment Insights", "employment-insights")),
    ("Migrate", "Old systems move across", "At Kenexai I built a migration platform that reads the old database, rebuilds it on the new one and proves that nothing was lost.", ("70–80%", "less effort on migrations that used to take years"), None),
    ("Refine", "Raw becomes trusted", "Bronze holds the data as it arrived. Silver is cleaned and joined. Gold is what the business reads. I build these layers on Databricks, Delta Lake and Snowflake.", ("3×", "Databricks certified, including Data Engineer Professional"), None),
    ("Check", "Nothing passes unchecked", "Row counts, checksums and freshness checks run on every load. A bad record is pushed aside and logged before anyone sees it.", None, ("See Campaign Monitoring", "campaign-monitoring")),
    ("Find", "AI finds the right passage", "Embeddings place text by meaning. Retrieval fetches the closest passages, and a language model writes the answer from them.", ("Claude", "Certified Developer, Foundations"), ("See Customer Support AI", "customer-support-ai")),
    ("Decide", "And someone decides", "It all ends at a person looking at a number. Every step before exists so they can trust it.", None, (f"See all {TOTAL} projects", "projects.html")),
]


def rail(names, cls=""):
    return f'<nav class="rail{cls}" aria-label="Steps">' + "".join(f'<a href="#c{k}"{" aria-current=true" if k == 0 else ""}><span>{e(n)}</span></a>' for k, n in enumerate(names)) + "</nav>"


def footer(up):
    first = f'<a href="{up}projects.html">All {TOTAL} projects</a>' if up else '<a href="#top">Back to top</a>'
    return f'<footer class="foot">{first}<a href="mailto:{MAIL}">{MAIL}</a><a href="{LI}" target="_blank" rel="noopener">LinkedIn</a><a href="{GH}" target="_blank" rel="noopener">GitHub</a></footer>\n'


def project(i, p):
    up, n = "../", PROJECTS[(i + 1) % len(PROJECTS)]
    world = p.get("world", p["slug"])
    ch = []
    for k, (h, t) in enumerate(p["chapters"]):
        if k == 0:
            st = "".join(f"<li>{e(s)}</li>" for s in p["stack"][:5])
            inner = f'<p class="field">{e(p["field"])}</p><h1 class="kin">{e(p["name"])}</h1><p class="lead">{e(p["line"])}</p>' + (f'<ul class="chips" aria-label="Main tools">{st}</ul>' if st else "")
        else:
            inner = f'<h2 class="kin">{e(h)}</h2><p>{e(t)}</p>'
        ch.append(f'<article class="chapter{" first" if k == 0 else ""}" id="c{k}"><div class="chapter-in">{inner}</div></article>')
    built = "".join(f'<li class="rise"><h3>{e(a)}</h3><p>{e(b)}</p></li>' for a, b in p["built"])
    flow = "".join(f"<li><span>{e(s)}</span></li>" for s in p["flow"])
    res = "".join(f'<li class="rise"><strong>{e(a)}</strong><span>{e(b)}</span></li>' for a, b in p["results"])
    shots = ""
    if p.get("shots"):
        shots = '<section class="shots" aria-label="Screenshots"><h2 class="kin">The real thing</h2>' + "".join(f'<figure class="shot"><img src="{up}img/{f}.webp" width="1600" height="911" loading="lazy" alt="{e(c)}"><figcaption>{e(c)}</figcaption></figure>' for f, c in p["shots"]) + "</section>"
    stack = f'<section class="stack"><h2>Built with</h2><ul>{"".join(f"<li>{e(s)}</li>" for s in p["stack"])}</ul></section>' if p["stack"] else ""
    links = "".join(f'<a class="btn" href="{u}" target="_blank" rel="noopener">{e(t)}{ARROW}</a>' for t, u in p["links"])
    html = head(f'{p["name"]}: {p["full"]} | Dhruvpuri Goswami', p["line"], up, p["bg"], f'<link rel="modulepreload" href="{up}js/worlds/{world}.js">\n')
    html += f'''<body class="project">
{nav(up)}
<main id="main">
<section class="ride{" dark" if p.get("tone") == "dark" else ""}" data-tone="{p.get("tone", "light")}" data-world="{world}" style="--bg:{p["bg"]}" aria-label="{e(p["name"])} walkthrough">
  <div class="stage"><img class="poster" src="{up}img/work/{p["slug"]}.webp" alt=""><canvas aria-hidden="true"></canvas></div>
  {rail([h if k else "Start" for k, (h, _) in enumerate(p["chapters"])])}
  {"".join(ch)}
</section>
<div class="detail" data-tone="light" data-solid>
  <section class="brief"><h2 class="kin">{e(p["full"])}</h2><div><p class="big">{e(p["problem"])}</p>{links}</div></section>
  <section class="flow" aria-label="How the data moves"><h2>How it moves</h2><ol>{flow}</ol></section>
  <section class="built"><h2 class="kin">What I shipped</h2><ul>{built}</ul></section>
  {shots}
  <section class="results"><h2 class="kin">{e(p.get("results_title", "What it achieved"))}</h2><ul>{res}</ul></section>
  {stack}
</div>
<a class="next{" dark" if n.get("tone") == "dark" else ""}" href="{n["slug"]}.html" data-tone="{n.get("tone", "light")}" style="--bg:{n["bg"]}"><img src="{up}img/work/{n["slug"]}.webp" alt="" loading="lazy" width="1280" height="800"><span class="next-in"><span>Next project</span><strong>{e(n["name"])}</strong><span class="next-s">{e(n["short"])}{ARROW}</span></span></a>
</main>
'''
    return html + footer(up) + scripts(up, "project")


DEMOS = [
    dict(slug="reconcile", name="Data Reconciler", line="Compare a source and a target table the way a migration is signed off: schema, row counts, missing keys and changed values, then a JSON run summary.",
         lead="Paste two CSV extracts, or open files, and pick the key. It checks what I check before a migration is signed off. Everything runs in this page; nothing is uploaded.",
         body="""<form id="form" class="demo-form">
  <div class="pair">
    <div><label for="src">Source table (CSV)</label><textarea id="src" rows="10" spellcheck="false"></textarea><label class="file">Open a file<input type="file" id="src-file" accept=".csv,text/csv"></label></div>
    <div><label for="tgt">Target table (CSV)</label><textarea id="tgt" rows="10" spellcheck="false"></textarea><label class="file">Open a file<input type="file" id="tgt-file" accept=".csv,text/csv"></label></div>
  </div>
  <div class="row"><div><label for="key">Key column</label><select id="key"></select></div><div><label for="tol">Number tolerance</label><input id="tol" type="number" value="0" min="0" step="0.01" inputmode="decimal"></div><button class="btn" type="submit">Compare</button><button class="btn btn-line" type="button" id="reset">Use the sample</button></div>
</form>
<section id="result" class="demo-out" aria-live="polite" aria-label="Result"></section>"""),
    dict(slug="ddl", name="DDL Translator", line="Turns Hive or SQL Server CREATE TABLE statements into Snowflake DDL, with a note for every type, key and clause that changes.",
         lead="Paste Hive or SQL Server table definitions. You get Snowflake DDL and a note for every change that needs a decision. Everything runs in this page; nothing is uploaded.",
         body="""<form id="form" class="demo-form">
  <div class="row"><span class="vh" id="samples">Samples</span><button class="btn btn-line btn-s" type="button" data-sample="hive" aria-describedby="samples">Hive sample</button><button class="btn btn-line btn-s" type="button" data-sample="sqlserver" aria-describedby="samples">SQL Server sample</button></div>
  <div class="pair">
    <div><label for="in">Source DDL</label><textarea id="in" rows="18" spellcheck="false"></textarea></div>
    <div><p class="label" id="out-l">Snowflake DDL</p><pre id="out" class="json" tabindex="0" aria-labelledby="out-l"></pre></div>
  </div>
  <div class="row"><div><label for="dialect">Source dialect</label><select id="dialect"><option value="auto">Detect</option><option value="hive">Hive</option><option value="sqlserver">SQL Server</option></select></div><button class="btn" type="submit">Translate</button><button class="btn btn-line" type="button" id="copy">Copy Snowflake DDL</button></div>
</form>
<section class="demo-out" aria-live="polite" aria-label="Notes"><p class="found" id="found"></p><ul class="notes" id="notes"></ul></section>""")]
REPO = "https://github.com/dhruvpuri-goswami/dhruvpuri-goswami.github.io/blob/main/js/demos/"


def demo(d):
    up = "../"
    html = head(f'{d["name"]}: a working demo | Dhruvpuri Goswami', d["line"], up, "#ffffff")
    html += f"""<body class="demo">
{nav(up)}
<main id="main" class="demo-main" data-tone="light">
  <p class="field">Working demo</p><h1 class="kin">{e(d["name"])}</h1><p class="lead">{e(d["lead"])}</p>
  {d["body"]}
  <p class="demo-code"><a class="go" href="{REPO}{d["slug"]}.js" target="_blank" rel="noopener">Read the code on GitHub{ARROW}</a><a class="go" href="{up}projects.html#data-engineering">More data engineering work{ARROW}</a></p>
</main>
"""
    return html + footer(up) + scripts(up, "demos/" + d["slug"])


BY_SLUG = {p["slug"]: p for p in PROJECTS}


def named(x):
    """A catalogue entry is either a slug or a full description."""
    if isinstance(x, str):
        p = BY_SLUG[x]
        return p["name"], p["short"], ", ".join(p["stack"][:4]), "", "", []
    return x


def catalogue():
    secs = []
    for c in CATALOG:
        rows = []
        for x in c["items"]:
            name, line, tools, year, who, links = named(x)
            page = f"work/{x}.html" if isinstance(x, str) else None
            title = f'<a href="{page}">{e(name)}</a>' if page else e(name)
            acts = f'<a class="go" href="{page}">See how it works<span class="vh">: {e(name)}</span>{ARROW}</a>' if page else "".join(f'<a class="go" href="{u}"' + (' target="_blank" rel="noopener"' if u.startswith("http") else "") + f'>{e(t)}<span class="vh">: {e(name)}</span></a>' for t, u in links)
            side = " · ".join(v for v in (year, who) if v)
            rows.append(f'<li class="proj rise"><div class="proj-h"><h3>{title}</h3>' + (f"<span>{e(side)}</span>" if side else "") + f'</div><p>{e(line)}</p><p class="proj-t"><span class="vh">Built with </span>{e(tools)}</p>' + (f'<div class="proj-a">{acts}</div>' if acts else "") + "</li>")
        secs.append(f'<section class="field-sec" id="{c["id"]}" aria-labelledby="h-{c["id"]}"><div class="field-h"><h2 class="kin" id="h-{c["id"]}">{e(c["name"])}</h2><p>{e(c["line"])}</p></div><ul>{"".join(rows)}</ul></section>')
    jump = "".join(f'<li><a href="#{c["id"]}"><span>{e(c["name"])}</span><b>{len(c["items"])}<span class="vh"> projects</span></b></a></li>' for c in CATALOG)
    marks = "".join(f'<a href="#{c["id"]}"><span>{e(c["short"])}</span></a>' for c in CATALOG)
    html = head("All projects | Dhruvpuri Goswami", f"{TOTAL} projects by Dhruvpuri Goswami in {len(CATALOG)} fields: data engineering, AI, public services, education, commerce, mobile, tools and algorithms.", "", "#f2f4f2", '<link rel="modulepreload" href="js/worlds/atlas.js">\n')
    html += f'''<body class="catalogue">
{nav("", "projects")}
<main id="main">
<div class="atlas" id="top" data-tone="light" style="--bg:#f2f4f2">
  <div class="stage"><img class="poster" src="img/atlas.webp" alt=""><canvas aria-hidden="true"></canvas></div>
  <nav class="atlas-rail" aria-label="Fields">{marks}</nav>
  <div class="atlas-in">
    <section class="atlas-top first" aria-label="All projects"><h1 class="kin">{TOTAL} projects, {len(CATALOG)} fields</h1><p class="lead">Different industries, one way of working: understand the problem where it happens, then build what fixes it. Each field has its own corner of this small city. Pick one, or scroll through them all.</p><ul class="jump">{jump}</ul></section>
    {"".join(secs)}
  </div>
</div>
<section class="atlas-end sheet" data-tone="light" data-solid><h2 class="kin">Have data that needs moving?</h2><div class="cta"><a class="btn" href="mailto:{MAIL}">Email me</a><a class="btn btn-line" href="{GH}" target="_blank" rel="noopener">More on GitHub</a></div></section>
</main>
'''
    return html + footer("").replace('href="#top">Back to top', 'href="index.html">Home') + scripts("", "projects")


def index():
    desc = "Dhruvpuri Goswami, forward-deployed data and AI engineer at Kenexai. Works inside client problems across industries and ships migration platforms, streaming pipelines and GenAI systems. Databricks Certified Data Engineer Professional."
    ld = {"@context": "https://schema.org", "@type": "Person", "name": "Dhruvpuri Goswami", "jobTitle": "Data Engineer", "description": "Forward-deployed data and AI engineer", "worksFor": {"@type": "Organization", "name": "Kenexai"}, "email": "mailto:" + MAIL, "sameAs": [LI, GH, LC],
          "alumniOf": ["L. D. College of Engineering", "Dr. S. & S. S. Ghandhy College of Engineering"], "knowsAbout": ["Data engineering", "Databricks", "Snowflake", "PySpark", "Apache Kafka", "Generative AI"], "award": [a for a, _ in AWARDS[:4]]}
    ch = []
    for k, (_, h, t, fact, link) in enumerate(JOURNEY):
        f = f'<p class="fact"><strong>{e(fact[0])}</strong><span>{e(fact[1])}</span></p>' if fact else ""
        a = f'<a class="go" href="{link[1] if link[1].endswith(".html") else "work/" + link[1] + ".html"}">{e(link[0])}{ARROW}</a>' if link else ""
        ch.append(f'<article class="chapter{" first" if k == 0 else ""}" id="c{k}"><div class="chapter-in"><h2 class="kin">{e(h)}</h2><p>{e(t)}</p>{a}{f}</div></article>')
    cards = "".join(f'''<li class="card rise" style="--bg:{p["bg"]}"><a href="work/{p["slug"]}.html"><span class="card-media"><video muted loop playsinline preload="none" poster="img/work/{p["slug"]}.webp" data-src="img/work/{p["slug"]}.mp4" aria-hidden="true" tabindex="-1"></video></span><span class="card-text"><strong>{e(p["name"])}</strong><span>{e(p["short"])}</span><span class="card-go">See how it works{ARROW}</span></span></a></li>''' for p in PROJECTS)
    fields = "".join(f'<li class="rise"><a href="projects.html#{c["id"]}"><strong>{e(c["name"])}</strong><span>{e(", ".join(named(x)[0] for x in c["items"][:3]))}{" and more" if len(c["items"]) > 3 else ""}</span><b>{len(c["items"])}<span class="vh"> projects</span></b>{ARROW}</a></li>' for c in CATALOG)
    steps = "".join(f'<li class="step"><p class="when">{e(a)}</p><h3>{e(b)}</h3><p class="where">{e(c)}</p><p>{e(d)}</p></li>' for a, b, c, d in reversed(CAREER))
    def card(k, c):
        name, issuer, img, issued, until, cid, url = c
        rows = "".join(f"<div><dt>{a}</dt><dd>{e(b)}</dd></div>" for a, b in (("Issued", issued), ("Valid until", until), ("Credential ID", cid)) if b)
        verify = f'<a class="btn" href="{url}" target="_blank" rel="noopener">Verify<span class="vh"> on Databricks: {e(name)}</span>{ARROW}</a>' if url else '<p class="cc-note">Earned through Anthropic. A public link to verify it will be added here.</p>'
        year = (issued or "").split()[-1:] or [""]
        side = " · ".join(v for v in (issuer.split(",")[0].replace(" Certified", ""), year[0]) if v)
        edge = "".join(f'<img src="img/badges/{img}" alt="" style="--z:{z}">' for z in range(1, 7))
        return f'''<li class="cc"><div class="cc-in">
  <div class="cc-front"><div class="pin"><span class="pin-edge" aria-hidden="true">{edge}</span><img class="pin-face" src="img/badges/{img}" alt="{e(issuer.split(",")[0])} badge: {e(name)}" width="570" height="792" loading="lazy"><span class="foil" aria-hidden="true" style="-webkit-mask-image:url(img/badges/{img});mask-image:url(img/badges/{img})"></span><span class="glare" aria-hidden="true" style="-webkit-mask-image:url(img/badges/{img});mask-image:url(img/badges/{img})"></span></div><span class="pin-shadow" aria-hidden="true"></span>
    <h3>{e(name)}</h3><p>{e(side)}</p><button class="cc-flip" type="button" aria-expanded="false" aria-controls="cc{k}">Details<span class="vh">: {e(name)}</span></button></div>
  <div class="cc-back" id="cc{k}"><p class="cc-issuer">{e(issuer)}</p><p class="cc-name">{e(name)}</p>{f"<dl>{rows}</dl>" if rows else ""}{verify}<button class="cc-flip" type="button">Back to badge<span class="vh">: {e(name)}</span></button></div>
</div></li>'''
    certs = "".join(card(k, c) for k, c in enumerate(CERTS))
    tools = "".join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in TOOLS)
    awards = "".join(f'<li><strong>{e(a)}</strong><span>{e(b)}</span></li>' for a, b in AWARDS)
    html = head("Dhruvpuri Goswami | Forward-deployed Data & AI Engineer", desc, "", "#06090a", f'<link rel="modulepreload" href="js/worlds/hall.js">\n<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n')
    html += f'''<body class="home">
{nav("", "home").replace('data-tone="light"', 'data-tone="dark"')}
<div class="hall"><canvas aria-hidden="true"></canvas></div>
<main id="main">
<section class="hero dark" id="top" data-tone="dark">
  <div class="hero-in">
    <h1 aria-label="Dhruvpuri Goswami"><span class="ln" aria-hidden="true"><span>Dhruvpuri</span></span><span class="ln" aria-hidden="true"><span>Goswami</span></span></h1>
    <p class="lead">Forward-deployed data &amp; AI engineer. I work inside a client’s problem, in any industry, and ship the data platforms and AI tools that solve it.</p>
    <div class="cta"><a class="btn" href="#work">See my work{ARROW}</a><a class="btn btn-line" href="{CV}" download>Download résumé</a></div>
  </div>
  <ul class="trust"><li>Data Engineer at Kenexai</li><li>Databricks Certified Professional</li><li>Claude Certified Developer</li><li>Employee of the Quarter</li></ul>
</section>
<section class="intro sheet" data-tone="light" data-solid aria-label="What I do">
  <p class="say">Hiring platforms, consumer health, retail, public services. I sit with the people who own the problem, find where the data breaks, and ship the fix: migrations, streaming pipelines and AI on top.</p>
  <ul class="facts"><li class="rise"><strong>70–80%</strong><span>less effort on database migrations with the platform I built</span></li><li class="rise"><strong>40%</strong><span>less processing time after integrating source systems</span></li><li class="rise"><strong>4</strong><span>certifications from Databricks and Anthropic</span></li><li class="rise"><strong>30+</strong><span>client projects delivered as an independent developer</span></li></ul>
</section>
<section class="ride" data-tone="light" data-world="home" data-later style="--bg:#f5f6f4" aria-label="How data travels through my work">
  <div class="stage"><img class="poster" src="img/journey.webp" alt="" loading="lazy"><canvas aria-hidden="true"></canvas></div>
  {rail([j[0] for j in JOURNEY], " all")}
  {"".join(ch)}
</section>
<section class="work sheet" id="work" data-tone="light" data-solid><div class="top"><h2 class="kin">Six projects, up close</h2><p>Each one opens into its own 3D walkthrough, set in the industry it was built for.</p></div><ul class="cards">{cards}</ul>
  <div class="fields"><div class="top"><h2 class="kin">All {TOTAL}, by field</h2><p>Data is my main work. The rest is everything else I have built, from Android apps to a multiplayer game.</p></div><ul>{fields}</ul><a class="btn" href="projects.html">See every project{ARROW}</a></div></section>
<section class="demos sheet" data-tone="light" data-solid aria-labelledby="demos-h"><div class="top"><h2 class="kin" id="demos-h">Try it yourself</h2><p>Two small tools from migration work, built to run in your browser. Paste your own data; nothing is uploaded.</p></div><ul>{"".join(f'<li class="rise"><a href="demos/{d["slug"]}.html"><strong>{e(d["name"])}</strong><span>{e(d["line"])}</span><b>Open the demo{ARROW}</b></a></li>' for d in DEMOS)}</ul></section>
<section class="career sheet" id="career" data-tone="light" data-solid><h2 class="kin">How I got here</h2><ol class="steps">{steps}</ol></section>
<section class="cred sheet" id="credentials" data-tone="light" data-solid>
  <div><h2 class="kin" style="margin-bottom:clamp(2rem,4vw,3.5rem)">Certified and recognised</h2><ul class="ccs">{certs}</ul><p class="wallet">{WALLET[1]} credentials on Databricks Academy in all, including knowledge badges, partner training and accreditations. <a class="go" href="{WALLET[0]}" target="_blank" rel="noopener">See them all{ARROW}</a></p></div>
  <div class="cred-2"><div><h3 class="sub">Awards</h3><ul class="awards">{awards}</ul></div><div><h3 class="sub">Tools I work with</h3><dl class="tools">{tools}</dl></div></div>
</section>
<section class="contact dark" id="contact" data-tone="dark"><div class="contact-in"><h2 class="kin">Have a data problem on the ground?</h2><p class="lead">Tell me what is breaking and who depends on it. I work inside the problem until the fix ships.</p><a class="mail" href="mailto:{MAIL}">{MAIL}</a><div class="cta"><button class="btn" type="button" data-copy="{MAIL}">Copy email</button><a class="btn btn-line" href="{LI}" target="_blank" rel="noopener">LinkedIn</a><a class="btn btn-line" href="{GH}" target="_blank" rel="noopener">GitHub</a><a class="btn btn-line" href="{LC}" target="_blank" rel="noopener">LeetCode</a><a class="btn btn-line" href="{CV}" download>Résumé</a></div></div></section>
</main>
'''
    return html + '<script type="module" src="js/project.js"></script>\n<script type="module" src="js/badges.js"></script>\n' + scripts("", "home")


if __name__ == "__main__":
    (ROOT / "work").mkdir(exist_ok=True)
    (ROOT / "index.html").write_text(index(), encoding="utf-8", newline="\n")
    (ROOT / "projects.html").write_text(catalogue(), encoding="utf-8", newline="\n")
    for i, p in enumerate(PROJECTS):
        (ROOT / "work" / f'{p["slug"]}.html').write_text(project(i, p), encoding="utf-8", newline="\n")
    (ROOT / "demos").mkdir(exist_ok=True)
    for d in DEMOS:
        (ROOT / "demos" / f'{d["slug"]}.html').write_text(demo(d), encoding="utf-8", newline="\n")
    print("built", len(PROJECTS) + 2 + len(DEMOS), "pages")
