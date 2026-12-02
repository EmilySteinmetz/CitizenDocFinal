# CivicDesk

## Project information

- Project: CivicDesk E-Province Government Services Portal
- Course: ISM 3113 - Systems Analysis and Design
- Team: Group 7
- Assigned case: Chapter 7 - Design of UML Diagrams for E-Province
- Source: *UML Diagramming: A Case Study Approach* by Suriya Sundaramoorthy

This is an original, independent, browser-only demonstration for the university project. It is not an official government portal.

## Purpose

CivicDesk demonstrates citizen registration, role-specific sign-in, certificate applications, metadata-only supporting documents, application tracking, employee verification, administrator decisions, certificate issuance, notifications, simulated email, security controls, and a limited authorized-requester verification interface.

## Features

- Fictional citizen registration and pending-account approval
- Demonstration 2FA, role navigation, profile editing, and sign-out
- Birth, death, income, caste, old-age pension, widow pension, marriage, and residency services
- Service-specific required application fields for each service type
- Controlled application lifecycle and status timeline
- Matching and mismatched fictional government-record verification
- Employee reassignment and conflict-of-interest reporting
- Administrator user/application/security management
- Read-only digital certificate preview, print, and demonstration text download
- Notification center and simulated email outbox
- Fictional incident trigger, lockdown, incident resolution, and control review
- Local rule-based help assistant
- Authorized requester limited verification
- Common Service Center assisted application simulation
- Dynamic mismatched-field verification and flagged-resolution workflow
- Administrator cancellation/revocation request review
- Administrator account creation, updates, search, role/status filtering

## Roles

| Role | Demo account number | Demo password |
|---|---|---|
| Active citizen (Avery Morgan) | CD-104582 | DemoCitizen1! |
| Active citizen (Jordan Lee) | CD-104583 | DemoCitizen2! |
| Pending citizen | CD-104584 | DemoCitizen3! |
| Deactivated citizen | CD-104585 | DemoCitizen4! |
| Employee (Morgan Patel) | EMP-2001 | DemoEmployee1! |
| Employee (Samira Grant) | EMP-2002 | DemoEmployee2! |
| Administrator | ADM-1001 | DemoAdmin1! |

The displayed two-factor demonstration code is `246810`. It is not sent by SMS or an authentication service.

Newly registered citizens receive their unique account number and the clearly labeled fictional credential `DemoRegistered1!`. Administrator-created accounts receive role-specific fictional credentials:

- Citizen: `DemoRegistered1!`
- Government employee: `DemoEmployeeNew1!`
- Administrator: `DemoAdminNew1!`

These values are demonstration credentials stored locally; entered registration passwords are not persisted. No real passwords are collected or stored.

## Opening locally

No build step or server-side backend is required.

```bash
cd CitizenDocFinal
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173/`.

The application can also be deployed as static files through GitHub Pages.

## Browser storage

The application uses `localStorage` key `civicdesk.eprovince.v1` for fictional users, applications, government records, certificates, notifications, simulated email records, security events, audit logs, and configuration. Temporary sign-in state uses `sessionStorage` key `civicdesk.session.v1`.

Saved records remain after refreshing. Entered registration passwords are not persisted. Document uploads are simulated by selecting predefined metadata; file contents are not uploaded or stored.

## Resetting demonstration data

Use **Reset demonstration data** on the public home page or in the administrator Security page. The action requires confirmation and restores the original fictional seed records.

## GitHub Pages deployment

1. Create a public GitHub repository.
2. Upload the source files while keeping `index.html` at the repository root.
3. In repository Settings, open Pages.
4. Select Deploy from a branch.
5. Choose the repository branch and `/ (root)`.
6. Save and wait for GitHub Pages to publish.
7. Use relative paths and avoid changing file names unless script and stylesheet references are updated.

Repository URL placeholder: `[PASTE FINAL REPOSITORY URL HERE]`

GitHub Pages URL placeholder: `[PASTE FINAL GITHUB PAGES URL HERE]`

Do not claim the application is published until the live URL is actually available.

## Simulated integrations and security

Authentication, 2FA, government-record verification, device restrictions, email dispatch, inactivity logout, monitoring, lockdown, incident investigation, and authorized requester checks are JavaScript/browser demonstrations only. They do not provide production authentication, encryption, authorization, secure transport, or government database connectivity.

Administrator sign-in now requires the approved monitored-device checkbox. This does not happen automatically. Lockdown is authorized for administrator recovery from an approved, two-factor-authenticated device; citizen and employee operations are restricted during lockdown.

No real SSN/Aadhaar number, government seal, signature, password, email address, or sensitive document is required or collected.

## Assumptions and conflicts

- A-01: Real government record access is unavailable; fictional records are used.
- A-02: Citizen email access is assumed; in-app notifications and a simulated email outbox provide demonstration delivery.
- A-03: Exact certificate fields remain unconfirmed; reasonable fictional fields are used.
- A-04: Monitored government-device restrictions are simulated.
- Q-01: The inactivity timeout defaults to five minutes, with a safe 10-second test control.
- Q-02: No fixed review duration is promised; all review steps are manually controlled.
- Q-03: Mismatches are flagged and require further review before issuance.
- Q-04: Issued certificates are delivered through a read-only browser document library.
- Q-05: Rejected applicants may submit a corrected application while history is retained.
- The appendix conflict about optional 2FA is resolved for this demonstration in favor of formal SR-01: simulated 2FA is implemented and labeled as requiring stakeholder clarification.
- SSN/Aadhaar terminology is represented only by fictional `DEMO-` identification references.
- Certificate cancellation eligibility is a demonstration assumption: unissued applications may be cancelled by the citizen; issued certificates use an authorized cancellation/revocation request.

## Requirements coverage summary

The feature inventory above describes available demonstration behavior; it is not evidence that every numbered stakeholder requirement or UML artifact has passed formal acceptance. A row-by-row traceability audit for FR-01–FR-07, NFR-01–NFR-05, DR-01–DR-04, SR-01–SR-04, IR-01–IR-03, BR-01–BR-06, all eight UML diagrams, the textbook case, and the grading rubric has not been completed in this final verification pass.

- Functional workflow families are implemented or simulated as listed above; individual requirement IDs still need confirmation against the team's original specification and rubric.
- Data persistence is simulated with distinct localStorage collections; it is not a production database.
- Security and integration requirements are client-side demonstrations, not production controls or external integrations.
- The eight UML diagrams have not each been independently compared with implementation behavior here.
- Certificate fields are now specific to each service, but their exact content remains a project assumption pending confirmation against the textbook case and stakeholder specification.

Do not treat this summary as a declaration of full requirement or grading-rubric compliance.

## Browser verification performed

The following checks were executed in an actual Chromium browser:

- Fresh-load startup and route/module initialization
- Three incorrect existing-account passwords generated one unresolved `Repeated failed login` security event
- Invalid and valid citizen 2FA
- Citizen and employee 2FA login
- Pre-2FA protected-route redirection
- Invalid 2FA feedback
- Pending and deactivated account restrictions
- Valid/incomplete certificate application submission
- Submitted application cancellation and terminal-status cancellation behavior
- Application detail and submitted-status timeline
- Newly registered citizen login after administrator approval
- Administrator account approval and notification generation
- Approved/unapproved administrator device scenarios
- Employee dynamic mismatch and flagged-resolution reverification
- Administrator approval of a verified application
- Assigned service-provider certificate issuance
- Issued-certificate cancellation request
- Administrator cancellation/revocation approval
- Requester verification showing `Revoked`
- Simulated lockdown activation, citizen login restriction, approved administrator recovery, and lockdown deactivation
- Common Service Center assisted submission
- Newly created application `APP-2026-1012`: Submitted → In Review → Verified → Approved → Issued; issuance followed administrator approval and the timeline identified the assigned provider
- Flagged `APP-2026-1002`: corrected the mismatched address, documented findings, and reverified to Matched / Verified
- Rejected `APP-2026-1004` with a reason; the simulated email outbox showed that reason and the fictional administrator contact
- Deactivated and reactivated account `CD-104583`; the account table displayed both status changes and ended Active
- Quick inactivity control signed the administrator out after the 10-second test interval
- All eight service forms were tested in an isolated browser origin (`127.0.0.1:4174`): missing reason/service-specific fields/document selection/accuracy confirmation were rejected, and valid fictional inputs submitted for Birth, Death, Income, Caste, Old-age Pension, Widow Pension, Marriage, and Proof of Residency. Successful test application IDs were APP-2026-1011 through APP-2026-1018. These test records were isolated from the normal `127.0.0.1:4173` origin.
- Date-input checks rejected an impossible date (`2026-02-31`; Chromium left the required date blank and invalid) and accepted the valid leap date `2000-02-29`.
- The isolated test-origin localStorage and sessionStorage were cleared after testing; the normal `127.0.0.1:4173` origin was not reset.
- The download handler produced a `text/plain` Blob, requested `DEMO-CERT-1001.txt`, and its content was inspected in-browser; the integrated browser did not deliver a Playwright download event, so the actual saved file could not be opened or verified.
- The print button was activated, but the browser tool did not expose the native print-preview dialog or printed output. Print-preview content and physical/PDF output remain unverified.
- Public, citizen, employee, administrator, and requester routes were opened at 1440px and 390px. On the checked routes, measured document width matched the viewport at both sizes.
- Visible form controls on the checked public and role-specific pages had associated labels or accessible names; the browser audit found zero unlabeled visible inputs, selects, or textareas.
- Keyboard Tab traversal from a fresh public-home load reached the skip link, brand, and primary navigation in order. This was a smoke test, not a complete keyboard-only audit.
- JavaScript page errors and console errors were not observed while loading the checked public, citizen, employee, administrator, requester, and service-form workflows. Chromium emitted a warning only when the test script attempted to assign an impossible date; the browser rejected that date as expected.
- GitHub Pages path inspection found relative `css/styles.css` and `js/*.js` references in `index.html`, with hash-based application navigation and no remote stylesheet/script imports or root-relative source asset paths.

These browser checks do not constitute production-security or accessibility certification.

## Source validation

- `node --check` passed for all 10 JavaScript modules.
- The local static server returned HTTP 200 for `index.html`, `css/styles.css`, and `js/applications.js`.
- Source asset paths use relative references suitable for a repository-root GitHub Pages deployment; no external runtime asset dependency was found in the HTML, CSS, or JavaScript files.

## Remaining verification and submission work

- Inspect the saved downloaded file and actual print preview/output in a browser environment that exposes its download and print dialogs.
- Complete keyboard-only and screen-reader accessibility testing; the observed Tab sequence and label association checks are not a full accessibility audit.
- Compare all service field definitions and validations against the textbook case; browser input checks establish form behavior, not stakeholder correctness.
- Complete a formal per-ID stakeholder requirements audit for FR-01–FR-07, NFR-01–NFR-05, DR-01–DR-04, SR-01–SR-04, IR-01–IR-03, and BR-01–BR-06; independently cross-check all eight UML diagrams, prototype continuity, and the final grading rubric.
- Complete the textbook case comparison and record the prototype continuity decision.
- Verify the five-minute default inactivity timeout separately; only the 10-second test control was exercised in this pass.
- Add the actual repository and GitHub Pages URLs after publication.
- Complete the team's formal traceability map, prototype decision record, GenAI prompt/review log, documented test evidence, and accessible MS Teams walkthrough.

## Known limitations

- localStorage/sessionStorage do not provide production database or security.
- JavaScript permission checks can be bypassed by modifying browser code or local storage.
- Entered passwords are not persisted, and demo credentials are intentionally public in this student prototype.
- No real email, SMS, government API, file upload, electronic signature, seal, or production encryption is used.
- Certificate-specific field labels and validation are reasonable fictional demonstrations, not confirmed stakeholder requirements.
- Text certificate-specific fields are required but do not validate semantic rules such as income thresholds, pension eligibility, or age policies; those rules remain unconfirmed.
- Native camera or real file upload is intentionally excluded; only fictional document metadata is retained.
- Print-preview availability and the actual saved downloaded file could not be verified in the integrated browser.
- The layout smoke tests do not establish full responsive, keyboard-only, screen-reader, or accessibility conformance.
- GitHub Pages publication and external repository links must be added by the project owner.
- Formal traceability map, prototype decision record, GenAI development log, test documentation, and accessible MS Teams recording are project deliverables that cannot be fabricated and must be completed by the responsible team members.
