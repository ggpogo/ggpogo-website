# GGPoGo.com — Site-Wide Stylesheet Changelog

Full historical changelog for `ggpogo-site-styles-*.css`. The in-file
header only lists the latest version's changes going forward — this
file is the source of truth for everything before that.

---

### 1.0.0 — Initial design system

### 1.1.0 — Homepage Concept B (hero, inline stats)

### 1.2.0 — Events page (shorter hero)

### 1.2.x — Footer overhaul + layout fix

### 1.3.0 — Resources page redesign (Concept C)

### 1.4.0 — Cross-site unification
Cross-site unification: `gg-page-header` (tall/short), folder-tab nav, `gg-section-label`, `gg-cta-band` (green/blue), `gg-card-icon`, translucent hero stats, Event Tools in nav, contained max-width.

### 1.4.1 — Header/nav fixes
Fix bgwave URL + opacity, constrain header content, folder tab geometry redesign (no float), legacy Events HTML class mapping, SVG icons in `gg-card-icon`.

### 1.4.2 — Aggressive Astra targeting
Override `--ast-container-max-width`, target `.site-primary-header-wrap` directly, force bottom alignment on header section wrappers.

### 1.4.3 — Header width + Resources rows
Header white background restored to FULL WIDTH (constraint moved to inner `.ast-builder-grid-row` only). bgwave attached as direct `background-image` on `.site-header` so it can't be clipped. Header padding tightened further. Resources rows forced to `width: 100%` to fix staircase separators.

### 1.4.4 — Root-caused via DOM inspector
- (a) Logo shrunk 120px → 68px. The 120px logo was the real cause of header height, not leftover padding (confirmed: computed box was 120x120).
- (b) Nav menu given `flex-wrap: nowrap`. 6 tabs were wrapping ("Contact" dropping to its own row) because the right-side grid section has no width floor forcing them onto one line.
- (c) bgwave `background-image` on `.site-header` REMOVED. bg-wave.png is a tall portrait full-bleed graphic (~1024x1536), not a thin strip asset — squashing it to `background-size: 100% 80px` was always going to look like a smear, confirmed by viewing the actual file. Reapplied instead as a subtle full-bleed layer BEHIND `.gg-page-header`'s gradient (low opacity, gradient stays visually dominant on top).

**Notes carried from this version:**
- Not fixed, needs editor action: Resources page has empty `gg-res-row` blocks between real link rows (confirmed via DOM inspector — real empty nodes in the page content, not a CSS spacing artifact). Delete them in the block editor's List View. No CSS rule can fix content that isn't there.
- bg-wave.png is 1.9MB on disk. Recompression to a web-friendly size (target under 150KB) is recommended regardless of where it's used. **Still outstanding as of 1.4.9.**

### 1.4.5 — Map page support (merged from parallel session)
- (a) `nav-map` tab added to nav class list, grouped with Resources/Contact (orange stripe).
- (b) New `gg-map-card` component (embed frame, Open Full Map pill button, 3-up info grid built on `gg-card-icon`) for the new `/map` page. Reuses existing variables/components only — no new color tokens introduced.
- No 1.4.4 header/logo/bgwave fixes were touched.

### 1.4.6 — Map tip callout
Added `gg-map-tip`: small gold callout (per locked color rules, sun is tip-boxes only) on the `/map` page, instructing visitors to tap map elements for names/details.

### 1.4.7 — Map tip icon bugfix
`gg-map-tip` icon had no sizing rule, so a raw emoji rendered at full text scale instead of matching the ~18px line-icon system. Added `.gg-map-tip svg` sizing rule.

### 1.4.8 — Mobile title + nav stacking (first pass)
Root-caused via DOM inspector, two mobile-only bugs:
- (a) Site title ("GGPoGo.com") was wrapping letter-by-letter on mobile — computed box was ~36px wide with no white-space rule. Fixed with flex-basis + `white-space: nowrap` + ellipsis fallback, scoped to `max-width: 768px`.
- (b) Section 7's false comment claimed folder tabs were "desktop-only" — WRONG. Astra's mobile hamburger menu reuses the same `.main-header-menu` markup, so the folder-tab `flex-wrap: nowrap` + tab-shape rules had no media guard and were fighting Astra's own `stack-on-mobile` column layout, producing a ragged wrapped tab-grid instead of a stacked list ("About" bleeding off-screen). Fixed with an explicit mobile override: `flex-direction: column`, full-width rows, top stripe (`::before`) repositioned to a 3px left-edge color bar instead of removed, so stripe-color grouping still reads on mobile.

**Known issue found after shipping 1.4.8:** the mobile nav selector used `#ast-hf-mobile-menu ul.main-header-menu` (ID as an ancestor wrapping a nested `<ul>`) — but DOM inspection confirmed `#ast-hf-mobile-menu` **is** the `<ul>` itself, so the selector matched nothing and none of the 1.4.8 mobile-nav rules applied. The `flex-direction: column` stacking visible in testing was actually Astra's own native `stack-on-mobile` behavior, not this stylesheet. Fixed in 1.4.9.

**Also identified (WordPress config, not CSS):** the mobile off-canvas menu was showing 8 items in the wrong order (including a stray tagline row and Privacy Policy/Event Tools that shouldn't be in primary nav) even though the "Main Menu" in Appearance → Menus was correctly built and assigned to Primary Menu. Root cause: Astra's **Off-Canvas Menu** location (a separate slot from Primary Menu, set under Astra → Customize → Header Builder → Off-Canvas Menu → Configure Menu from Here) had no menu explicitly assigned ("— Select —"), causing an undocumented fallback behavior. Fixed by assigning "Main Menu" to the Off-Canvas Menu location as well.

### 1.4.9 — Mobile nav selector fix (corrected 1.4.8)
Corrected the v1.4.8 mobile nav fix, which shipped with a selector bug: `#ast-hf-mobile-menu` was treated as a wrapper containing a nested `ul.main-header-menu`, but DOM inspection confirmed `#ast-hf-mobile-menu` **is** the `<ul>` itself — so none of 1.4.8's mobile-nav rules ever matched, and the folder-tab desktop styling (background, padding, top-stripe) was still rendering on mobile even though items happened to stack (that was Astra's own native `stack-on-mobile` behavior, not this stylesheet). Fixed with the confirmed real selector chain: `ul#ast-hf-mobile-menu.main-header-menu > li.menu-item > a.menu-link`, including the `::before` stripe (now correctly overridden from top-bar to left-edge bar with left/right/border-radius all reset, not just top/width/height as before).

Separately (WordPress admin, not CSS): identified and fixed the cause of the mobile menu showing 8 wrong items in the wrong order — Astra's Off-Canvas Menu location had no menu assigned, causing a fallback that pulled in stray items instead of mirroring Primary Menu. Fixed by assigning Main Menu to the Off-Canvas Menu location too (Astra → Customize → Header Builder → Off-Canvas Menu → Configure Menu from Here).

---

**Sourcing note:** the 1.5.0 entry below was backfilled from that version's in-file changelog header (captured before it was overwritten by 1.5.1's delivery) rather than from delivery notes written at the time — a prior session's closing note here had declared changelog entries would stop and live only in the CSS file's in-file header, which is inconsistent with the project convention that the in-file header carries only the latest version and this file carries full history. That note has been removed and the convention resumes below.

### 1.5.0 — Site title wordmark styling
Site title ("GGPoGo.com") was plain default sans-serif with no color. Now: Fredoka font, 600 weight, 1.35rem (was default browser size, ~1rem-ish), brand blue (`--gg-blue`), with a subtle hover transition to `--gg-blue-deep`.

**Scoped note:** a true multi-color split ("GG" blue / "PoGo" navy / ".com" green, as shown in the design mockup) is NOT deliverable via CSS alone — WordPress renders Site Title as one plain-text string with no per-word spans, so there's nothing for color rules to target individually. Shipped single-color instead of a rule that silently can't do what it claims. A true multi-tone version would need a child-theme template edit or a small JS wrap script, not a stylesheet change — flag if that's wanted later.

The mobile-scoped 1.1rem override (set in v1.4.8, Section 26) still applies on top of this and is unaffected.

### 1.5.1 — Map page title shakedown
Added `.page-id-319` to Section 24's title-hiding list now that the Map page is published (page ID 319), matching the treatment already applied to Home/About/Events/Resources/Contact/Event Tools. Also removed Section 24's now-stale "TODO: once the new Map page is published..." note, since that condition is now met.

### 1.5.2 — Event Tools page weight reduction (bg-wave)
Prompted by a concern that `/event-tools/` may be loading slowly for users on lower-spec devices or slower connections. Investigated the actual asset weight of the page and found `bg-wave.png` — the `.gg-page-header::before` texture layer shared across Home/Events/Resources/Event Tools/Map — is **1.86MB**, despite rendering at only 14% opacity with `mix-blend-mode: overlay`. This was already flagged as an outstanding issue back in the 1.4.9 entry above ("recompression to under 150KB recommended... still outstanding") but never actioned.

Two things came out of this:
1. **CSS change (this release):** added `.page-id-149 .gg-page-header::before { background-image: none !important; }` so Event Tools specifically drops the texture layer entirely — the `.gg-page-header` gradient background itself is untouched, only the decorative overlay is removed. Other `gg-page-header` pages are unaffected by this rule.
2. **Image recompression (not a CSS change — needs manual upload):** downloaded the live `bg-wave.png`, confirmed it's a flat-color wavy gradient graphic (1024×1536, no fine detail/photographic content), and recompressed it as WebP. At quality 75 it comes out to **9.3KB — a 99.5% reduction** — verified visually indistinguishable from the original at the 14% opacity/overlay-blend it's actually shown at. Delivered as `delivery-assets/bg-wave.webp` in the project working directory (an `-optimized.png` alternative at ~199KB is also available if staying in PNG format and reusing the exact same file path/URL is preferred over introducing a new `.webp` URL). This benefits every `gg-page-header` page once uploaded to the Media Library and the CSS `url()` above is repointed at it — not yet done, pending Eric's upload and the resulting URL.

### 1.5.3 — bg-wave.png repointed at the recompressed upload
Eric uploaded `bg-wave-optimized.png` through the Media Library's normal "Add Media" flow, which (as expected — WordPress doesn't overwrite same-named files through that flow) gave it a new URL: `/wp-content/uploads/2026/07/bg-wave.png`, rather than replacing the original `/uploads/2026/04/bg-wave.png` in place. Fetched the new URL directly to confirm it resolves and is the expected size (**199,178 bytes**, matching the optimized PNG generated in 1.5.2) before repointing the CSS at it.

Section 24's `.gg-page-header::before` rule now points at the new URL. Benefits every `gg-page-header` page except Event Tools, which already opts out of this layer entirely as of 1.5.2. No visual change expected on any page — same image content at a smaller file size, and the effect was already visually imperceptible at 14% opacity before this change (confirmed via a live headless-browser screenshot in this session's engineering breakdown).

The original 1.86MB file at `/uploads/2026/04/bg-wave.png` is now orphaned (no longer referenced anywhere) but was left in place — deleting media library files is Eric's call, not something to do automatically.

---

### 2.0.0 — 3a Papercraft Redesign (MAJOR — breaking)

The first foundational break since 1.0.0. The entire 1.x line was an Astra-themed system built around a gradient `gg-page-header`, folder-tab navigation, and a family of `gg-*` card components. This release replaces that with the "3a" papercraft design language on the **Blocksy** theme. The previous markup will not render correctly against this CSS (and vice versa), which is what makes this a major bump rather than a 1.6.0 — the semver test ("would the previous version's markup still work against this CSS?") fails.

**Why major, explicitly:** theme swap (Astra → Blocksy), page-frame restructure (gradient headers → paper-card-on-parchment), and a full primitive vocabulary replacement. Any one of those would arguably justify a major; together they unambiguously do.

**Theme migration (prerequisite, done before this CSS):**
- Switched from Astra to Blocksy. Chosen because Blocksy's native "Boxed" site layout provides the paper-card-on-parchment container structure directly, eliminating the entire class of Astra container-width override wars that consumed much of 1.4.x.
- Blocksy Customizer configured (verified in an unpublished preview session): Boxed layout at 1140px; Site Background = parchment `#d9d2c0`; Content Background = paper `#FFFCF2`; fonts Fredoka/Nunito/Caveat loaded natively (Caveat force-loaded via the Pullquote typography slot, since this Blocksy version has no load-only option); header + footer backgrounds set to paper with a paper-edge hairline.
- Blocksy's 8-slot global palette holds only 4 of the 11 brand tokens (blue, blue-deep, ink-soft, navy). The other 7 (paper, parchment, paper-edge, green, orange, gold, ink-mute) are defined as CSS variables in this stylesheet instead — see below.

**What this CSS delivers:**
- **Self-contained variable set (Section 2).** All 11 brand tokens as `--gg-*` variables, so primitives don't depend on Blocksy's palette custom-property names. Deliberately decoupled from the theme so a future theme setting change can't silently break the primitives.
- **Page-frame grain overlay (Section 3).** Adds the multiply-blended fractal-noise grain to Blocksy's boxed content surface via `::after`, targeting several Blocksy wrapper-class candidates for version resilience. `pointer-events: none` so it never intercepts clicks.
- **Papercraft primitives (Section 4).** The reusable 3a vocabulary, ported from the approved design with `gg-` prefixes to avoid Gutenberg/Blocksy collisions: `.gg-pball` (pure-CSS Poké Ball, sized by inline width/height/color), `.gg-tape` (washi tape, multiply blend), `.gg-mark` (highlighter swipe with organic asymmetric blob radius), `.gg-sticker` (pill badge, white border), `.gg-polaroid` (photo frame + Caveat caption, accepts an `<img>` in `.ph`), `.gg-papercard` (standard surface), `.gg-btn` (chunky raised-edge button, `.pri`/`.blue`/`.ghost`, with active-state squish), `.gg-eyebrow`, `.gg-cav`, `.gg-fd`.
- **`.gg-btn-blue` (Section 4g).** Provided as a standalone class specifically for the header Discord button, applied via Blocksy's button Advanced → CSS class field. Both `.gg-btn.blue` and `.gg-btn-blue` forms resolve, so either markup works.
- **Homepage section styles (Section 5).** Layout/spacing/responsive rules for the Home page Custom HTML block, scoped under `.gg-home` so nothing leaks to the still-untranslated 1.x pages during the 2.1.0+ transition. Covers hero (asymmetric 2-col), cadence grid (3-up), photo wall (polaroid row), stats band (inset paper-dim with dividers), meet-your-ambassador split, and the Option-B closing CTA (a taped paper note, not a navy slab).
- **Footer hairline (Section 6).** 1px paper-edge top border, delivered here because Blocksy's footer row only offers shape-dividers, not a border.
- **Mobile (Section 8).** Grids collapse to single-column; stats band wraps to 2x2 with dividers hidden; photo wall becomes horizontally scrollable rather than clipped; hero photo card stacks under the copy.

**Fonts (Section 1):** kept a Google Fonts `@import` for Fredoka/Nunito/Caveat as a *safety fallback* even though Blocksy loads them natively — so the primitives never lose their typefaces if the Caveat Pullquote-slot trick is reverted or a theme font setting changes. Browser dedupes against Blocksy's own load.

**Homepage content (companion Custom HTML block):**
- Real content only. The 3a design exploration (from Design Labs) contained realistic but fabricated copy — invented event names ("Larvitar Spotlight"), invented photo captions ("Go Tour bus trip", "Wednesday crew"), invented stats (7,900+, "hosting since 2017"), and invented bio/CTA promises. None of that shipped. Replaced with real facts (6,600+ members, founded 2024, real Discord URL `discord.gg/xk6AgkMgtv`, four real Media Library photos with real event captions: Go Tour, BT91 Meetup, and two Kanto Gmax Rerun) or explicit `[BRACKETED]` placeholder slots where a real value isn't yet known (next-event card details, ambassador photo, two of the four stats).
- **Stats band is live-wired with graceful fallback.** Renders hardcoded fallback numbers immediately, then a small vanilla-JS `fetch()` swaps in live values from a Firebase `stats:public` node if it exists, failing silently to the fallbacks otherwise. Passes the standing WP-sanitizer pre-delivery checks (zero raw `&&`, zero raw `@` in strings, zero `confirm()`).

**Backend (delivered as snippets, applied separately by Eric — NOT auto-applied):**
- A Firebase rules addition for a public-readable `stats:public` node (raw `stats:cache` stays auth-only; only a small derived summary is exposed).
- A Cloudflare Worker addition to the scheduled job that computes the summary (event count, avg attendance, etc.) from the existing `stats:cache` data and writes it to `stats:public`. Until this is deployed, the homepage simply shows the fallback numbers — nothing breaks.

**Deferred (explicitly NOT in 2.0.0):**
- About / Events / Resources / Contact page treatments → 2.1.0 through 2.3.0. These pages continue to render with 2.0.0 primitives available but no page-specific styling until then.
- Motion pass (scroll fade-ins, stat counter animation, ambient drift) → 2.4.0. Kept out so it never blocks landing the visual language.
- Photo auto-sort pipeline (phone → cloud folder → EXIF date sort → website) → separate future workstream, unscheduled.

**Not ported from 1.x (intentionally dropped):** the Astra container-width variable overrides, the full-width-header-with-constrained-inner-row machinery, folder-tab nav geometry, the bg-wave page-header texture layer, the mobile hamburger-menu selector fixes, and all `gg-page-header` / `gg-cta-band` / `gg-card-icon` / legacy hero-alias components. Blocksy's native layout plus the new primitives replace all of it. The old Astra theme was left installed-but-inactive as a fallback until 2.0.0 is verified live.

---

### 2.1.0 — Live Data + Polish (MINOR — additive)

Additive layer on top of the 2.0.0 foundation. The 2.0.0 markup still renders correctly against this CSS; this release only adds new rules and hooks, so it's a minor bump. (Semver test: "would the previous markup break against this?" — no.)

This version rolls up all the additive work done after the 2.0.0 foundation shipped and was verified live: the live-data integrations and the first polish pass. It's deployed as one coherent update rather than as separate intermediate versions that never independently went live.

**CSS additions:**
- **Button hover bounce** (`@keyframes gg-btn-bounce`) — a quick lift-and-settle on hover that plays once. Cancels cleanly on `:active` so it doesn't fight the existing press-squish. Gated behind `@media (hover: hover)` so touch devices don't trigger it, and disabled under `prefers-reduced-motion: reduce`.
- **Footer content styles** (`.gg-footer` and children) — styles a custom footer content block (logo mark + "not affiliated with Niantic" tagline + links including Privacy Policy) at a controlled height. Fixes the empty, too-tall default Blocksy footer widget band. Includes a mobile stack at ≤700px.

**Companion homepage block (v2.1.0) additions (documented here for cross-reference; the block is a separate file):**
- **Google Calendar integration** — the Next Event card pulls the soonest upcoming event live (title, date, time, location); each cadence card gets a "NEXT:" line showing the soonest event of that type, matched by title keywords from the calendar spec's inclusion list. All date/time formatting forced to `America/Los_Angeles` so times are correct for every visitor regardless of their timezone; all-day events formatted in UTC to avoid an off-by-one day roll. Shows real calendar time (no Raid Hour +15 adjustment). Fails silently to hardcoded fallbacks.
- **Live stats hooks** — the stats band reads a Firebase `stats:public` node for events-hosted-this-year and avg-Raid-Hour-check-ins, with static fallbacks (100+, 120+) shown until the Worker writes the node. Fetch keys: `eventsThisYear`, `avgRaidHour`. Member count and "since" remain static (8,200+, 2024).
- **Real ambassador photo** wired into the polaroid with `object-fit: cover` defensive sizing.
- **Member count** updated to 8,200+ throughout (community at 8,232 and climbing; shown as 8,200+).
- All additions pass the WordPress Custom HTML sanitizer checklist (calendar ID's `@` encoded as `\u0040`, zero raw `&&`, Campfire URL uses `&amp;`, no `confirm()`).

**Backend (delivered as a snippet, applied separately by Eric — not auto-applied):**
- Worker derivation code (validated against the real 485-event Topi dataset) computing `eventsThisYear` (ambassador-hosted, already-happened, current year) and `avgRaidHour` (avg `CHECKED_IN` count at Raid Hour events, last 6 months), written to `stats:public` on the existing daily cron. Check-in data was found to live in `rsvp_status` as the value `CHECKED_IN`.

**Deferred (still NOT in 2.1.0):**
- Live member count (the tracker's `/stats` endpoint exposes it — see below — but wiring deferred as the least-critical stat).
- About / Events / Resources / Contact page treatments → 2.2.0+.
- Motion pass beyond the button bounce (scroll fade-ins, stat counters) → later.

---

### 2.1.1 — Copy + Spacing Fixes (PATCH)

Polish pass responding to a homepage review. No new components; additive CSS only, existing markup unaffected.

**Copy (homepage block):**
- **Removed all em dashes from visible copy.** Em dashes read as an AI-generation tell and also violate the project's no-long-dashes style rule. Recast into natural sentence breaks, commas, and periods throughout (hero lede, all three cadence descriptions, photo-wall caption, ambassador bio, CTA). Code comments retain dashes (they don't render).
- **New tagline:** "Your Pokémon GO crew, wherever you're from." Replaces the longer, more awkward "A Garden Grove Pokémon GO community that shows up together." Deliberately non-geo-specific to welcome visitors and out-of-town trainers, not just locals. The `.gg-mark` highlight now wraps "crew."
- **Reworked lede** to carry the Garden Grove specifics the tagline dropped, while staying welcoming ("Locals and visitors alike are always welcome").
- Softened a couple of Caveat asides that read as trying-too-hard ("the cadence, roughly ↓" → "here's roughly how it goes"), and removed the ♥ from "just show up" and the ▸ triangles from the CTA buttons (replaced with clean → arrows).

**Fake-button fix (homepage block):**
- The **"Legendary rotation" element** in the Next Event card was a `.gg-sticker` — styled like a clickable pill (shadow, white border) but inert, so it read as a broken button. Replaced with a **decorative paper tag** (flatter, slightly rotated, tint-fill, no button affordances) that shows the event's **real type**, derived live from the event title via `typeLabel()` (Raid Hour / Community Day / Major event), and hides itself entirely if the type isn't recognized rather than mislabeling. Fallback state shows "Raid Hour" to match the fallback event.

**CSS (this file):**
- **Blocksy footer container compression** — trims the empty vertical band above the custom `.gg-footer` by zeroing Blocksy's footer widget-area padding and hiding empty widget areas. The real fix remains removing the empty footer widget columns in Customize → Footer; this CSS is a backstop.
- **Header primary-nav spacing** — even left/right padding on menu links plus slightly smaller nav type, so a long menu label (e.g. a page-title-length item) doesn't crowd the shorter ones or unbalance the row.

**Also cleaned:** the in-file changelog header was trimmed to list only the latest version (2.1.1), per the project rule that the companion CHANGELOG.md carries full history. Prior in-file versions (2.1.0, 2.0.0 details) were removed from the stylesheet header; their full entries remain here.

**Reviewer-flagged, deferred / needs Eric:**
- Removing empty Blocksy footer widget columns (builder step; CSS backstop is in place).
- The long "Connecting Garden Grove PoGo Trainers" menu item is a page-title being used as a nav label — consider a shorter menu label in Appearance → Menus.
- Confirm internal link slugs (`/events/`, `/about/`, `/contact/`) match the live page slugs.
- The hero "Ambassador-hosted" gold sticker is also a decorative `.gg-sticker` that looks clickable; left as-is (clearly a label in context) but noted for consistency.

---

### 2.1.2 — Visual Polish (PATCH)

Second polish pass from a homepage review. No new components; additive CSS plus copy/markup tweaks.

**Card contrast (CSS):**
- **Papercards brightened to white** (`#fff`) with a slightly stronger border and a two-layer shadow. They were previously `--gg-paper` (`#FFFCF2`), identical to the page background, so cards blended into the page. White lifts them off the cream without changing the palette philosophy. This also makes the colored icon-square tints read better by contrast.

**Homepage title (CSS):**
- **Hid the WordPress page title on the homepage only** (scoped to `.page-id-8`). The "Home" heading above the hero was redundant and created an awkward gap. Other pages keep their titles. If it persists, there may also be a per-page title toggle in Blocksy's page settings.

**Wordmark (CSS + Blocksy):**
- **Site title "GGPoGo.com" styled in Paytone One**, sitting beside the logo mark instead of stacked under it. Paytone One added to the `@import` fallback and applied via a `.site-title` rule (backstop for Blocksy's Site Title typography control). The logo+name horizontal arrangement is also a Customize → Header setting.

**Homepage block copy/markup:**
- **Fixed the dangling cadence subheading** "weekly, monthly & the big annual ones" (no noun — referenced nothing) → "our events, weekly to yearly".
- **Tape on all three cadence cards** with varied widths/offsets/rotations. Previously only the middle card had tape, which read as accidental. Now consistent-but-organic across all three, with matching slight card rotations.
- **Two additional ambient Poké Balls** (ambassador section, green; CTA section, orange) plus boosted opacity on the lone hero ball (was 0.08, too faint to read). All three are `pointer-events:none` behind content, with `overflow:hidden` on their parent sections so they can't create scrollbars. The motif now reads as intentional rather than one random shape.

**Reviewer-flagged, deferred / needs Eric (carried from 2.1.1, still open):**
- Remove empty Blocksy footer widget columns (builder step; CSS backstop in place).
- Set the logo + site-title horizontal arrangement and assign Paytone One to Site Title in Customize → Header/Typography (CSS backstop in place).
- The long "Connecting Garden Grove PoGo Trainers" menu item — shorten in Appearance → Menus. (Note: the menu in the latest screenshot now shows a clean "HOME" item, so this may already be resolved.)
- Confirm internal link slugs (`/events/`, `/about/`, `/contact/`).

### 3.0.1 — "Park day" redesign, shipped as the GGPoGo Site plugin (2026-12-27)
- New source: `plugin/ggpogo-site/`. It replaces the Additional CSS while active. The Customizer CSS is kept but not printed, so deactivating the plugin restores the old look.
- Stacked wordmark, illustrated park header, falling petals, bottom tab bar on phones.
- Home is built by the plugin (`templates/home.php`) with a next-meetup card and countdown. Editing the Home page block in WordPress has no effect while the plugin is on.
- One title and layout on every page; calendar shows as an agenda list on phones; community links on Resources are cards.
- About page member count updated to 9,100.
- Page content from before the change: `backups/2026-12-27-pre-3.0/`.
- `GGPOGO_PREVIEW_ONLY` in `ggpogo-site.php`: set true to show a new version to signed-in admins only.

### 3.2.1: Event Tools preview (2026-12-28)
- Signed-in admins can open the next Event Tools build at `/event-tools/?look=new`. Everyone else keeps the published app. The preview copy (`preview/event-tools.php`) is generated from the `ggpogo-event-tools` repo and is not kept here.
- `assets/site.js` exposes the public calendar as `window.ggpogoEvents()`, shared by Home and Event Tools.

### 3.3.0: Event Tools version switch (2026-12-28)
- Settings > Event Tools version picks which build everyone gets. New is `preview/event-tools.php` in the plugin (v2.42.1), old is the page 149 block (v2.40.0). Switched to new on 2026-12-28 for a live trial at the Dec 30 Raid Hour.
- While it is set to new, editing the page 149 block has no visible effect.
- Signed-in admins can compare with `?look=new` and `?look=old`.
