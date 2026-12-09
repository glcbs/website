// One entry per past year for the Past years page, gathered from the year pages,
// the History teacher list, the recordings and the group photos.
const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");
const read = (f) => yaml.load(fs.readFileSync(path.join(__dirname, f + ".yml"), "utf8")) || [];
module.exports = function () {
  const site = read("site"), years = read("years"), rec = read("recordings"), photos = read("photos"), teachers = (read("history").teachers || []);
  const by = (list) => Object.fromEntries(list.map((x) => [Number(x.year), x]));
  const Y = by(years), R = by(rec), P = by(photos), T = by(teachers.filter((t) => /^\d{4}$/.test(String(t.year))));
  const out = [];
  for (let y = Number(site.event.year) - 1; y >= 1968; y--) {
    const page = Y[y], t = T[y], cancelled = y === 2020 || y === 2021;
    let names = page ? (page.adult_classes || []).map((c) => c.teacher) : t ? (t.adult || []).map((a) => a.name) : [];
    names = [...new Set(names.filter(Boolean))];
    const e = { year: y, decade: Math.floor(y / 10) * 10, cancelled, names, verse: (page && page.theme_reference) || (t && t.verse) || "", summary: (page && page.summary) || "", page: !!page, recordings: !!R[y], photo: !!P[y], history: !!t };
    if (cancelled || e.page || e.recordings || e.photo || e.history) out.push(e);
  }
  return out;
};
