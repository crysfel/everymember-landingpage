# EveryMember landing page

Plain HTML, CSS and JavaScript with no build step. Preview it with `python3 -m http.server` and open http://localhost:8000.

## Languages

English is `index.html` and Spanish is `es/index.html`. They share `styles.css`, `main.js` and `assets/`, so copy changes go in both pages. The messages `main.js` shows are at the top of that file. The Spanish page uses the English screenshots for now; put Spanish ones in `assets/img/es/` and update the paths in `es/index.html`.

In the Spanish form, keep each option's `value` in English so the sheet and analytics group answers from both pages.

## Before launch

1. **Replace the portraits.** The people in the screenshots are randomuser.me stock photos, which the prototype's README says to replace before public use. Export new screenshots over the files in `assets/img/`, keeping the names and proportions.

## Early access form

The form posts to a Google Apps Script web app, which adds a row to the "EveryMember leads" Google Sheet. Its URL is the `action` of `#lead-form` in `index.html` and `es/index.html`. When you edit the script, publish a new version of the same deployment so the URL stays the same.

## Analytics

`tracker.js` in the `<head>` counts page views. `main.js` adds these events, which must never include personal data:

| Event | Properties |
|---|---|
| `early_access_clicked` | `placement`: nav, hero or pricing |
| `early_access_submitted` | `church_size`, `struggle` |
| `early_access_failed` | none |

## Deploy

Push to GitHub, then in **Settings > Pages** choose **Deploy from a branch**, `main`, `/ (root)`. All paths are relative, so it works at a project URL or on a custom domain.
