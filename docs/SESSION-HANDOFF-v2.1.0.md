# GGPoGo Website Redesign — Session Handoff (v2.1.0 shipped, pages remaining)

**Purpose:** hand off the ggpogo.com 3a papercraft redesign to a fresh chat that will rebuild the remaining pages. The homepage is done and the design system is established; About / Events / Resources / Contact still need rebuilding in the new language.

**Read this first, then the repo's `README.md` and `docs/CHANGELOG.md` for specifics.**

---

## 1. What this project is

Eric runs **GGPoGo**, the Garden Grove Pokémon GO community (8,200+ club members, founded 2024, co-ambassador Daniel). The website `ggpogo.com` was redesigned from a flat, generic look into a warm **handmade papercraft aesthetic** called **"3a"** — scrapbook/bulletin-board feel, tactile, character-forward.

The redesign is shipping in versioned phases. **v2.0.0** was the foundational break; **v2.1.0** (just completed) added live data + polish. This handoff covers everything through v2.1.0 and sets up the page rebuilds (v2.2.0+).

## 2. What "3a" is — the design language

A page-as-single-paper-card floating on parchment, with a vocabulary of reusable papercraft primitives. The full system lives in `deliverables/ggpogo-site-styles.css`. Primitives (all `gg-` prefixed):

- `.gg-pball` — pure-CSS Poké Ball, sized by inline width/height/color
- `.gg-tape` — washi tape strip (multiply blend, rotated)
- `.gg-mark` — highlighter swipe behind text (organic asymmetric blob)
- `.gg-sticker` — pill badge with white border, peeks off card edges
- `.gg-polaroid` — photo frame + Caveat caption; `<img>` goes in `.ph`
- `.gg-papercard` — standard surface, rotated ±0.8–1.5° for "arranged by hand"
- `.gg-btn` (`.pri`/`.blue`/`.ghost`) — chunky raised-edge button, press-squish + hover bounce
- `.gg-eyebrow` — small-caps Fredoka section label (orange)
- `.gg-cav` — Caveat handwritten accents
- `.gg-footer` — footer content styles

**Section rhythm** (homepage): hero → cadence grid → photo wall → stats band → meet-your-ambassador → Option-B CTA (paper note, not navy slab) → footer.

## 3. Brand tokens

| Token | Hex | Notes |
|---|---|---|
| paper | `#FFFCF2` | card surfaces |
| parchment | `#d9d2c0` | outer page bg |
| paper-edge | `#E8DEC0` | hairline borders |
| blue | `#1FA5DC` | primary interactive |
| blue-deep | `#0E5C9E` | |
| green | `#7DC25C` | |
| orange | `#F08838` | primary CTA / accents |
| gold | `#F5C842` | **accents only** — never large fills or stats |
| navy | `#0D2D52` | ink, headings |
| ink-soft | `#3D5B82` | body |
| ink-mute | `#7A8FA8` | muted |

Fonts: **Fredoka** (headings), **Nunito** (body), **Caveat** (handwritten accents). All loaded natively by Blocksy; the CSS also has an `@import` fallback.

## 4. The stack (and a key theme fact)

- WordPress on **SiteGround**, **Cloudflare** CDN.
- Theme is **Blocksy** (switched from Astra during this redesign). Blocksy's **boxed site layout** provides the paper-card-on-parchment container natively — this is why Blocksy was chosen; Astra required heavy overrides for the same effect. Boxed layout is set to 1140px; site background = parchment; content background = paper.
- CSS goes in **Appearance → Customize → Additional CSS** as a full-file replacement.
- Home page and footer are **Custom HTML blocks**. Other pages are still Gutenberg-native (to be rebuilt).
- Blocksy settings split: **Appearance → Customize** for layout/colors/fonts/header/footer; the **"Blocksy" admin sidebar item** for Extensions/Custom Code. Panel labels vary by Blocksy version — match to what's on screen.

## 5. WordPress page IDs

Home=8, About=19, Events=21, Resources=23, Contact=25, Event Tools=149, Privacy Policy=241. (Note: some older notes list Contact=25 and a "Connecting Garden Grove PoGo Trainers" page as the homepage — the live homepage is ID 8.)

## 6. What's DONE (v2.0.0 + v2.1.0)

**v2.0.0 — foundation:**
- Blocksy installed/configured (boxed layout, backgrounds, fonts, header, footer scaffolding).
- Full 3a stylesheet with all primitives.
- Homepage Custom HTML block: hero, cadence grid, photo wall (4 real photos), stats band, ambassador section, CTA.

**v2.1.0 — live data + polish (this session):**
- **Google Calendar integration** on the homepage: Next Event card pulls the soonest upcoming event live; each cadence card shows the next occurrence of its type. Timezone-correct (America/Los_Angeles for timed events; UTC for all-day to avoid off-by-one). Shows real calendar time (Raid Hour at its real 5:45 calendar time — the earlier "public 6PM" idea was explicitly overridden). Calendar ID and API key are in the block; the API key must be restricted in Google Cloud Console (Calendar API only + HTTP-referrer to ggpogo.com).
- **Live stats band**: reads Firebase `stats:public` for events-hosted-this-year and avg-Raid-Hour-check-ins, with static fallbacks. Member count and "since" are static (8,200+, 2024).
- **Ambassador photo** wired (real `ericbg.png`, object-fit cover).
- **Button hover bounce** + **footer content block** (with Privacy Policy link).
- Member count settled at **8,200+** (real club membership; the `/stats` endpoint's `unique_participants: 7605` is a *different* metric — "ever attended" — and was deliberately NOT used for the community-size stat).

**Backend (delivered, applied by Eric separately):**
- Worker derivation code (`docs/stats-worker-derivation.md`) computing the two live stats from Topi data, validated against the real 485-event dataset. Writes `stats:public` on the existing daily cron. Requires a Firebase rule making `stats:public` publicly readable.

## 7. Data sources (important for future pages)

- **Google Calendar** (ID `0b71cbdb2aa62006ef5ae863c91dfe647ae938a078ab0971a77c9b0d8910cbdc@group.calendar.google.com`, API key on file, America/Los_Angeles): the CURATED event source — only certain event types, titled with their type ("Raid Hour", "Community Day", etc.). Right source for "what's next" displays.
- **Topi / Campfire Tools API** via the Cloudflare Worker `ggpogo-campfire-proxy` (`https://ggpogo-campfire-proxy.nianiiki14.workers.dev/`, CLUB_ID `37783c12-f35f-488c-8fd1-36ea2b2e4a4d`): the COMPLETE event source. `/clubs/{id}/events` returns all 485 events with RSVPs and check-ins. `/clubs/{id}/stats` returns pre-computed totals (events, unique_participants, check-in rate, per-type averages, monthly growth, loyalty tiers). Check-in data lives in each member's `rsvp_status` as the value `CHECKED_IN` (vs `ACCEPTED`/`DECLINED`). Event `time` is ISO 8601. A second Worker, `ggpogo-calendar-sync`, handles calendar automation — don't confuse the two.
- **Note on Claude fetching these:** the assistant's sandbox has a fixed domain allowlist and CANNOT reach these endpoints live. Eric pastes sample responses when the data shape is needed. This is an environment limit, not an auth issue.

## 8. What REMAINS (the next chat's job)

**Page rebuilds in the 3a language, each its own version:**
- **v2.2.0 — About page** (ID 19). Get its current content first. Likely reuses primitives + the ambassador/polaroid treatment. The homepage's ambassador micro-section was kept deliberately short so the full About page isn't redundant — About should cover group history, values, code of conduct, the two ambassadors in depth.
- **v2.3.0 — Events page** (ID 21). Natural fit for a fuller calendar view and possibly the Topi per-type stats.
- **v2.4.0 — Resources & Contact** (IDs 23, 25).
- **Later — motion pass** beyond the button bounce: scroll fade-ins, stat counter tick-up. Deferred so it never blocks page work.

**Open follow-ups (non-blocking):**
- **Deploy the Worker stats code** for live homepage stats (else fallbacks show — which are fine).
- **Live member count**: the `/stats` endpoint has membership-adjacent numbers but not the true club count; deferred as least-critical. Eric can revisit.
- **Restrict the Google Calendar API key** in Cloud Console (visible in page source).
- **Photo auto-sort pipeline** (phone → cloud folder → EXIF date sort → website): a separate future workstream, unscheduled.
- **Compress `bg-wave.png`** (legacy item, ~1.9MB, unused in 3a but still in the library).
- **Daniel's Firebase host role** (Event Tools item, needs his UID from a first sign-in) — belongs to the Event Tools workstream, noted for completeness.

## 9. Workflow rules (carry forward)

- **Scope before code**: confirm design decisions before implementing. Eric prefers to understand each step.
- **Complete file replacements only** — never patches/fragments. One source of truth per file.
- **In-file changelog header lists ONLY the latest version**; full history in `docs/CHANGELOG.md`.
- **Real content only** — no invented event names, member counts, captions, or bios. Unknown → explicit `[BRACKETED]` placeholder. (This burned the project once via Design Labs placeholder copy; hold the line.)
- **WordPress Custom HTML sanitizer checklist** (verify before every block delivery): no raw `&&` (use nested `if`); no raw `@` in JS strings (encode `\u0040`); no raw `&` in query strings (use the `URL` API / `&amp;`); no `confirm()`. The homepage block already complies; any new block must too.
- **Cache purge is two mandatory steps**: SiteGround → Cloudflare → hard reload incognito.
- **Firebase rules** updated alongside any new database paths.
- **Diagnostic-first for bugs**: confirm real selectors/root cause (DevTools screenshots) before writing fixes.
- **Test JS logic before shipping** — this session caught two real timezone bugs in the calendar code (viewer-TZ and all-day off-by-one) via Node testing before they went live. Do the same for any dynamic code.

## 10. Versioning (two separate streams — do not conflate)

- **Website CSS** (`ggpogo-site-styles.css`): **semver**. Test: "would the previous markup break against this CSS?" No = major, additive = minor, fix = patch. Current: **v2.1.0**. Now git-tracked in the new `ggpogo-website` repo (canonical filenames, version in-file + git tags).
- **Event Tools HTML** (`event-tools.html`): **strict monotonic increment on every delivery**, no reuse, filename + `APP_VERSION` in lockstep. Current: v2.14.0. Separate repo (`ggpogo-event-tools`), separate lifecycle.

## 11. Repo

New repo `ggpogo-website` (private, same GitHub account as `ggpogo-event-tools`):
```
deliverables/  ggpogo-site-styles.css · homepage-block.html · footer-block.html
docs/          CHANGELOG.md · stats-worker-derivation.md
README.md · .gitignore · .gitattributes
```
Setup commands + commit message in `git-setup-guide.md`. Per-change flow: `git status → add → commit → tag (semver) → push → push tag`.

---

## Quick-start for the next chat

1. Read this handoff + `README.md` + `docs/CHANGELOG.md`.
2. Confirm the homepage (v2.1.0) is deployed and verified, and whether the Worker stats are live yet.
3. Start with the **About page (v2.2.0)**: ask Eric for the current About page content, then rebuild it in 3a using the established primitives — keeping it complementary to (not redundant with) the homepage's ambassador section.
4. Hold all the workflow rules in §9, especially real-content-only and the sanitizer checklist.
