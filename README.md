# STACK HOUSE website

A responsive burger menu site styled after the supplied mockup. Search, category filters, bag drawer, and item cards are generated using JavaScript. Sample data is **preview-only** until Firebase credentials are supplied.

## Files
- `index.html`: page structure
- `styles.css`: responsive design
- `app.js`: Firebase listener, data handling, search, filters, bag
- `firebase-config.js`: insert your own Firebase Web app configuration
- `menu.json`: example data to import in Realtime Database
- `sample-menu.js`: offline preview data
- `database.rules.json`: example public-read, no-client-write rules for just `/menu`

## Connect Firebase
1. Create a Firebase project and register a Web app.
2. Create a **Realtime Database** (not Firestore); copy the database URL and the full Web app config into `firebase-config.js`.
3. In Realtime Database > Data, import `menu.json` at the **root**. Your data must have a `menu` child.
4. In Realtime Database > Rules, use the contents of `database.rules.json` if this is a public, read-only demo containing no private data. Do not grant public write access. If your database has other paths, merge rules carefully instead of overwriting them.
5. Open the site through an HTTP server (or deploy to GitHub Pages). Module scripts may not load correctly from file://.
6. Change a menu item in the Firebase console. The deployed page should update live without editing HTML.

## Publish GitHub Pages
1. Create a GitHub repository and upload the **contents** of this folder to its root.
2. Go to Settings > Pages > Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
3. Open the published GitHub Pages URL. GitHub Pages deployment and a Firebase database both require your own accounts, so this package isn't yet online.

## Test cases
- Search for `honey`; switch categories; clear search.
- Add/remove items in bag, refresh, and try empty bag.
- Try 0, 1, 6, and 12 database items; remove price, badge, description, or image; set `available: false`.
- Test phone, tablet, desktop. Check browser console for permissions errors.

## Notes
The example menu and prices are fictional. Images are external Unsplash URLs and may not precisely match the supplied mockup; swap in images you have permission to use for the final submission. No orders or payments are processed.

Sources (documentation): https://firebase.google.com/docs/database/web/read-and-write ; https://firebase.google.com/docs/database/security/ ; https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
