# RehabOne AI implementation plan and route checklist

1. Establish brand tokens, responsive shell, browser history, simulated identity and role gates, and a browser-local synthetic dataset.
2. Build dashboards, patient registration and identity workspace, scheduling and queue, and assessment tools.
3. Connect approved plans, programmes, therapy sessions, signed documentation, billing entries, discharge, and follow-ups.
4. Add exercise library, home assignment and completion, recovery analytics, motion simulation, and tele-rehabilitation.
5. Add finance, equipment, insurance, inventory and staff workspaces.
6. Add reports, administration, security, settings, and patient portal.
7. Verify routes, role and patient isolation, conflicts, billing idempotency, journeys, responsive design, and keyboard behaviour.

## Architecture

`routes.ts` is the page inventory and drives shell navigation and child views. The shell owns navigation, search and profile tools. Shared infrastructure includes page headers, panels, buttons, badges, dialogs, forms, status transitions, tables, charts and CSV export. Dedicated workspaces build on those primitives. The dashboard and reports are projections, not separate stores.

`demo.ts` defines typed entities and seed data. Patients (`P-*`), appointments (`A-*`), assessments, treatment plans, programmes, sessions, home assignments, invoices and follow-ups share stable patient foreign keys. Appointments link a branch, room and therapist; sessions can reference the appointment and plan. Invoices are itemised; session charges are keyed by session ID. Browser-local storage is a demonstration adapter, not a production clinical data store.

## Scope tracker

The inventory in `src/routes.ts` lists declared pages, including parameterised paths. A registered route is not necessarily feature-complete: specialised journeys and generic record views must be distinguished in final reporting. Verify production build and TypeScript separately from behavioural or visual testing. Real clinical data, clinical recommendations, payment processing, messaging delivery, video connections, and production access enforcement are out of scope for this browser demo.

## UX and QA audit

- **Route coverage matrix:** `/audit`, available to demo administrators from Help and Settings. Contains one row per declared route, including implementation, interaction, and testing status, with filtered CSV export.
- **Route smoke:** 208 route patterns rendered without an unexpected missing page or blank screen in the administrator demo. Representative IDs, and deliberate missing-record IDs where records were not seeded, were used. This tests route rendering, not every workflow. The sweep exposed a follow-up route crash, which was fixed and retested.
- **Browser journey:** Registered a new fictional patient, booked and checked them in, saved an assessment and body-map selection, approved a linked plan, created a programme and completed and signed a session, assigned and completed a home exercise in the patient preview, inspected recovery data, recorded a simulated payment, and discharged the patient with a follow-up. The test checked patient IDs and state changes and restored the original demo data.
- **Responsive overflow:** dashboard, directory, Patient 360°, appointment calendar, body map, routine builder, invoice, portal home, login, and coverage matrix checked at 1440, 1280, 1024, 768, and 390 CSS pixels. No document, header, or main-workspace horizontal overflow was detected in those 50 checks. Wide tables intentionally scroll within their containers.
- **Navigation:** mobile sidebar, submenu navigation, browser Back, and opening the appointment drawer were exercised. Full keyboard traversal, visual review of every route at every width, and a formal accessibility conformance review are not complete.
- **Remaining gaps:** complete claims and procurement lifecycles, session stock consumption, per-action permission editing, specialised finance/dedicated reports, assessment amendment and reassessment depth, and real integrations remain incomplete. Route aliases and simple record editors must not be counted as completed workflows.
