# Surendiran B J — Portfolio

A single-page, dark-mode portfolio built around an interactive Three.js identity graph that nods to CloudScope (the AWS attack-path project at the centre of the work), with hand-crafted SVG architecture diagrams for each project.

**Live sections:** hero · about · skills · work · research & recognition · credentials · contact

## View it

Just open `index.html` in a browser. Everything is local — Three.js r160 is bundled in `scripts/vendor3d.js`, so the hero graph works without a dev server. An internet connection is only needed for Google Fonts (the site falls back to system fonts offline).

For the nicest experience (and reliable clipboard access), serve the folder:

```powershell
cd surendiran-portfolio
python -m http.server 8080
# open http://localhost:8080
```

## Deploy it

It is a static site with no build step. Drag the folder into Netlify, Vercel, Cloudflare Pages, or push it to GitHub Pages — no configuration needed.

## Structure

```
surendiran-portfolio/
├─ index.html                  all page content
├─ assets/
│  ├─ favicon.svg              graph monogram
│  ├─ og.jpg                   1200×628 social preview
│  └─ Surendiran_BJ_Resume.pdf downloadable résumé
├─ styles/
│  └─ main.css                 design system, layout, responsive + reduced-motion
└─ scripts/
   ├─ vendor3d.js              Three.js r160
   ├─ scene.js                 hero node graph, edges, orbit rings, starfield
   └─ main.js                  loader, scroll reveal, counters, tilt, menu, copy, clock
```

## Details worth knowing

- **The hero graph** is ~78 nodes on a fibonacci shell with proximity edges, a wireframe core, two orbit rings and a starfield. It reacts to pointer movement, pauses when scrolled out of view or when the tab is hidden, and renders a static frame for `prefers-reduced-motion`.
- **Project art** is hand-built inline SVG (attack-path graph, Merkle tree + block chain, MinIO storage pool) so there are no image assets to load.
- **Motion** is progressive: scroll reveals, number counters, 3D card tilt, hover sheens and a soft cursor glow. All of it degrades cleanly without JavaScript or with reduced motion enabled.
- **Content** is taken from the supplied résumé; the résumé PDF is included for download.
- **No tracking, no cookies, no external JS.** The only third-party request is Google Fonts.

## Customising

- Colours and type live in the `:root` block at the top of `styles/main.css` (`--cyan`, `--violet`, `--bg`, font stacks).
- Copy lives directly in `index.html`; each section is labelled with a numbered kicker.
- The hero graph's density, radius and colours are in `scripts/scene.js` (`count`, `radius`, `palette`).
- The social preview is `assets/og.jpg` — replace it if you change the headline.
