# sharpstubasopenrecruitment

Open recruitment site for SHARP AQUOS Student Ambassador 2027. Plain HTML, CSS and JavaScript, no build step.

- `index.html`: landing page
- `registration.html`, `signup.js`: sign-up form. The three scored essays are limited by `data-words` in `registration.html`; keep it equal to the word limit in the Sheet (Guideline tab)
- `assets/guidebook/`: the recruitment guidebook, as `guidebook.pdf` for download and `page-*.webp` for reading on both pages. When the guidebook changes, replace both
- `draft.js`: keeps an unfinished application, files included, on the applicant's own device until it is sent or the form closes
- `config.js`: form endpoint and closing date
- `countdown.js`: live countdown to the closing date
- `lang.js`: ID/EN button and every translation. If you edit a sentence on a page, edit it here too
- `apps-script/Code.js`: saves sign-ups to Google Sheets and uploaded files to Google Drive

## Turn on the form

The form stays closed until `ENDPOINT` in `config.js` is set.

1. Signed in to the Google account that should own the applicant data, put a Google Sheet in the Drive folder you want to use. Set General access to **Restricted** on both, and share them only with the people who review applicants.
2. In the Sheet, open Extensions > Apps Script, replace everything there with `apps-script/Code.js`, and save.
3. Select `setup`, click Run, and approve the permissions. It creates an uploads folder next to the Sheet with one subfolder per kind of file, adds any missing column headings to the `Applicants` tab (row 2), and stops if the folder or Sheet is open to anyone with the link.
4. Click Deploy > New deployment > Web app. Set "Execute as" to **Me** and "Who has access" to **Anyone**.
5. Copy the URL ending in `/exec` into `ENDPOINT` in `config.js`.
6. Send one test application from the sign-up page, check the row and files, then delete them.

The form closes by itself at `CLOSES`. To change it, edit it in both `config.js` and `Code.js`, and deploy a new version of the script.

After editing `Code.js`, use Deploy > Manage deployments > Edit > New version so the URL stays the same.

To keep submitting quick, the script saves all uploads at once through the Drive API. In the Apps Script editor add the service once (Services > + > Drive API), then run `testUpload` and allow the permissions; the log should say OK. Without it the files are still saved, one by one.

`ASK_PHOTO_AND_KTM` in `config.js` shows the photo and KTM questions. Keep it `true` only while the deployed `Code.js` saves them. Their example pictures are `assets/example-*.jpg`.

Always update the same Apps Script project: open it from My Projects at script.google.com. If the editor shows an empty `myFunction`, that is a new project. Close it without deploying, because a second project has its own URL and its own email schedule.

### Automatic email

Applicants get an email within 12 hours of applying (`EMAIL_AFTER_HOURS` plus up to an hour), unless their status is Rejected or Waitlist. Nothing is sent before `EMAIL_START` in `Code.js`.

The text is not in this public repo. It is in a second file in Apps Script that defines `EMAIL_SUBJECT` and `EMAIL_TEXT` (`[Name]` becomes the applicant's name, `[Deadline]` becomes 72 hours after the email is sent, rounded up to the hour, `*text*` becomes bold).

1. Signed in as the account that owns the Sheet (emails are sent from it), save the latest `Code.js` in Apps Script. No new deployment is needed.
2. Run `sendTestEmail` to get the email yourself, then `startEmails` to switch it on. `stopEmails` switches it off.

If the second file also defines `EMAIL_FILE` (a pattern for the file name) and `EMAIL_FILE_NAME`, the newest matching PDF in the same Drive folder as the Sheet, or in its `Guidebooks Student Ambassadors` folder, is attached. If there is none, no email is sent until it is there. To replace it, upload the new PDF and trash the old one.

The `Email Sent` column shows when each email went out, or why it failed. Clear a cell to send again. A free Google account can email 100 people a day; the rest go out the next day.

### UGC links

`startUgc` copies the links people send through the UGC form into the `Link UGC` column, and the theme they chose into `Tema UGC`, now and after every new answer. The newest answer counts, and the `UGC Sent` column shows when it was sent (the first time, if the same link was sent twice). The `Countdown` column is a formula: time left until `Deadline`, then `Submitted` or `Overdue`. Put the form's ID in the second script file as `UGC_FORM_ID`, then run `startUgc` once, signed in as the account that owns the Sheet. No new deployment is needed.

Applicants are matched by email address if the form asks for it, otherwise by full name. If nobody or more than one person matches, the run for that answer fails with the name, and Google emails the owner about it. Fix the email in the Sheet and run `startUgc`, or add the link by hand.

Never put the Sheet or folder link in this repo: it is public.

### Changing a status from the Overview tab

The list on the Overview tab (columns I to K) has a status dropdown per applicant. `onEdit` in `Code.js` saves the choice into the Applicants tab. It works as soon as the code is saved, with no deployment or permission step. The Kanban Board and Accepted tabs are locked formulas that follow the Applicants tab.

## Publish

On GitHub: Settings > Pages > Deploy from a branch > `main` / root.
