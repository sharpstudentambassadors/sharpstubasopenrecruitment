# sharpstubasopenrecruitment

Open recruitment site for SHARP AQUOS Student Ambassador 2027. Plain HTML, CSS and JavaScript, no build step.

- `index.html`: landing page
- `signup.html`, `signup.js`: sign-up form
- `config.js`: form endpoint and opening dates
- `apps-script/Code.js`: saves sign-ups to Google Sheets and uploaded files to Google Drive

## Turn on the form

The form stays closed until `ENDPOINT` in `config.js` is set.

1. Signed in to the Google account that should own the applicant data, create a new Google Sheet. Keep it private: it will hold personal data.
2. Open Extensions > Apps Script, paste in `apps-script/Code.js`, and save.
3. Select `setup`, click Run, and approve the permissions.
4. Click Deploy > New deployment > Web app. Set "Execute as" to **Me** and "Who has access" to **Anyone**.
5. Copy the URL ending in `/exec` into `ENDPOINT` in `config.js`.
6. To test before 1 January, set `OPENS` to an earlier date in both `config.js` and `Code.js`, redeploy, send one sign-up, then change it back.

After editing `Code.js`, use Deploy > Manage deployments > Edit > New version so the URL stays the same.

## Publish

On GitHub: Settings > Pages > Deploy from a branch > `main` / root.
