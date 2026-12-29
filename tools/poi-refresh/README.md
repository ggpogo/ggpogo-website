# Park POI refresh

Keeps `data/park-pois.json` current for the Garden Grove Park map on ggpogo.com.
Runs every Monday afternoon from `.github/workflows/poi-refresh.yml`, and any time
from Actions → Park POI refresh → Run workflow.

| Data | Source | Needs |
|---|---|---|
| Gyms, PokéStops, routes | Campfire's public map query | Nothing |
| Power Spots and active/inactive status | Wayfarer map view | `WAYFARER_SESSION` and `WAYFARER_XSRF` secrets |

The request shapes follow [topi314/campfire-map](https://github.com/topi314/campfire-map)
(Apache 2.0), the tool behind map.cmpf-tools.de. Both APIs are unofficial and can change
without notice. Use is at your own risk.

## What a run does

1. Asks Campfire for everything in the park's box (`config.json`).
2. Makes one Wayfarer request for the Power Spots in the same box.
3. Marks POIs whose name starts with "Garden Grove Campsite" as campsites.
4. Writes `data/park-pois.json` (one POI per line, so the commit diff shows what changed) and commits it.

If one source fails, the other still updates and the failed part keeps last week's data.
If Campfire suddenly returns far fewer gyms and stops than last time, the old list is kept
in case it's a glitch. Any of these makes the run fail, and GitHub emails you.
The run summary says what happened.

## Refreshing the Wayfarer cookies

When the run summary says "Wayfarer rejected the cookies":

1. Sign in at https://wayfarer.scopely.com in Chrome.
2. F12 → Application → Cookies → `https://wayfarer.scopely.com`.
3. Copy the value of `SESSION` and the value of `XSRF-TOKEN`.
4. Repo → Settings → Secrets and variables → Actions → update `WAYFARER_SESSION` and `WAYFARER_XSRF`.
5. Actions → Park POI refresh → Run workflow, to confirm.

Never paste the cookies anywhere else, including chats and issues. They sign in as your Wayfarer account.

## Local testing (optional)

```
cd tools/poi-refresh
npm ci
npm test                                                  # offline
WAYFARER_SESSION=... WAYFARER_XSRF=... npm run preview    # live, writes nothing
```

## Next event (Event day tab)

`.github/workflows/event-refresh.yml` runs every morning and writes `data/next-event.json`:
the next raid or Max Battle event within three weeks (Raid Days, Raid Hours, Max Battle Days,
Max Mondays), taken from [ScrapedDuck](https://github.com/bigfoott/ScrapedDuck), which mirrors
Leek Duck's events as JSON.

ScrapedDuck has each event's times but not boss-by-time windows. For a special day with
windows (like a Raid Day that switches bosses in the afternoon), add an entry to
`data/event-schedules.json`, keyed by the last part of the event's Leek Duck URL. Saving that
file on `main` reruns the job. The map turns each window into steps: eggs about an hour before
hatching, raids lasting 45 minutes, so "last raids end" is 45 minutes after the window closes.

Local test: `node src/events.js --dry-run` from `tools/poi-refresh`.

## Rebuilding the map block

The map's source is `tools/park-map/template.html`. After editing it, run
`python tools/park-map/build.py` to regenerate `deliverables/park-map-block.html`
(WordPress-safe, CSS scoped under `#ggm`, current data embedded as the fallback).

## Power Spot history (rotation study)

Every successful Wayfarer check appends one row per Power Spot to `data/power-spot-history.csv`
(time in UTC and Garden Grove local time, POI id, name, campsite yes/no, active/inactive), and the
run summary lists any Power Spot that changed status since the previous check. The file opens
directly in Excel or Google Sheets.

From Tue Dec 29, 2026 through Mon Jan 4, 2027 the refresh runs every day at 4:07 AM PST, before Power Spots open for battle at 6 AM, to see
how often Power Spots rotate. After that the workflow's first step skips every scheduled run
except Monday's, which is the old weekly schedule, until the schedule is rebuilt from what the
history shows. The file was seeded with the four checks from Dec 19, 22 and 29.

## What starts the refresh

GitHub's own schedules started this job 5 to 6 hours late, so the real trigger is a Cloudflare
Worker, `ggpogo-poi-refresh-trigger` (Cloudflare dashboard → Workers & Pages). Its cron runs at
12:07 UTC (4:07 AM PST, 5:07 AM PDT) and starts the workflow through GitHub's API using the
Worker secret `GITHUB_TOKEN`: a fine-grained token limited to ggpogo/ggpogo-website with
Actions: Read and write. It follows the same rule as the workflow: daily during the study,
Mondays only after. The workflow keeps a 7:07 AM PST GitHub schedule as a backup that skips
itself when the 4 AM refresh already ran. When the token expires, the Worker's logs show
"GitHub answered 401"; make a new token and replace the secret.
