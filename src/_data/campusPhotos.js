// Campus tour photos on the Location page, copied from manchester.edu at build time.
// A photo uploaded in Pages CMS (the "photo" field) always wins over these.
const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");
const copyPhoto = require("../../lib/copy-photo.js");
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
module.exports = async function () {
  const loc = yaml.load(fs.readFileSync(path.join(__dirname, "location.yml"), "utf8"));
  const have = {};
  await Promise.all((loc.places || []).map(async (p) => {
    if (!p.photo_source) return;
    const u = await copyPhoto(p.photo_source, "campus", slug(p.title));
    if (u) have[p.title] = u;
  }));
  // A classroom photo for the home page, not one of the campus tour places.
  const room = await copyPhoto("https://www.manchester.edu/wp-content/uploads/2025/07/lahman-room.jpg", "campus", "lahman-room");
  if (room) have["Lahman Room"] = room;
  return have;
};
