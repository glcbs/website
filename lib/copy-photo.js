// Copies a photo from another website into the site when it builds.
// Returns the site path of the copy, or null when it could not be fetched.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
module.exports = async function copyPhoto(url, folder, name) {
  let ext = ".jpg";
  try { ext = path.extname(new URL(url).pathname).toLowerCase() || ".jpg"; } catch (e) { return null; }
  const dir = path.join(root, "src", "assets", "img", folder), out = path.join(root, "_site", "assets", "img", folder);
  fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync(out, { recursive: true });
  const file = path.join(dir, name + ext);
  if (!fs.existsSync(file)) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 (compatible; glcbs.org site build)", accept: "image/*" } });
      if (!r.ok || !/^image\//.test(r.headers.get("content-type") || "")) throw new Error("HTTP " + r.status);
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 3000) throw new Error("too small");
      fs.writeFileSync(file, buf);
    } catch (e) { console.warn("[photos] could not copy " + url + ": " + e.message); return null; }
  }
  // The copy step may have listed its files before this ran, so place the photo in the built site too.
  try { fs.copyFileSync(file, path.join(out, name + ext)); } catch (e) {}
  return "/assets/img/" + folder + "/" + name + ext;
};
