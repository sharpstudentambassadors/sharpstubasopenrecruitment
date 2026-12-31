// The Apps Script web app URL (ends in /exec). See README.md.
// While this is empty the form is closed, so nobody can lose a submission.
const ENDPOINT = "https://script.google.com/macros/s/AKfycbw0F03CNxSeTN1V8igTYsHWAaQHURkFqUccOafm1s-HIL23Ci6zEEVoYwfN1ER8H-5e/exec";
// Set to true only once the Apps Script version that saves the photo and KTM is deployed.
// An older script would accept the application and silently drop both files.
const ASK_PHOTO_AND_KTM = false;
// Keep this the same as in apps-script/Code.js.
const CLOSES = "2027-01-19T00:00:00+07:00"; // end of 18 January, WIB
