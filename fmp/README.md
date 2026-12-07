# Focus Mate Pro
Local-first study tracker (React + TypeScript + Vite, IndexedDB, PWA). No login, no server: each device stores its own data.

## Run / build
    npm install
    npm run dev        # development
    npm run build      # outputs dist/
    npm run preview    # serve dist/ to check the build

## Deploy (you must do this; no URL exists until you do)
- Netlify: drag the `dist` folder onto app.netlify.com/drop, or connect a Git repo (netlify.toml is included).
- Cloudflare Pages: connect a repo, build command `npm run build`, output `dist` (public/_headers is included).
- Vercel: import the repo (vercel.json is included).
Share the HTTPS URL. Every visitor gets private data stored in their own browser.

## Android install
Open the URL in Chrome > menu > Install app / Add to Home screen. Open it once online so files are cached; then it works offline.

## Updating
Rebuild and redeploy. Bump `V` in public/sw.js so old caches are replaced.

## Moving data from the single-file V2 page
V2 > Settings > Show JSON backup > save as .json > V4 Settings > Restore. Backups made by V4 restore the same way.

## Notes
- Study data stays in each browser's IndexedDB. Sharing the public URL shares the app, not private records.
- Stopwatch focus intervals are stored separately, so paused gaps are excluded from daily calendar totals.
- Existing older records without interval detail are split proportionally across their recorded start/end range; exact historical pause timing cannot be reconstructed.
- Reminders/notifications work only while the browser lets the page run; Android may block background alerts.
- Future community features (leaderboards, challenges) need a backend with authentication; none is included and no fake data exists.
- Build and test on a connected computer with `npm install` then `npm run build`. The source ZIP is not itself a hosted website.
