// Entry and box names for edit mode (see src/assets/edit.js). Not a page.
module.exports = class {
  data() { return { permalink: "/assets/cms.json", eleventyExcludeFromCollections: true }; }
  render(d) { return JSON.stringify(d.cms); }
};
