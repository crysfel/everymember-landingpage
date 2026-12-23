# Ecclora landing page

Plain HTML, CSS and JavaScript with no build step. Preview it with `python3 -m http.server` and open http://localhost:8000.

## Before launch

1. **Replace the portraits.** The people in the screenshots are randomuser.me stock photos, which the prototype's README says to replace before public use. Export new screenshots over the files in `assets/img/`, keeping the names and proportions.
2. **Add a share image.** Once the domain is known, add `og:url` and an absolute `og:image` to the `<head>`.

## Early access form

The form posts to a Google Apps Script web app, which adds a row to the "Ecclora leads" Google Sheet. Its URL is the `action` of `#lead-form` in `index.html`. When you edit the script, publish a new version of the same deployment so the URL stays the same.

## Deploy

Push to GitHub, then in **Settings > Pages** choose **Deploy from a branch**, `main`, `/ (root)`. All paths are relative, so it works at a project URL or on a custom domain.
