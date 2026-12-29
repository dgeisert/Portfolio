# portfolio.geisert.me

A plain HTML/CSS/JS portfolio with no build step, hosted on GitHub Pages.

```
index.html        Home page (hero graph, prototypes, film and video, AI games, Jamference, about)
project.html      Case-study page. Opened as project.html?p=<slug>
js/data.js        ALL CONTENT: projects, awards and links. Edit this file to update the text of a project.
js/app.js         Rendering, the hand-drawn wires between nodes, image fallbacks, YouTube embeds, nav
css/style.css     Sketchbook theme: colours and type at the top, then layout and components
assets/fonts/     Self-hosted fonts (Shantell Sans for handwriting, Atkinson Hyperlegible Next for body text)
resume/           David_Geisert_Resume.pdf (linked from intro.html), plus _Product and _Engineering versions (linked from the nav)
assets/img/       Local images (see below)
CNAME             portfolio.geisert.me (needed for the custom domain)
```

## Add a project

Add an object to `projects` in `js/data.js`. If you include `body` (HTML), it gets a case-study page. Without one, the card links straight to the first entry in `links`.

## Choose what the home page shows

The home page shows a chosen set of projects, not everything in `data.js`. The lists are at the top of `js/app.js`:

- `HOME.products`, `HOME.meta`, `HOME.filmLead`, `HOME.films` and `HOME.games` are the slugs shown in each section, in order.
- `HERO` is the node graph at the top: four branch labels, each wired to one or two projects, with `x` and `y` as a percentage of the graph area.
- `ORDER` is the previous / next order on case-study pages.

A project left out of these lists keeps its case-study page and can still be linked to.

## How the sketch style works

- Any element with class `node` gets a hand-drawn outline.
- A container with `data-graph data-wire="chain"` wires its nodes together in order. `data-wire="grid"` wires the section heading to the first card, along the first row, then down each column.
- Motion is switched off for visitors who ask their system to reduce it.

## Images to copy over from the Lovable project

These five images exist only in the Lovable project. Until you add them, the site loads them from the old Lovable URLs as a fallback. Copy them from your Lovable repo's `src/assets/` (or save them from the live site) into `assets/img/` with these names:

| File | From the Lovable site |
|---|---|
| `profile.jpg` | /assets/profile-DqMNnW2W.jpeg |
| `storymachine.png` | /assets/storymachine-DQ6-jpDd.png |
| `anotherlikethat.png` | /assets/anotherlikethat-DIMZDGCu.png |
| `liftednews.jpg` | /assets/liftednews-DWtpbrMG.jpg |
| `playmachine.jpg` | /assets/playmachine-D107z2nW.jpg |

`og.jpg` (1200×630) is the social preview image used when the link is shared.

Game images are hotlinked from itch.io and geisert.me, so they update when you change them there.

## Deploy

1. **Push.** This folder is a clone of `github.com/dgeisert/Portfolio` (branch `master`). After making changes:
   ```
   git add -A && git commit -m "Update portfolio" && git push
   ```
2. **Turn on Pages.** In the repo, go to **Settings → Pages → Build and deployment**, set Source to *Deploy from a branch*, and pick `master` and `/ (root)`.
3. **Add DNS on WordPress.com.** Go to **Upgrades → Domains → geisert.me → DNS records → Add record** and add:
   - Type `CNAME` · Name `portfolio` · Value `<your-github-username>.github.io`

   This leaves geisert.me itself on WordPress. Only the `portfolio.` subdomain goes to GitHub.
4. **Set the custom domain.** Back in **Settings → Pages**, enter `portfolio.geisert.me` as the custom domain (the `CNAME` file already contains it). Wait for the DNS check to pass, then tick **Enforce HTTPS**. The certificate can take up to an hour.
5. **Optional: verify the domain.** To stop anyone else from claiming the subdomain, go to GitHub **Settings (your profile) → Pages → Add a domain** and add the TXT record it gives you on WordPress.com as well.
6. **Update links.** Point the "Portfolio" link on geisert.me, and the URLs on LinkedIn and itch.io, to `https://portfolio.geisert.me`.

## Preview locally

```
python3 -m http.server 8000   # then open http://localhost:8000
```
