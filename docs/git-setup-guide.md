# Setting Up the GGPoGo Website Git Repo

First-time setup for a **new** repo to version-control the website files (separate from the Event Tools repo). Commands are for Windows (your home desktop), with notes where PowerShell differs.

---

## Step 0 — Prerequisites

- Git installed and configured (you already have this from the Event Tools repo).
- Decide where the repo lives locally. Suggested, matching your Event Tools path pattern:
  ```
  C:\Users\niani\Documents\GGPoGo\Code\ggpogo-website
  ```

## Step 1 — Unzip the repo files

Extract `ggpogo-website-repo.zip` into your chosen folder so you have:

```
ggpogo-website\
  README.md
  .gitignore
  .gitattributes
  deliverables\
    ggpogo-site-styles.css
    homepage-block.html
    footer-block.html
  docs\
    CHANGELOG.md
    stats-worker-derivation.md
```

## Step 2 — Initialize the repo

Open a terminal in that folder (Shift-right-click → "Open PowerShell window here", or `cd` to it):

```bash
cd C:\Users\niani\Documents\GGPoGo\Code\ggpogo-website
git init
git branch -M main
```

## Step 3 — First commit

```bash
git add .
git status
```

Check `git status` shows all the files staged and **nothing** you don't want (no secrets, no stray files). Then commit:

```bash
git commit
```

This opens your editor (Notepad, per your Event Tools setup). Paste this commit message:

```
Initial commit — website v2.1.0 (3a papercraft redesign)

Site-wide stylesheet, homepage block, and footer block for the
ggpogo.com 3a papercraft redesign, plus docs.

Deliverables (canonical filenames; version tracked in-file + tags):
- ggpogo-site-styles.css (v2.1.0) — 3a design system: paper-card-on-
  parchment page frame, papercraft primitives (pball, tape, mark,
  sticker, polaroid, papercard, btn, eyebrow, cav), homepage section
  styles, button hover bounce, footer styles, mobile pass.
- homepage-block.html (v2.1.0) — Home page Custom HTML block: hero,
  cadence grid, photo wall, live stats band, meet-your-ambassador,
  Option-B CTA. Google Calendar integration (Next Event + per-type
  cadence lookups, America/Los_Angeles-correct). Firebase stats:public
  hooks with fallbacks. Real content only.
- footer-block.html (v2.1.0) — footer content with Privacy Policy link.

Docs:
- CHANGELOG.md — full stylesheet version history (1.0.0 → 2.1.0).
- stats-worker-derivation.md — Cloudflare Worker code to derive live
  homepage stats (events hosted, avg Raid Hour check-ins) from Topi
  data, validated against the real 485-event dataset.

Theme: Blocksy (boxed layout). Stack: WordPress/SiteGround/Cloudflare.
Versioning: semver (distinct from Event Tools' per-delivery scheme).
```

Save and close the editor to finish the commit.

## Step 4 — Tag this version

Matching the Event Tools tag discipline:

```bash
git tag -a v2.1.0 -m "Website v2.1.0 — 3a papercraft redesign + live data + footer"
```

## Step 5 — Create the GitHub repo and push

Create a new **private** repo on GitHub named `ggpogo-website` (empty — no README/gitignore, since you have them locally). Then:

```bash
git remote add origin https://github.com/<your-username>/ggpogo-website.git
git push -u origin main
git push origin v2.1.0
```

Replace `<your-username>` with your GitHub username (the same account as your `ggpogo-event-tools` and `ggpogo-pokemon-icons` repos).

---

## Going forward — the per-change flow

Once set up, each future change (e.g. the About page in a later version) follows the same rhythm as Event Tools:

```bash
git status              # always check first
git add .
git commit              # write a message describing the change
git tag -a vX.Y.Z -m "..."   # tag if it's a version bump
git push
git push origin vX.Y.Z
```

**Version bumps follow semver** (the test: "would the previous markup break against this CSS?"):
- Major `X.0.0` — breaking structural change
- Minor `0.X.0` — additive (new page, new component)
- Patch `0.0.X` — bug fix

Note this is **different** from Event Tools, which bumps on every delivery. Keep the two straight.

## When you build `/shipit` later

Your notes mention wanting a cross-platform `/shipit` Claude Code skill to replace the Windows-only `commit.bat`. When you get to that, this repo can use the same skill — the flow above (add → commit → tag → push → push tag) is identical to Event Tools, just with semver tags instead of monotonic ones.
