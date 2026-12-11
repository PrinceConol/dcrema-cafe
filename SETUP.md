# D'Crema Cafe: go-live setup (about 10 minutes)

## Files
```
index.html            page shell
config.js             EDIT THIS: Firebase keys + café name
css/styles.css        all styling
js/app.js             entry point, live listeners
js/state.js           shared state and helpers
js/views.js           the four tab screens
js/dialogs.js         customize-item and checkout pop-ups
js/events.js          taps, forms, field changes
js/data.js            Firestore reads/writes and sign-in
js/firebase.js        Firebase setup (only file that imports the SDK)
sw.js                 offline cache
manifest.webmanifest  makes it installable
icons/                logo.png (header) and app icons
firestore.rules       paste into Firebase console
```

## Steps
1. console.firebase.google.com > Add project (free Spark plan is fine).
2. Build > Firestore Database > Create database (production mode, nearby region).
3. Build > Authentication > Get started. Enable **Anonymous** and **Email/Password**.
4. Authentication > Users > Add user: the owner/barista login (e.g. owner@yourcafe.com).
5. Authentication > Settings > Authorized domains > Add `yourusername.github.io`.
6. Firestore > Rules: paste `firestore.rules`, replace `owner@example.com` with the staff email(s), Publish.
7. Project settings > Your apps > Web (</>) > register app. Copy the config into `config.js`.
8. Upload everything (keep the folders) to the root of your GitHub repo. Settings > Pages > Deploy from branch `main` / root.
9. Open the live link, Marketing tab, sign in, tap "Load sample menu" or add the real items.

Updating later: if the app looks stale after an upload, bump the cache name in `sw.js` (dcrema-v1 to dcrema-v2).
