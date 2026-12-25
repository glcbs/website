/**
 * Backup for notes left on www.glcbs.org/registration-review/.
 *
 * Lives in the Apps Script attached to the Google Sheet
 * "GLCBS 2027 registration review notes" (Extensions > Apps Script).
 * Deployed as a web app (Execute as: me, Who has access: Anyone).
 * The web app address goes in src/_data/review.yml as sheet_url.
 *
 * Each note the page sends is added as a row and emailed to NOTIFY.
 * Netlify Forms keeps its own copy, so either one still has every
 * note if the other stops working.
 */
var NOTIFY = 'npratt@glcbs.org';
var TZ = 'America/New_York';

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p['bot-field']) return reply_('ok');
  var note = String(p.note || '').trim().slice(0, 5000);
  if (!note) return reply_('empty');
  var who = String(p.name || '').trim().slice(0, 100) || '(no name)';
  var part = String(p.section || '').trim().slice(0, 300);
  var when = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    SpreadsheetApp.getActive().getSheets()[0]
      .appendRow([when, safe_(who), safe_(part), safe_(note), 'Review page']);
  } finally {
    lock.releaseLock();
  }

  try {
    MailApp.sendEmail({
      to: NOTIFY,
      subject: 'Registration review note from ' + who + ': ' + part,
      body: who + ' left a note on the 2027 registration review page.\n\n' +
            'Part of the page: ' + part + '\n\n' + note + '\n\n' +
            'All notes: ' + SpreadsheetApp.getActive().getUrl()
    });
  } catch (err) {
    console.error(err);
  }
  return reply_('ok');
}

// Keeps a note that starts with = + - or @ from running as a formula.
function safe_(v) {
  v = String(v);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function reply_(text) {
  return ContentService.createTextOutput(text);
}
