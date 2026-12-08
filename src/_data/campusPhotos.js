// Copies campus photos from manchester.edu into the site when it builds, so the
// pages never depend on another website while people are browsing.
// A photo uploaded in Pages CMS (the "photo" field) always wins over these.
const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
module.exports = async function () {
  const loc = yaml.load(fs.readFileSync(path.join(__dirname, "location.yml"), "utf8"));
  const dir = path.join(__dirname, "..", "assets", "img", "campus");
  const out = path.join(__dirname, "..", "..", "_site", "assets", "img", "campus");
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(out, { recursive: true });
  const have = {};
  await Promise.all((loc.places || []).map(async (p) => {
    if (!p.photo_source) return;
    let ext = ".jpg";
    try { ext = path.extname(new URL(p.photo_source).pathname).toLowerCase() || ".jpg"; } catch (e) { return; }
    const name = slug(p.title) + ext, file = path.join(dir, name);
    if (!fs.existsSync(file)) {
      try {
        const r = await fetch(p.photo_source, { signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 (compatible; glcbs.org site build)", accept: "image/*" } });
        if (!r.ok || !/^image\//.test(r.headers.get("content-type") || "")) throw new Error("HTTP " + r.status);
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length < 3000) throw new Error("too small");
        fs.writeFileSync(file, buf);
      } catch (e) { console.warn("[campus photos] could not copy " + p.photo_source + ": " + e.message); return; }
    }
    // The copy step may have listed its files before this ran, so place the photo in the built site too.
    try { fs.copyFileSync(file, path.join(out, name)); } catch (e) {}
    have[p.title] = "/assets/img/campus/" + name;
  }));
  return have;
};
