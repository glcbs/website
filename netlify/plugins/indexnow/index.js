// Tells IndexNow (Bing, Yandex, Seznam, Naver and others) which pages changed
// after each production deploy, so new and edited pages are re-read quickly.
// Page fingerprints are kept in Netlify's build cache; only pages whose HTML
// changed since the last deploy are sent. A failed ping never fails the deploy.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const KEY = "598d4729e9fda8033bcb3bf859e9e9f8";
const HOST = "www.glcbs.org";
const CACHE_FILE = ".indexnow-hashes.json";

function htmlFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) htmlFiles(p, out);
    else if (e.name === "index.html") out.push(p);
  }
  return out;
}

module.exports = {
  async onSuccess(args) {
    if (process.env.CONTEXT !== "production") return;
    try {
      await ping(args);
    } catch (e) {
      console.log("IndexNow: skipped, " + e.message);
    }
  },
};

async function ping({ constants, utils }) {
  {
    const publish = constants.PUBLISH_DIR;
    // Only pages that are in the sitemap (skips 404, search and noindex pages).
    const sitemap = fs.readFileSync(path.join(publish, "sitemap.xml"), "utf8");
    const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()));

    const hashes = {};
    for (const f of htmlFiles(publish)) {
      const rel = path.relative(publish, path.dirname(f)).split(path.sep).join("/");
      const url = "https://" + HOST + "/" + (rel ? rel + "/" : "");
      if (!listed.has(url)) continue;
      // Ignore the footer year and build stamps by hashing the main content only.
      const html = fs.readFileSync(f, "utf8");
      const main = (html.match(/<main[\s\S]*<\/main>/) || [html])[0];
      hashes[url] = crypto.createHash("sha1").update(main).digest("hex");
    }

    let previous = {};
    if (await utils.cache.restore(CACHE_FILE)) {
      try { previous = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8")); } catch (e) {}
    }
    const changed = Object.keys(hashes).filter((u) => previous[u] !== hashes[u]);
    fs.writeFileSync(CACHE_FILE, JSON.stringify(hashes));
    await utils.cache.save(CACHE_FILE);

    if (!changed.length) return console.log("IndexNow: no page changes to send.");
    try {
      const res = await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host: HOST, key: KEY, keyLocation: "https://" + HOST + "/" + KEY + ".txt", urlList: changed }),
      });
      console.log("IndexNow: sent " + changed.length + " page(s), answer " + res.status);
    } catch (e) {
      console.log("IndexNow: could not reach api.indexnow.org: " + e.message);
    }
  }
}
