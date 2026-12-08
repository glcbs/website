// Facts about this build. "preview" is true anywhere except the real glcbs.org
// site, and keeps preview copies out of search engines.
const url = process.env.URL || "";
module.exports = { preview: !/(^|\/\/|\.)glcbs\.org/.test(url), stamp: Date.now().toString(36) };
