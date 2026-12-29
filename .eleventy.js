const yaml = require("js-yaml");
const md = require("markdown-it")({ html: true, linkify: true });
const strip = (s) => String(s || "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
module.exports = function (cfg) {
  cfg.addDataExtension("yml", (c) => yaml.load(c));
  cfg.ignores.add("src/assets/**");
  cfg.addPassthroughCopy({ "src/assets": "assets" });
  cfg.addPassthroughCopy({ "src/_redirects": "_redirects" });
  cfg.addFilter("year", () => new Date().getFullYear());
  cfg.addFilter("mdi", (s) => (s ? md.renderInline(String(s)) : ""));
  cfg.addFilter("md", (s) => (s ? md.render(String(s)) : ""));
  cfg.addFilter("json", (v) => JSON.stringify(v).replace(/</g, "\\u003c"));
  cfg.addFilter("strip", strip);
  cfg.addFilter("plain", (s) => strip(md.renderInline(String(s || ""))));
  // Lowest and highest tuition from site.yml ("Free" counts as 0), for the Event offer.
  const prices = (t) => (t || []).map((x) => (/free/i.test(x.price) ? 0 : Number(String(x.price).replace(/[^0-9.]/g, "")))).filter((n) => !isNaN(n));
  cfg.addFilter("tuitionLow", (t) => Math.min(...prices(t)));
  cfg.addFilter("tuitionHigh", (t) => Math.max(...prices(t)));
  // "January 1, 2027" -> "2027-01-01" for the Event offer's validFrom; empty when it can't be read.
  const MONTHS = ["january","february","march","april","may","june","july","august","september","october","november","december"];
  cfg.addFilter("isoDate", (s) => {
    const m = String(s || "").trim().match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
    if (!m) return "";
    const mo = MONTHS.indexOf(m[1].toLowerCase()) + 1, d = Number(m[2]);
    if (!mo || d < 1 || d > 31) return "";
    return `${m[3]}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  });
  // Recordings list: links the class name to that year's recordings and leaves a trailing "(Slides)" link as it is.
  cfg.addFilter("linkTalk", (s, url) => {
    const m = String(s || "").match(/^([^<]+?)(\s*\(<a[\s\S]*)?$/);
    return m && url ? `<a target="_blank" rel="noopener" href="${String(url).replace(/&(?!amp;)/g, "&amp;")}">${m[1]}</a>${m[2] || ""}` : s;
  });
  cfg.addFilter("slug", (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60));
  return { dir: { input: "src", output: "_site", includes: "_includes", data: "_data" }, htmlTemplateEngine: "njk", markdownTemplateEngine: "njk" };
};
