# Graph Report - sharpstubasopenrecruitment  (2026-12-24)

## Corpus Check
- 5 files · ~4,331 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .woff2 3, (none) 1)

## Summary
- 62 nodes · 98 edges · 8 communities
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.87)
- Token cost: 279,112 input · 0 output

## Graph Freshness
- Built from commit: `c07c8f4e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Sign-up Backend
- Recruitment Process and Audience
- Form Validation and Submit
- Setup and Publishing
- Program Content
- Applicant Data and Consent
- Partner Brands
- Poppins Font Licensing

## God Nodes (most connected - your core abstractions)
1. `Registration Form` - 8 edges
2. `register()` - 7 edges
3. `submitForm()` - 7 edges
4. `SHARP AQUOS Student Ambassador 2027` - 7 edges
5. `setup()` - 4 edges
6. `doPost()` - 4 edges
7. `refreshClosed()` - 4 edges
8. `getSheet()` - 3 edges
9. `getFolder()` - 3 edges
10. `showStatus()` - 3 edges

## Surprising Connections (you probably didn't know these)
- `Apps Script Web App Deployment` --conceptually_related_to--> `doPost()`  [INFERRED]
  README.md → apps-script/Code.js
- `Landing Page (index.html)` --references--> `Partner Logo Lockup (SHARP, SHARP AQUOS Student Ambassador, DWDG UGM)`  [INFERRED]
  index.html → assets/logos.png
- `Sign-up Page (signup.html)` --references--> `Partner Logo Lockup (SHARP, SHARP AQUOS Student Ambassador, DWDG UGM)`  [INFERRED]
  signup.html → assets/logos.png
- `Turn on the Form (setup steps)` --references--> `setup()`  [EXTRACTED]
  README.md → apps-script/Code.js
- `form` --references--> `Registration Form`  [INFERRED]
  signup.js → signup.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Sign-up Submission Flow** — signup_html_registration_form, signup_submitform, config, apps_script_code_dopost, apps_script_code_register, readme_applicant_google_sheet [INFERRED 0.85]

## Communities (8 total, 0 thin omitted)

### Community 0 - "Sign-up Backend"
Cohesion: 0.27
Nodes (12): asText(), doPost(), fail(), FIELDS, getFolder(), getSheet(), MIME, readFile() (+4 more)

### Community 1 - "Recruitment Process and Audience"
Cohesion: 0.24
Nodes (10): Hero Illustration: Calling all Students in Yogyakarta, Blue and Green Flat Illustration Style, Yogyakarta Students (target audience), Landing Page (index.html), Stage 1: Application & CV (1-18 January 2027), Eligibility Requirements (Syarat), Recruitment FAQ, What Are We Looking For (candidate qualities) (+2 more)

### Community 2 - "Form Validation and Submit"
Cohesion: 0.25
Nodes (12): button, check(), closedReason(), collect(), fileProblem(), problemWith(), readBase64(), refreshClosed() (+4 more)

### Community 3 - "Setup and Publishing"
Cohesion: 0.53
Nodes (5): README: sharpstubasopenrecruitment, GitHub Pages Publishing, Turn on the Form (setup steps), Apps Script Web App Deployment, Sign-up Page (signup.html)

### Community 4 - "Program Content"
Cohesion: 0.33
Nodes (6): DWDG UGM, Program Benefit, Connect, Create, Grow, Inspire, Projects & Value (Feb-May 2027 curriculum), SHARP Indonesia, SHARP AQUOS Student Ambassador 2027

### Community 5 - "Applicant Data and Consent"
Cohesion: 0.33
Nodes (5): Private Applicant Google Sheet, form, Commitment and Data Consent (Persetujuan), CV Upload (PDF, max 5 MB), Registration Form

### Community 6 - "Partner Brands"
Cohesion: 0.67
Nodes (4): Partner Logo Lockup (SHARP, SHARP AQUOS Student Ambassador, DWDG UGM), dwdg. Universitas Gadjah Mada, SHARP, SHARP AQUOS Student Ambassador

### Community 7 - "Poppins Font Licensing"
Cohesion: 0.67
Nodes (3): Poppins Font License, Poppins Typeface, SIL Open Font License 1.1

## Knowledge Gaps
- **12 isolated node(s):** `Blue and Green Flat Illustration Style`, `Yogyakarta Students (target audience)`, `GitHub Pages Publishing`, `DWDG UGM`, `Program Benefit` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 20 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `README: sharpstubasopenrecruitment` connect `Setup and Publishing` to `Sign-up Backend`, `Recruitment Process and Audience`, `Form Validation and Submit`, `Program Content`?**
  _High betweenness centrality (0.434) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `Registration Form` (e.g. with `form` and `Stage 1: Application & CV (1-18 January 2027)`) actually correct?**
  _`Registration Form` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Blue and Green Flat Illustration Style`, `Yogyakarta Students (target audience)`, `GitHub Pages Publishing` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Why does `Landing Page (index.html)` connect `Recruitment Process and Audience` to `Setup and Publishing`, `Program Content`, `Partner Brands`?**
  _High betweenness centrality (0.226) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `submitForm()` (e.g. with `signup.js` and `Registration Form`) actually correct?**
  _`submitForm()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Why does `Sign-up Page (signup.html)` connect `Setup and Publishing` to `Recruitment Process and Audience`, `Form Validation and Submit`, `Applicant Data and Consent`, `Partner Brands`?**
  _High betweenness centrality (0.179) - this node is a cross-community bridge._