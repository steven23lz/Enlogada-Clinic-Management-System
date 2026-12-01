# Proposals, not built (C5)

The five screens the audit ranked worst were restructured on this branch (README.md). For every other screen,
what I would change and why. Nothing here is built.

| Screen | Proposal | Why |
|---|---|---|
| Billing Queue | Drop the "2 waiting" pill from the panel header and the "N patients waiting to be billed" line in the empty bill panel; keep the sidebar count and the list. | The same number is said three times on one screen. |
| Online Payments | Put the urgent banner's count into the list's own header and sort, as the Desk now does with its counts. | One less block before the first proof. |
| Transaction History | Move the takings summary into the table's footer row ("Collected ₱… · Reversed ₱…"). | The figures describe the rows below them; a strip above reads as a separate report. |
| Cash Count | Show the expected cash beside the counted total live, in one line under the denominations. | The difference is the point of the screen and appears only after Save. |
| Visit History | Same merged "Visit" column as the Desk (type and category in one cell); sentence-case tabs ("Walk-in"). | Same table, same columns, same words as the Desk. |
| Department History | Collapse "Sent to patient" and the new "Collected by" into one "Delivery" column. | Two columns about the same question: did the report reach the patient. |
| Services Catalog | Split the category filter's counts from the buttons into the table caption, and add the result time as a column. | The result time ([1.202.0]) is only visible in the edit form. |
| Staff Accounts | Group the per-row actions (Roles, Reset two-step, Deactivate) into one "Manage" menu. | Three to four buttons per row wrap at 1280 px. |
| Clinic Schedule | Put the weekly pattern and the date overrides in two tabs; the booking minutes in a third. | One long page mixes three tasks done on different days. |
| Service Requests | Put "Decide by" first in each card and sort by it by default. | A claim's deadline decides what to look at first. |
| Cashier Monitoring | Reuse the till's collections line and the Cash Count's days list as they are. | Two layouts of the same figures for two roles. |
| Reports | Give each tab one Print and one Export Excel in the same place (the header). | They move between tabs today. |
| Patient Feedback | Show the four questions' results as one table with the period beside each, not four cards. | Comparing questions is the task; cards make it a scroll. |
| Activity Log | Add a "who" and "what" filter; collapse identical consecutive lines from the system. | The log is read to answer "who did this", and today it is a scroll. |
| Announcement | Show the public home page's banner preview beside the form. | The text is written for a place the writer cannot see. |
| Appointments | Same window labels and "be there by" column as the Desk's arrivals list. | One way to say a booking's time. |
| Super Admin | Move Regulatory Reports to Reports, and Payment Methods to its own sidebar item. | A report and the clinic's GCash account are not access control; nobody looks for them under Super Admin. (Not done: it moves a screen to another sidebar group, which the brief allows only where people cannot find it, and I had no evidence beyond the audit.) |
| Portal: Visits | Lead each booking card with "Be there by" in the card header, the window under it. | It is now in the body; the header is the date. |
| Portal: Results | Group results by visit, newest first, with the visit's date as the heading. | A patient asks "my results from Tuesday", not by test name. |
| Portal: Payments | Show the receipt number and "Print receipt" on the same line. | The receipt is what an HMO or employer asks for. |
| Portal: Profile | Put "This is me" and the family profiles in two clearly titled groups. | [1.187.0] made the owner's own profile special; the screen does not show it. |
| Booking dialog | Show the chosen window's "be there by" in the dialog's pinned total bar on a phone. | The tick is at the very end of step 2; the time should be visible while choosing. |
| Public site | No change: the Services page is the standard. Add the result time to the package comparison table. | Packages are the only place a patient sees tests without their result time. |
