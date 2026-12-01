# Round 2 UI (branch `round2-ui`, not merged)

**Open it:** `git checkout round2-ui`, then run the app as usual (`npm run dev` in backend and frontend). No
migration: the branch changes screens, words and colours only. **Merge it if approved:**
`git checkout main && git merge --no-ff round2-ui`.

**Colour:** three directions, each a token set in `frontend/src/index.css`. The default is **sage** (today's
green, refined). The one line that switches it is in `frontend/index.html`:

```html
<html lang="en" data-palette="sage">   <!-- or "teal", or "azure" -->
```

| Direction | What it is | Chart pair (checked by `checkChartPair.js`) |
|---|---|---|
| **sage** (default) | The logo's green leads; the canvas takes a green-grey; the primary stays #477233 | #53843b / #0a71a9, ΔE 46.7 normal, 44.6 protan, 44.5 deutan |
| teal | A clinical teal leads (#0f7066), the logo's azure beside it; further from "success" green | #138577 / #0a71a9, ΔE 26.2, 24.1, 18.8 |
| azure | The logo's azure leads (#096293) and its green becomes the second colour | #0a71a9 / #53843b, ΔE 46.7, 44.6, 44.5 |

All three pass `checkContrast.js` (464 ink/surface pairs, both themes, every palette: 0 violations) and
`checkFillRoles.js`. Why sage: it keeps the brand the patients already know, changes least, and its chart pair is
the one already validated; teal is the calmer alternative if the clinic wants green to stop meaning "go".

## The three directions side by side

| | sage | teal | azure |
|---|---|---|---|
| Today | ![](palettes/sage-light-admin-today-1280.png) | ![](palettes/teal-light-admin-today-1280.png) | ![](palettes/azure-light-admin-today-1280.png) |
| Desk | ![](palettes/sage-light-receptionist-reception-queue-1280.png) | ![](palettes/teal-light-receptionist-reception-queue-1280.png) | ![](palettes/azure-light-receptionist-reception-queue-1280.png) |
| Portal Home | ![](palettes/sage-light-portal-home-360.png) | ![](palettes/teal-light-portal-home-360.png) | ![](palettes/azure-light-portal-home-360.png) |
| Booking dialog | ![](palettes/sage-light-portal-booking-360.png) | ![](palettes/teal-light-portal-booking-360.png) | ![](palettes/azure-light-portal-booking-360.png) |

## What changed on the five screens the audit ranked worst

Before and after, 1280 and 360 px, light and dark: `before/` and `after/`, named `<theme>-<role>-<screen>-<width>.png`.

1. **Desk** (`receptionist-reception-queue`): the four counts and the pending-HMO alert moved inside the queue's
   own panel (one line each), so the queue starts right under "Who's here?"; "Visit type" and "Patient category"
   are one "Visit" column ("Walk-in" no longer wraps); the order note is one sentence; heads in sentence case.
2. **Super Admin** (`admin-superadmin`): no "SuperAdmin only" eyebrow over "Super Admin"; one-sentence description;
   the "Live" banner is one line.
3. **Patient Records** (`admin-patient-records`): "No released report yet" instead of "Nothing final yet"; a row's
   actions on one line where they fit.
4. **Today** (`admin-today`): "Collected today", the till's and the reports' name for the same money; before
   anything is released the target column says "Each test's result time" (a fix that also went to main).
5. **Worklists** (`lab-lab-ops`): the filter says "Awaiting exam" / "Awaiting release", as the cards above it do.
6. Also: the portal's Home next-visit tile leads with "Be there by 9:40 AM".

The sidebar was not regrouped: the audit found crowding and repetition, not screens people could not find.
Everything else the audit found is in `PROPOSALS.md`, not built. The audit is `AUDIT.md`.

## Labels renamed (old → new)

| Old | New | Where | Paper label? |
|---|---|---|---|
| Log out | Sign out | staff top bar (the portal already said Sign out) | yes: E.3 changes with it |
| View Report | View report | department History (the portal already said View report) | yes: E.4/E.7 |
| Revenue today | Collected today | Admin's Today | no |
| Collected Today | Collected today | the till's collections line | no |
| Processing / Waiting for Release (filter) | Awaiting exam / Awaiting release | worklists (statuses stored unchanged) | no |
| Queue Ticket, Patient Name, Visit Type, Patient Category, Assigned Tests | Queue ticket, Patient, Visit, Tests | the Desk's queue | no |
| Patient Name, Patient Category, Booked Tests, Booked For, Visit Type, Queue Ticket, Email Address, First Name, Last Name, Contact Number, Reference Code, Payment Method, Paid At, Amount Paid, Amount Due, Change Due, Test Name, Service Name, Provider Name, Linked Tests, Diagnostic Examination, Awaiting Decision, At Counter, New Password, Confirm Password | the same words in sentence case | tables and forms across 24 files | no |
| Live — these permissions are enforced. (paragraph) | Live: … (one sentence) | Super Admin | no |
| Nothing final yet | No released report yet | Patient Records | no |

Kept as they were: every data-testid; every paper label except the two above (`paperLabels.test.js` changed
with them); "Awaiting Exam" / "Awaiting Release" on the worklist cards (shown in capitals, and text-scale.spec.js
reads them).
