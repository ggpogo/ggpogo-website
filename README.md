# GGPoGo Website

Source of truth for the ggpogo.com website design system and page content. This is the **website** repo — separate from the Event Tools repo (`ggpogo-event-tools`), which has its own version stream and lifecycle.

## What's here

```
deliverables/
  ggpogo-site-styles.css   — the site-wide stylesheet (paste into Blocksy → Additional CSS)
  homepage-block.html      — the Home page Custom HTML block
  footer-block.html        — the footer content block (paste into Blocksy footer HTML element)
docs/
  CHANGELOG.md             — full version history of the stylesheet
  stats-worker-derivation.md — Cloudflare Worker code for live homepage stats
```

## Canonical files, versioned by git

Following the Event Tools convention: **filenames are canonical** (no version in the filename). The version lives *inside* each file's header comment and in **git tags**. The stylesheet's current version is the authoritative one; `docs/CHANGELOG.md` is the running history.

Current version: **v2.1.0**

## Versioning (semver)

The stylesheet follows semantic versioning. The test: **"would the previous version's markup still render correctly against this CSS?"**

- **Major (X.0.0)** — no. Foundational break: theme swap, page-frame restructure, primitive vocabulary rewrite. (v2.0.0 = the 3a redesign on Blocksy.)
- **Minor (0.X.0)** — yes, and something new works. Additive: new primitives, new page treatments, new components. (v2.1.0 = live data + button bounce + footer.)
- **Patch (0.0.X)** — yes, and something existing works better. Bug fixes, single-selector tweaks.

This is **distinct** from the Event Tools HTML stream, which increments on *every* delivery regardless of change type. Two repos, two schemes — don't conflate them.

## Stack

- WordPress on SiteGround, Cloudflare CDN
- **Blocksy** theme (boxed layout provides the paper-card-on-parchment structure)
- CSS delivered via Appearance → Customize → Additional CSS (full-file replacement)
- Home page + footer are Custom HTML blocks
- Live stats: Cloudflare Worker (`ggpogo-campfire-proxy`) → Firebase RTDB `stats:public` → homepage fetch

## Deploy sequence

1. Paste `deliverables/ggpogo-site-styles.css` into Additional CSS → Publish
2. Paste `deliverables/homepage-block.html` into the Home page Custom HTML block → Update
3. Paste `deliverables/footer-block.html` into a Blocksy footer HTML element; remove empty footer columns → Publish
4. (Optional) Deploy the Worker code from `docs/stats-worker-derivation.md` for live stats
5. Purge caches: **SiteGround → Cloudflare → hard reload incognito** (both layers required)

## Design tokens (quick reference)

Blue `#1FA5DC` · Blue-deep `#0E5C9E` · Green `#7DC25C` · Orange `#F08838` · Gold `#F5C842` (accents only) · Navy `#0D2D52` · Paper `#FFFCF2` · Parchment `#d9d2c0` · Paper-edge `#E8DEC0`

Fonts: Fredoka (headings) · Nunito (body) · Caveat (handwritten accents)

## Content integrity (hard rule)

Only real, confirmed facts ship. Unknown values get explicit `[BRACKETED]` placeholders — never plausible-sounding guesses. Real values: 8,200+ members (club membership; community at 8,232 and climbing), founded 2024, co-ambassadors Eric and Daniel.
