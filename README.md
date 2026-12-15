# GLCBS website

Source for www.glcbs.org, the Great Lakes Christadelphian Bible School.

## Editing content

Committee members edit the site at app.pagescms.org (a plain guide for them is in `EDITING.md`). The forms there are defined in `.pages.yml` and save to the files in `src/_data`. Each save is a commit to `main`, so it goes live with the next Netlify build. `settings.content.merge` is on, so a save never drops keys that a form does not show; still add new keys to `.pages.yml` when you add them to a data file.

| File | What it holds |
|---|---|
| `site.yml` | Dates, theme verse, teachers, tuition, links, announcement bar |
| `home.yml` | Home page wording, the What the week is like cards |
| `registration.yml` | Registration notes, check address, tax status (FMV) |
| `contactpage.yml` | Other ways to reach us on the Contact page |
| `faq.yml` | Questions and answers (FAQ page and home page) |
| `location.yml` | Location page text, campus places, airports |
| `bring.yml` | What to Bring page |
| `calculator.yml` | Partial week rates and days |
| `years.yml` | One entry per yearly archive page |
| `recordings.yml`, `photos.yml`, `choir.yml`, `kidsmusic.yml`, `contacts.yml` | Recordings, group photos, choir, kids' morning music playlists, committee contacts |
| `schedule2027.yml`, `schedule2026.yml`, `history.yml` | Schedules and the History page |

## Working on the code

- `npm install`, then `npm start` to preview or `npm run build` to build into `_site`.
- Built with Eleventy. Pages are `src/*.njk` and `src/archive/*.njk`. The shared header, footer and `<head>` are in `src/_includes/base.njk`. Styles are in `src/assets/site.css`.
- Netlify builds and publishes on every push to `main` (repository: github.com/glcbs/website).

## Photos from Manchester University

Campus and header photos are copied from manchester.edu each time the site builds (`lib/copy-photo.js`, `src/_data/campusPhotos.js`, `src/_data/headerPhotos.js`). If a photo cannot be copied, the page shows without it. A photo uploaded in Pages CMS replaces the copied one.

## Search engines

- Every page sets its own title and description in its front matter (`seo_title`, `description`).
- `sitemap.xml`, `robots.txt`, the search index (`search.json`) and structured data (organization, event, FAQ, breadcrumbs) are generated at build time.
- Any build that is not served from glcbs.org is marked `noindex` (`src/_data/build.js`). This switches off automatically when the domain points here.

## Going live

2. Point www.glcbs.org at Netlify and set it as the primary domain.
3. Submit `https://www.glcbs.org/sitemap.xml` in Google Search Console.
