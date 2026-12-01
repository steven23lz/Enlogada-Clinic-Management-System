# UI audit, round 2 (C2)

Every screen of every staff role and the patient portal was opened at 1280 and 360 px, in light and dark
(`frontend/scripts/screenshotScreens.mjs`: 76 views per theme, 152 in all, from main after Parts A and B),
with an inventory of each view's headings, buttons and labels. Judged against the enlogada-ui skill
(`.claude/skills/enlogada-ui/SKILL.md`): what is hard to find, repeated, crowded or inconsistently worded.

The public Services page is the standard: one heading and one sentence, one search, sections with their
count, one table per section, nothing said twice.

## Ranked, worst first

### 1. Desk (Receptionist, and Admin and SuperAdmin through the Front Desk group)
- **Crowded.** Four stacked blocks before the queue starts: the heading, "Who's here?", a strip of four
  counts, and the pending-HMO alert. On a 360 px phone the first queue row is below the second screen.
- **Repeated.** The count strip ("3 in the queue · 2 not yet paid · 1 in a department · 3 walk-ins") is the
  sidebar's Desk count and Today's "In the queue" again; the queue's own status filter says the same.
- **Crowded table.** Seven columns at 1280 px; the ticket column holds the ticket, a priority badge and a
  wait badge; "Visit Type" wraps "Walk in" onto two lines; the actions column wraps three buttons.
- **Wording.** Column heads in Title Case ("Queue Ticket", "Patient Name", "Assigned Tests") where every other
  table uses sentence case; "Patient Category" here, "Type" elsewhere for the same field.

### 2. Super Admin
- **Repeated.** An eyebrow "SUPERADMIN ONLY" over the heading "Super Admin" (the rule: a heading carries no
  eyebrow that renames its group), and the description repeats the five tab names.
- **Crowded.** A three-line "Live — these permissions are enforced" banner sits above the grid on every visit.
- **Hard to find.** Five tabs; Regulatory Reports (a report) and Payment Methods (money) sit with access
  control, where nobody looking for a report or the clinic's GCash account would look.

### 3. Patient Records
- **Crowded rows.** Three buttons per row (Correct, Portal access, Archive) stack into two rows and double
  each row's height; "Details" packs sex, birthdate, contact and type into three lines of 12 px grey.
- **Wording.** "Nothing final yet" says neither what is missing nor what to do; the Results column is a
  sentence where a status would do.
- **Layout.** Refresh sits under the description, above the new Records / Logbook tabs, so it reads as if
  it belonged to the tabs.

### 4. Today (Admin and SuperAdmin)
- **Inconsistent names.** "Revenue today" here is the till's "Collected Today" and the Departments report's
  "Collected": one figure, three names.
- **Crowded.** Four metric cards in a single column beside two panels; "Reversals today 0 · ₱0.00 handed back"
  takes a whole card on most days to say nothing happened.
- **Repeated.** "Not measured" three times in the department table on a morning with no releases.

### 5. Department worklists (Laboratory, Ultrasound, X-Ray)
- **Two names for one thing.** The cards say "Awaiting exam" / "Awaiting release"; the filter below says
  "Processing" / "Waiting for Release"; the rows say "Processing" again.
- **Repeated.** The two cards are the filter's counts said a second time, a screen above it.
- The wait badge now wraps to two lines ("1h 23m waiting, past its 1 hour result time").

### 6. Billing Queue
- **Said three times.** "2 waiting" in the panel header, the sidebar's 2, and "2 patients waiting to be billed"
  in the empty bill panel.
- The collections strip uses Title Case ("Collected Today") beside sentence case everywhere else.

### 7. Patient portal, Home (phone)
- The next-visit tile says the window ("8:00 AM to 10:00 AM") but not the time to be there, which [1.202.0]
  made the thing that must not be missed; it is only in the "Needs your attention" row.
- The "Needs your attention" rows carry whole paragraphs; the sentence about place in line repeats on the
  booking card one tap away.

### 8. Services Catalog, Staff Accounts, Clinic Schedule, Cashier Monitoring, Service Requests, Reports
- Each opens with a header, a toolbar and a dense table that works; Title Case buttons ("Add New Service",
  "Add Staff Account") are paper labels and stay. Detailed in PROPOSALS.md, not rebuilt.

### 9. Online Payments, Transaction History, Cash Count, Visit History, History (departments), Activity Log,
Patient Feedback, Announcement, Appointments, the portal's Visits, Results, Payments and Profile, the booking
dialog
- Consistent with the primitives; small wording items only (C4).

## Across screens
- **Sentence case** is the rule and most labels follow it; table heads on the Desk, Today and the worklists
  do not. Paper labels in Title Case stay (paperLabels.test.js).
- **Two pairs of labels name one thing**: "Log out" (staff top bar) and "Sign out" (the portal); "View Report"
  (History) and "View report" (the portal).
- **Dark mode** holds everywhere checked: no near-white slabs, inks readable (checkContrast: 0 violations).
- **Phone**: no sideways scrolling anywhere (check:widths 0 findings); the crowding above is about length,
  not overflow.
