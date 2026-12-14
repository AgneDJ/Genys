# SF Genys project context

Last updated: 2026-12-14 Pacific. Read this at the start of each session; update it after every task as required by AGENTS.md.

## Project and workflow

- Workspace: C:/Users/agned/OneDrive/Desktop/sf_genys. Static school website: HTML, CSS, JavaScript and JSON, plus Vercel API routes for the Supabase editor.
- Live site: https://genys.agne.dev. Repository: https://github.com/AgneDJ/Genys, main branch. Hosting deploys from Git pushes.
- Public language is primarily Lithuanian, with English controls/content. Preserve Lithuanian diacritics and the existing navy/blue/cream/coral visual design.
- Preserve public navigation, toolbar structure, class-tab behavior and attendance controls when changing content.
- Follow AGENTS.md team instructions. Delegate bounded independent work to suitable inexpensive specialists, with one owner per file. Leader inspects changes and verifies the affected interaction before claiming completion.
- User frequently asks to add, commit and push. Perform those actions when authorized; verify their results. User has difficulty copying code blocks from chat: provide plain .txt files for SQL or Apps Script when needed.
- Current Git/deployment state is volatile. Check git status, git log and remote status at the start; do not assume the context file proves a push or deployment.

## Implemented website changes

- Missing Google Sites content/media imported from school source pages. Historical material retained in clearly marked archive areas.
- Fixed duplicate English/Lithuanian Contacts menu label and duplicate Street View window.
- Header dropdowns are exclusive on desktop and mobile, close on a second click, outside click or Escape, and reset when the mobile menu closes. The nav scripts and styles use versioned links and revalidate on Vercel to avoid stale browser assets. A restored page closes the previous menu state.
- Removed the San Franciskas · Kalifornija / Tėvams | Mokytojams | Bendruomenei bar.
- Public top Registration button is commented out with an uppercase explanation.
- Latest news shows four cards; older news follows in the archive, with archive link after latest news.
- Added LT/EN September 13 and 14, 2026 news and January 17, 11 a.m. Adrijus Kveda / Statera event. No event year was invented. Existing photo placeholders reserved initially.
- CMS news/events now show excerpts up to 220 characters and Read more links; detail pages show full bodies/all photos.
- Removed failed source-image links from Contacts and the support/fundraising page, including ESAME LABAI DĖKINGI, KAD MUS PALAIKOTE! links. Importer prevents reinstating them.
- Removed public footer Prisijungti links. Admin is accessed directly at https://genys.agne.dev/admin/.
- Contacts button opens https://m.me/sfgenys, a Messenger conversation. Former local chat form was removed; no inbox API or embedded Messenger widget is implemented.

## Attendance: working live

- Form: https://genys.agne.dev/checkin/?access=sf-genys-entry&fresh=1. LT/EN Home buttons exist.
- Frontend files: checkin/index.html, config.js, checkin.js, Vaiku_sarasas.js. Version query hashes prevent stale browser scripts.
- Children have four-digit PINs, including leading zeroes. Miles is listed in K/TK/preschool class; PIN-based class/child selection implemented. Do not copy private PIN rosters into this context file.
- Receiver source: checkin/google-apps-script/Code.gs; identical copyable attendance-receiver.txt. Spreadsheet ID is configured for Lankomumas/Attendance: 1T-T-EPUCfzy0hWExJkW3UJ2Z4J9inFyVO74LiydEbW0.
- Current endpoint: https://script.google.com/macros/s/AKfycbyuXcQXsZi_wQDs5ggaX_CJ0PpWKbwY_YFbdX2nq0djvZfBK2KIWlSDWuIpcC2Ffxr3/exec.
- User confirmed attendance works after a new Apps Script deployment and endpoint update. Earlier endpoint ending AKfycbxuDUc... is obsolete.
- Receiver writes class-named worksheets, signature image in column 7; four-digit PIN validation, locking and short-lived UUID receipt confirmation. Website must not say saved until matching Google receipt confirms the write.
- Apps Script edits require updating a deployed version. checkConnection tests editor code, not the deployed web app. A new deployment requires a new endpoint in checkin/config.js, new config hash, export rebuild and site deployment.
- Git changes do not update Apps Script itself. Do not submit real attendance during automated tests.

## Supabase content editor

- Admin: admin/index.html, admin/admin.js, admin/admin.css. Vercel routes: api/content-config.js, content-editors.js, content-login.js; helpers in lib/.
- Supabase project URL: https://ianwqvbhshbywfhnlfok.supabase.co. User set up Supabase and has been using the editor. Never store secret keys/PINs in Git or this document.
- Server environment names: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, EDITOR_SHARED_PIN (6–12 digits), EDITOR_AUTH_SECRET (random, at least 32 chars). Legacy anon/service role aliases are supported.
- In Vercel mark secret key, shared PIN and auth secret as Secret; URL and publishable key can be Config. Redeploy after env changes. Keep EDITOR_AUTH_SECRET stable; it derives internal editor passwords.
- Owner uses a personal email/password account. Owner alone manages approved editor emails. Editors use approved email + one shared PIN. Shared PIN never grants owner access.
- Approved emails are usernames, not independent identity verification. Supabase sessions may outlast PIN changes; revoke membership to reliably remove editing access. Known Auth password/recovery caveat is documented in docs/content-editor.md.
- Membership is authoritative via RLS. Server PIN verification and atomic per-IP/per-email rate limiting; account creation restricted to dedicated CMS accounts, existing owner accounts protected. Existing unrelated Auth accounts are not overwritten.
- Schema/setup: supabase/schema.sql, seed.sql, sections.sql and identical sections.txt migration; owner-access.txt is a copyable owner SQL template. docs/content-editor.md explains setup.
- Tables: content_editors, content_posts, content_photos, content_login_limits, content_sections. Storage bucket site-photos accepts JPEG/PNG/WebP up to 8 MB. Uploaded files are public even if associated content is draft.
- News/events/photos support bilingual editing, uploads, drafts, preview, publishing and removal.
- Every existing page has its own named editing section in grouped admin navigation, alongside News, Events and Photos. A page title/status card has Edit and View page buttons; editing exposes Preview, Save draft, Publish and Reset. Both owner and editor can edit pages. There is no generic Pages dropdown.
- content_sections stores a per-page draft and published field map. Save draft preserves the live published version. Reset removes overrides and restores static content. Public reads only published columns; authenticated reads/writes require current editor membership.
- Editable catalog: data/section-catalog.js (admin), data/section-defaults/*.json (per-page public defaults). Public data/content-sections.js applies text/image/link/embed values safely to existing template slots. Menus and layout are not editable.
- Embed URLs must use the original provider hostname and no URL credentials; both admin and public renderer enforce this. Empty media URL hides media; empty link removes href.
- Regenerate after template changes: node tools/build-section-catalog.js. It derives LT/EN defaults from local templates, excludes dynamic CMS collection slots, preserves moved unique-image IDs, and reserves IDs to avoid collisions with reused DOM slots.
- Full live Supabase RLS/concurrent-rate-limit tests have not been performed by the agent; permission tests use mocked accounts. Do not claim a live database audit.

## Current task: original source image and content synchronization

- Current task replaced fallback/default and remote first-party news images with local assets recovered from the original Google Sites source.
- The 2026–2027 school-year greeting uses `assets/google-site/82c8d45fc528f7c1.png` instead of a live `lh3.googleusercontent.com` URL.
- National celebration content uses `assets/google-site/b4fdb7ffaf7d46ab.png`; Saturday/class content uses `pages/apie-mus/vaikai.jpg`; archive and gallery fallbacks use original local class/teacher/community assets.
- Verified source content remains in `tools/source-cache/manifest.json` and `tools/source-cache/validation.json`. The original import already contains the latest 2026–2027, 2026-09-13 and 2026-09-14 news content.
- Validation: JavaScript syntax and 17 regression tests passed; changed local relative links were checked and no missing targets were reported.

## Class schedules

- The schedule page uses expandable, bilingual Saturday tables based on the documents embedded in the user-provided Google Sites timetable page. The class documents take precedence for dance and music times. The page notes that times and activities may change.
- Removed the first-day schedule and replaced the private edit link with the internal school calendar link. No teacher names, school years, or class sizes are copied. The Google Sites source is unchanged.
- The schedule has new CMS field IDs so older first-day overrides cannot replace the new template. Other page catalogs and drafts are unchanged.
- Class names are the visible group headings, with short screen-reader captions. Both Kindergarten and Grade 1 use “Ryto ratelis” / “Morning circle.” The dance and songs timetable lists “Darželis + Zuikučiai” at 10:00–10:45.

## Facebook updates in Naujienos

- This update applies to the source website, not the Google Sites copy.
- The Facebook section shows the Baltic Christmas Fair, the fall celebration photo post, and the `Statera` book presentation video in publication order. The December 19 winter celebration and its approved poster are in School News, not duplicated in the Facebook section. The homepage links directly to the school announcement; the original public Facebook event is only a secondary link.
- Both news surfaces read `data/site-data.json`: repository-managed school announcements use `news` with `includeWithCms: true`; selected Facebook posts use `facebookNews`. The home page picks the newest update by publication date, not a future event date. The historical archive is still separate.
- No automatic sync from Facebook or copied student media. The fall celebration photos use the original public Facebook post embed; all other Facebook content is linked.
- The winter celebration remains in School News and in the home feature while newest. Both “Read more” links lead to its bilingual article with readable event details. Selecting EN on the website switches the homepage, School News and article posters (including their full-size links) to the English art; LT still uses the original JPEG. The English article includes the address, program and what to bring as readable HTML. The School News heading no longer shows the manual-update label.
- Validated the card layout at 1365 and 390 pixels, the language switch, navigation targets, no Facebook requests before clicks, and all 17 existing tests.
- Check the GitHub commit and the public Naujienos page independently to confirm publication.

## News date formatting

- News cards, the dynamic archive, article dates, and the home news feature format structured dates in Lithuanian and English using UTC to avoid a calendar-day shift.
- Use ISO dates in site data and the CMS Date field. Without a precise date, keep a month label or school-year range. Event date labels and archived source prose are unchanged.
- The “Sėkmės, Aidai!” card and its static and dynamic articles use the same supplied Golden Gate Bridge community photo, not the default news image.

## Events

- Būsimi renginiai lists the December 19 winter celebration, linking to the news article rather than repeating the poster. After the event ends in Pacific time, the event page moves the entry to Praėję renginiai.
- Praėję renginiai includes the October Rudenėlio celebration and links to its photos in Naujienos. The recap's publication day is not presented as the event day.
- The approved Statera poster remains with its October 17 presentation and recap link. The obsolete undated January CMS seed is still suppressed.

## Validation and tools

- JavaScript: node --check on changed scripts. Regression tests: node --test tests/*.test.js (23 checks).
- Use headless Playwright/Edge for desktop and mobile interaction checks. Playwright available in Codex Node dependencies; Edge executable C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe. Mock external accounts/content for editing tests; never send real invitations or attendance.
- exports: tools/build-google-sites.ps1 requires PowerShell 7, not old Windows PowerShell. Then node tools/validate-google-sites.js. Admin is excluded from Google Sites exports.
- Static export renderer inlines local JS/CSS/images; content root expressions using document.currentScript.src are rewritten. Public dynamic defaults remain static fallbacks in offline exports.
- Windows exec_command may fail with helper_unknown_error. A persistent node_repl tool supports filesystem and child-process inspection. Git index writes/network commands may require approved escalation; do not bypass failed permissions through another tool.
- Ignored tools/source-cache/*.png screenshots are verification artifacts, not production assets.

## Remaining work / next-session cautions

- Teacher and table interactions passed browser checks at 1365px and 390px, LT/EN, owner/editor, legacy edit migration, private drafts and keyboard focus. All 17 regression tests passed; 123 export inline scripts parsed without errors.
- The next session should read this document first and verify the current Git/deployment state. No extra Supabase migration is required for the new structured schedule tables.
- Actual live Supabase RLS and rate-limit concurrency auditing remains unperformed; do not confuse mocked permission checks with live database verification.
- Do not add goals, schedule automations or send external messages unless explicitly requested.

## About, activity and news content classification

- “Apie mus” now keeps school identity, community, and contact information only.
- Age-based learning opportunities are placed on “Veikla”.
- Historical school posts, Advent, holiday, and archival event material is linked to or kept in the Naujienų archyvas rather than displayed on “Apie mus”.
- The legacy imported archive block on “Apie mus” is hidden and superseded by the archive link.


## Google Sites navigation and public-content alignment

- Keep the existing custom-site typography, color palette, logo, and layouts. The primary menus now follow the Google Sites draft: Pradžia, Apie mus, Naujienos, Veikla, Klasės, Tėvams, Pedagogams, Partneriai, Kontaktai. News, Activities, and Classes open directly; their internal links surface relevant archives, events, or class sections. LT/EN keeps the chosen language across pages using existing local storage.
- The Classes page has seven bilingual tabs and current Saturday class details. Legacy named student profiles, class photos, old meeting credentials, and unverified embedded files are not copied into the new class panels. New public class CMS field keys keep legacy panel overrides from applying. Išleistuvės is linked from Veikla.
- The family calendar points to the family tab in the 2026–2027 workbook; sharing permissions are unchanged. Staff calendar and attendance permissions, code, and data were not modified. 2026–2027 registration announcements are marked archived and families are directed to the school for the current form.
- Existing illustrated stories retain their media. The locally mirrored autumn photo shows the refreshments rather than identifiable students. There is no automatic cross-site syncing. The custom-site changes passed all 23 regression tests and desktop/mobile navigation checks; confirm production separately after pushing.
