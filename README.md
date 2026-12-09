# SF „Genys“

Static, responsive website for San Francisco Lithuanian School „Genys“.

## Run locally

Open [index.html](index.html) in a browser, or serve this folder with any static web server. Using a server is recommended so the JSON content files load consistently.

## Project structure

- `index.html` — home page
- `pages/` — news, contact, registration, parent, and school-information pages
- `articles/` — individual news and teacher pages
- `styles.css` — home-page styling
- `pages/article.css` — styling for the secondary pages
- `app.js` — home-page content rendering and interactions
- `assets/` — images and logo files

## Editable content

- [data/site-data.json](data/site-data.json) — home-page news cards and gallery captions
- [data/teachers.json](data/teachers.json) — teaching-team profiles and article links

## Included features

- Sticky navigation, including the same menu on secondary pages
- Responsive mobile menu and navigation dropdowns
- Lithuanian and English home-page language switch
- Registration and calendar embeds
- Contact page with address, map links, Google Street View, and a chat-style contact interface
- Naujienos page with school news, a news archive, and selected public Facebook updates. Add selected public posts to `facebookNews` in `data/site-data.json`, newest first, with LT/EN summaries, original links, the display `date`, and a separate `publishedDate` if the post and the event dates differ. The homepage picks the latest item across school and curated news. School announcements maintained in the repository belong in `news` with `includeWithCms: true` so they appear beside published CMS news, not in the Facebook section. The site does not import automatically from Facebook. For an explicitly selected public photo gallery, `facebookMedia: "photos"` embeds that single original post; video links open the original post.

## Notes

The chat interface currently provides the on-page conversation layout only. To deliver submitted messages to staff, connect it to a form endpoint, email service, or chat backend.

## AI project team

Project-scoped Codex leader and specialist agents are configured in [AGENTS.md](AGENTS.md), [AI_TEAM.md](AI_TEAM.md), and [.codex/](.codex/). The setup routes routine work to lower-cost models and reserves stronger reasoning for complex implementation and review.
