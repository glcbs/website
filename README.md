# GLCBS website

Source for www.glcbs.org (Great Lakes Christadelphian Bible School).

- Built with Eleventy: `npm install`, then `npm run build` (output in `_site`) or `npm start` to preview.
- Yearly facts live in `src/_data` (dates, theme verse, tuition, teachers, questions, contacts, recordings, group photos, choir).
- Committee members edit those through Pages CMS (`.pages.yml`); no code needed.
- Page layouts are in `src/*.njk` and `src/archive/*.njk`; the shared header and footer are in `src/_includes/base.njk`.
