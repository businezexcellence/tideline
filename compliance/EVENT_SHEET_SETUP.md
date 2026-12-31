# Event registrations → Google Sheet

Every registration from the Pitch Tank popup is:
1. emailed to the team inbox (MAIL_TO), with the consent record and the founder's pitch deck attached, and
2. added as a row to a Google Sheet, once the two Vercel variables below are set. Pitch decks are saved
   in a private Google Drive folder ("Pitch Tank decks") and the row gets a link to the file.

## One-time setup (10 minutes)

1. Sign in to Google with the company account. Create a new Google Sheet named
   **Raisedesk – Event registrations**. Keep it private (share only with the team).
2. In the Sheet: **Extensions → Apps Script**. Delete what is there and paste the script below.
   Change `CHANGE_ME_LONG_RANDOM_TEXT` to a long random password (30+ characters).
3. Click **Deploy → New deployment → Select type: Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   Click **Deploy**, allow the permissions, and copy the **Web app URL**
   (it starts with `https://script.google.com/macros/s/`).
4. In Vercel → Project → **Settings → Environment Variables**, add:
   - `EVENT_SHEET_URL` = the Web app URL
   - `EVENT_SHEET_TOKEN` = the same long random password you put in the script
   Then **Redeploy**.
5. Test: register once on the website as a Founder with a small PDF. A row should appear in the Sheet
   within seconds, with a "Pitch deck link" to the file in the "Pitch Tank decks" Drive folder.

If you already deployed the older script: paste this new version, then **Deploy → Manage deployments →
Edit (pencil) → Version: New version → Deploy**. The URL stays the same. Google will ask for Drive permission once.

"Anyone" access is safe here: the script only adds a row when the request carries the secret token,
and the token is stored only in Vercel (never in the browser).

## Apps Script

```javascript
const TOKEN = 'CHANGE_ME_LONG_RANDOM_TEXT';
const SHEET_NAME = 'Registrations';
const DECK_FOLDER = 'Pitch Tank decks';

function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return out({ ok: false, error: 'bad json' });
  }
  if (!data || data.token !== TOKEN || typeof data.row !== 'object') return out({ ok: false, error: 'bad token' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    const row = data.row;
    row['Pitch deck link'] = '';

    // 1) Always save the row first, so a Drive problem never loses a registration.
    const keys = Object.keys(row);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(keys);
      sheet.getRange(1, 1, 1, keys.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    keys.forEach(function (k) {
      if (header.indexOf(k) === -1) {
        header.push(k);
        sheet.getRange(1, header.length).setValue(k).setFontWeight('bold');
      }
    });
    sheet.appendRow(header.map(function (h) { return row[h] !== undefined ? String(row[h]) : ''; }));
    const rowNum = sheet.getLastRow();

    // 2) Then save the pitch deck to Drive and put its link in the row.
    if (data.file && data.file.base64) {
      const col = header.indexOf('Pitch deck link') + 1;
      try {
        const it = DriveApp.getFoldersByName(DECK_FOLDER);
        const folder = it.hasNext() ? it.next() : DriveApp.createFolder(DECK_FOLDER);
        const blob = Utilities.newBlob(Utilities.base64Decode(data.file.base64), data.file.type || 'application/octet-stream', data.file.name);
        sheet.getRange(rowNum, col).setValue(folder.createFile(blob).getUrl());
      } catch (err) {
        sheet.getRange(rowNum, col).setValue('Not saved to Drive (see team email): ' + err);
      }
    }
    return out({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run this once from the editor (select it, click Run) to grant Drive and Sheets permission. */
function authorize() {
  DriveApp.getRootFolder();
  SpreadsheetApp.getActiveSpreadsheet();
}
```

## DPDP notes
- Purpose "event" is listed in the privacy policy and the 22-language consent notice (v1.1).
- Keep registrations for 12 months after the event, then delete the rows (retention schedule).
- Do not share the Sheet or the decks folder with event partners, sponsors or investors without the founder's permission; the notice says we do not.
