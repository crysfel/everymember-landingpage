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
| `spiritual_gifts_clicked` | `gift`: usual, teaching, hospitality, encouragement or mercy; `placement`: crowd_demo; `language`: en or es |

The spiritual gifts event fires once per user click (including keyboard activation and repeat clicks) on the interactive example church, including the "usual helpers" reset. It does not fire when the default illustration is rendered. The stable English gift keys match across both languages and refer only to filters in the fictional example, not a visitor's own gifts.

Use TinyAnalytics' event breakdown grouped by `gift` and/or `language` to compare clicks and unique visitors. Filter out `gift=usual` to measure interest in individual gifts. For a landing-page conversion funnel, use pageview (path `/` or `/es/`) → `spiritual_gifts_clicked` → `early_access_clicked` → `early_access_submitted`. Existing tracker attribution captures campaign traffic independently. Do not send survey answers, results, names or other personal data.

The public landing pages show static assessment and results screenshots; there is no live survey, start button, completion or results view to instrument. The authenticated assessment belongs to the separate EveryMember app; its lifecycle events require a separate app instrumentation effort. Demo interactions must not be counted as survey starts or completions.

Run the dependency-free analytics regression tests with `node --test tests/analytics.test.cjs`.

## Deploy

Push to GitHub, then in **Settings > Pages** choose **Deploy from a branch**, `main`, `/ (root)`. All paths are relative, so it works at a project URL or on a custom domain.
