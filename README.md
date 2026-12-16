# Dhruvpuri Goswami, portfolio

Live: https://dhruvpuri-goswami.github.io/

A static site: a home page that follows data from source systems to a decision through one 3D architecture, one page each for six projects with their real components in 3D, a projects page listing everything by field, and two working demos. No backend and no build step to host it.

## Run it

The 3D code uses JavaScript modules, so open it through a local server, not by double-clicking the file:

    python -m http.server 8123

Then visit http://localhost:8123

## Publish it

The site is live at https://dhruvpuri-goswami.github.io/, served by GitHub Pages from the `main` branch of `dhruvpuri-goswami/dhruvpuri-goswami.github.io`. To update it, rebuild, commit and push; Pages redeploys in about a minute:

    python tools/build.py
    git add -A
    git commit -m "Update site"
    git push

## Edit it

| To change | Edit |
|---|---|
| Project text | `tools/content.py`, then run `python tools/build.py` |
| The full project list and its fields | `tools/catalog.py`, then run `python tools/build.py` |
| Home page text, career, certifications | `tools/build.py`, then run it |
| Certificate badges | `CERTS` in `tools/build.py` (name, issuer, image, dates, ID, verify link); images in `img/badges/`; tilt and flip in `js/badges.js` |
| Colours, type, layout | `css/site.css` |
| A project's 3D scene | `js/worlds/<name>.js`: its parts, the links between them, and per chapter what to look at and what lights up |
| The home page journey | `js/worlds/home.js` (one record followed through seven stages), `JOURNEY` in `tools/build.py` (text) |
| The data hall behind the opening and contact | `js/worlds/hall.js` |
| The projects page scene | `js/worlds/atlas.js`: a dial with one sector per field; tiles are read from the list on the page |
| The parts in every scene (databases, Kafka topics, jobs, tables, screens) | `js/arch.js`; each scene in `js/worlds/` lists its parts, links and chapters |
| The demos | `js/demos/reconcile.js`, `js/demos/ddl.js`; page text in `DEMOS` in `tools/build.py` |

`index.html`, `projects.html`, `work/*.html` and `demos/*.html` are generated, so edits made there are overwritten by the next build.

## How it is put together

- `js/core.js`: renderer, lighting and camera. On slow machines it drops the soft shadows first, then the resolution.
- `js/site.js`: smooth scroll, menu, text reveals. `js/project.js` runs every scroll journey, on the home page and the project pages. `js/home.js` runs the data hall. `js/projects.js` runs the projects page.
- `img/badges/`: the official badge images, from my public Databricks credential pages and from Anthropic for Claude Certified Developer – Foundations.
- `img/work/`: a still and a short loop of each scene, used in the gallery.
- Reduced motion shows one still frame per chapter. Without WebGL, images replace the scenes.

Three.js, GSAP, Lenis and Mona Sans are bundled. Licences: `js/vendor/THREE-LICENSE.txt`, `fonts/OFL.txt`.
