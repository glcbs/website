// Header photos, copied from manchester.edu at build time (used with permission).
// A page picks one with "header: <name>" in its front matter. If a photo cannot be
// copied, the page falls back to the standard aerial photo.
const copyPhoto = require("../../lib/copy-photo.js");
const U = "https://www.manchester.edu/wp-content/uploads/";
const photos = {
  arrival: U + "2026/09/MUCampusHeader.jpg",
  mall: U + "2025/08/missionvalues-header-web.jpg",
  green: U + "2025/07/Campus-green.jpg",
  hall: U + "2025/08/campussafety-header-web.jpg",
  bells: U + "2025/08/scholarshipsgrants-header-web.jpg",
};
module.exports = async function () {
  const have = {};
  await Promise.all(Object.keys(photos).map(async (k) => { const u = await copyPhoto(photos[k], "headers", k); if (u) have[k] = u; }));
  return have;
};
