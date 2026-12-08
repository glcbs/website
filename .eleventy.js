const yaml = require("js-yaml");
const md = require("markdown-it")({ html: true, linkify: true });
module.exports = function (cfg) {
  cfg.addDataExtension("yml", (c) => yaml.load(c));
  cfg.ignores.add("src/assets/**");
  cfg.addPassthroughCopy({ "src/assets": "assets" });
  cfg.addPassthroughCopy({ "src/_redirects": "_redirects" });
  cfg.addFilter("year", () => new Date().getFullYear());
  cfg.addFilter("mdi", (s) => (s ? md.renderInline(String(s)) : ""));
  cfg.addFilter("md", (s) => (s ? md.render(String(s)) : ""));
  return { dir: { input: "src", output: "_site", includes: "_includes", data: "_data" }, htmlTemplateEngine: "njk", markdownTemplateEngine: "njk" };
};
