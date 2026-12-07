# Focus Mate Pro V4 - final deployment checklist

## Build on a computer with internet access
1. Extract this ZIP.
2. Open a terminal in the `fmp` folder.
3. Run `npm install`.
4. Run `npm run build`.
5. If successful, deploy the generated `dist` folder to Netlify Drop, or connect the project repository to Netlify/Cloudflare Pages.

## Netlify manual deployment
- Open https://app.netlify.com/drop
- Upload the `dist` folder (not the source ZIP).
- Wait for deployment and copy the HTTPS URL.
- Open that URL in Android Chrome, then choose Install app / Add to Home screen.

## Important limitations
- This project stores study data locally in each browser/device. Sharing the app URL does not share or sync records.
- The project source was patched for focus-interval accounting and PWA cache handling, but this environment could not complete `npm install` or a production build. Run the build step above before publishing.
- Browser-based PWA timers can calculate elapsed wall time after returning to the app, but cannot verify that the user was actually studying while the app was closed.
- Notifications and reminders may be delayed or suppressed by Android battery/background restrictions.
- Historical sessions from older versions do not contain pause interval details. Their previous focused duration is preserved, but exact day-by-day pause allocation cannot be reconstructed.
