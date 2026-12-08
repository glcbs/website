const md = require("markdown-it")({ html: true, linkify: true });
const strip = (s) => String(s || "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
module.exports = class {
  data() { return { permalink: "/search.json", eleventyExcludeFromCollections: true }; }
  render(d) {
    const out = [];
    const add = (k, t, u, x) => out.push({ k, t, u, x: strip(x).slice(0, k === "Page" ? 9000 : 1500) });
    for (const p of d.collections.all) {
      if (!p.url || p.data.noindex || !p.url.endsWith("/")) continue;
      let body = ""; try { body = p.templateContent || ""; } catch (e) {}
      add("Page", p.data.heading || p.data.title || d.site.name, p.url, (p.data.lead || p.data.description || "") + " " + body);
    }
    for (const g of d.faq) for (const f of g.items) add("Question", f.q, "/faq/#" + slug(f.q), md.renderInline(f.a));
    for (const c of d.contacts) add("Contact", c.role, "/contact/", c.about + " " + c.email);
    for (const y of d.recordings) add("Recordings", "GLCBS " + y.year + " recordings", "/archive/recordings/#y" + y.year, (y.sections || []).map((s) => s.title + ": " + s.items.join("; ")).join(". "));
    for (const t of d.history.teachers) { const l = [...(t.adult || []), ...(t.young_adult || [])]; if (l.length) add("Teachers", "GLCBS " + t.year + " teachers and classes", "/archive/glcbs-history/?year=" + t.year + "#explore", l.map((a) => a.name + (a.title ? ": " + a.title : "")).join("; ") + (t.verse ? ". Theme verse " + t.verse : "")); }
    for (const e of d.history.events) add("History", e.year + ": " + String(e.where).split(" · ")[0], "/archive/glcbs-history/?year=" + String(e.year).slice(0, 4) + "#explore", e.text);
    for (const c of d.history.clippings) add("History", c.title, "/archive/glcbs-history/#clip-" + c.id, "Original notice. " + c.date + ". " + c.source);
    for (const p of d.photos) add("Photo", "GLCBS " + p.year + " group photo", "/archive/group-photos/#p" + p.year, "Group photo from " + p.year);
    for (const s of [["2027", d.schedule2027, "/schedule/"], ["2026", d.schedule2026, "/archive/glcbs-2026/schedule/"]]) for (const day of (s[1].days || [])) add("Schedule", s[0] + " schedule: " + day.day + (day.date ? ", " + day.date : ""), s[2] + "#" + day.id, (day.items || []).map((i) => [i.time, i.what, i.detail, i.where].filter(Boolean).join(" ")).join("; "));
    return JSON.stringify(out);
  }
};
