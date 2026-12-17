# Field Desk

Open /intelligence. The Outlook tab displays verified conflict reports. Explore sample data switches to fictional cells kept in memory. Select an area to zoom. Switch back before reviewing live results.

## Reproduce locally

Use Node 22 and MongoDB. Run npm ci in each repository. In the backend folder, set REVIEW_TOKEN in the ignored .env file to a private random value with at least 32 characters. Keep it out of frontend configuration. Run these commands in PowerShell for an isolated local database.

```powershell
$env:MONGO_URI='mongodb://127.0.0.1:27017/wildlifeguard_local'
$env:PORT='3000'
npm start
```

In a second terminal in the frontend folder run npm run dev. Open the printed URL and select Field Desk. The incident API defaults to localhost port 3000 locally. For other hosts, set VITE_INCIDENT_API to the backend origin without a trailing slash before building. Existing catalogue endpoints remain unchanged.

## Demo

1. Show the fictional map, select a cell and explain the 12-week rolling estimate. Return to live data.
2. Submit a fictional observation in the isolated database. Optionally attach a non-sensitive photo and click Detect objects on device. The model downloads from Google Storage on demand. Object labels are untrusted hints and cannot establish misconduct. Without the model, submission still works.
3. Open Review with the private token. Verify, reject or resolve reports. Signing out or switching tabs clears the reviewer session. The queue refreshes every 30 seconds.
4. Three verified conflicts in the same 1° square within 84 days unlock an aggregate. Six across at least three active weeks unlock an estimate. Resolved reports remain in the historical count. Exact positions, images and notes are excluded from public responses.

## Verification

Run npm test -- --run and npm run build in the frontend. Run node --import tsx --test incidents.test.ts in the backend with local MongoDB running. The test uses and cleans up its own randomly named database.

## Boundaries

This is a prototype. The weighted mean predicts report volume. No historical field validation, terrain, weather or seasonal covariates are included. Map tiles come from OpenStreetMap and reflect the viewport. Never use the map as a safety advisory. Before public rollout, configure HTTPS, individual reviewer accounts, retention and abuse controls, and evaluate errors on time-separated local data.
