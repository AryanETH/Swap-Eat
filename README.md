# Swap Eat

Static web app in dist. Deploy firestore.rules before updating the website.

## Preview sync (Emergent)

The site runs from this repo's `dist/` folder. Edits made to `dist/` in the Emergent
preview go live immediately and are committed and pushed back to this repo
automatically every 15 minutes (and can be pushed on demand via the app's
`/api/cron/sync-repo` endpoint).
