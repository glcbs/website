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
  cfg.addFilter("slug", (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60));
  return { dir: { input: "src", output: "_site", includes: "_includes", data: "_data" }, htmlTemplateEngine: "njk", markdownTemplateEngine: "njk" };
};
