// Labels from .pages.yml, so the Edit buttons (edit mode, /assets/edit.js)
// name the same entries and boxes that editors see in Pages CMS.
const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");
module.exports = () => {
  const conf = yaml.load(fs.readFileSync(path.join(__dirname, "..", "..", ".pages.yml"), "utf8"));
  const entries = {};
  for (const c of conf.content || []) {
    const fields = {};
    for (const f of c.fields || []) fields[f.name] = String(f.label || f.name).replace(/\s*\(.*\)\s*$/, "");
    entries[c.name] = { label: c.label || c.name, fields };
  }
  return { base: "https://app.pagescms.org/github/glcbs/website/main/file/", entries };
};
