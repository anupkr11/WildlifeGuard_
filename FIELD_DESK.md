# Field Desk

Open /intelligence. The Outlook tab displays verified conflict reports. Explore sample data switches to fictional cells kept in memory. Select an area to zoom. Switch back before reviewing live results.

## Reproduce locally

Use Node 22 and MongoDB. Run npm ci in each repository. In the backend folder, set MONGO_URI and PORT as shown. Provision a named staff account once per database following the backend README. Keep passwords out of frontend configuration. Run these commands in PowerShell for an isolated local database.

```powershell
$env:MONGO_URI='mongodb://127.0.0.1:27017/wildlifeguard_local'
$env:PORT='3000'
npm start
```

In a second terminal in the frontend folder run npm run dev. Open the printed URL and select Field Desk. The incident API defaults to localhost port 3000 locally. For other hosts, set VITE_INCIDENT_API to the backend origin without a trailing slash before building. Existing catalogue endpoints remain unchanged.

## Demo

1. Show the fictional map, select a cell and explain the 12-week rolling estimate. Return to live data.
2. Submit a fictional observation in the isolated database. Optionally attach a non-sensitive photo and click Detect objects on device. The model downloads from Google Storage on demand. Object labels are untrusted hints and cannot establish misconduct. Without the model, submission still works.
3. Open Review with your username and password. Reviewers verify or reject reports. Administrators can also resolve them. Signing out or switching tabs clears the reviewer session. An authenticated event stream announces updates. A 30-second refresh covers interruptions.
4. Three verified conflicts in the same 1° square within 84 days unlock an aggregate. Six across at least three active weeks unlock an estimate. Resolved reports remain in the historical count. Exact positions, images and notes are excluded from public responses.

## Verification

Run npm test -- --run and npm run build in the frontend. Run node --import tsx --test incidents.test.ts in the backend with local MongoDB running. The test uses and cleans up its own randomly named database.

## Boundaries

This is a prototype. A weighted mean estimates report volume for sparse areas. Eligible areas also evaluate a seasonal model with lagged weather. The separate NYC response benchmark is not field validation for local conflicts. Map tiles come from OpenStreetMap and reflect the viewport. Never use the map as a safety advisory. Before public rollout, configure HTTPS, retention and abuse controls, and evaluate errors on time-separated local data.

## Satellite forest change

Open /intelligence#forest. Each fixed 640 × 384 window covers 0.16° longitude and 0.096° latitude. Coordinates are shown under Method and included in CSV exports. These samples do not describe entire administrative regions.

The browser reads two aligned byte planes, canopy percentage in 2000 and first recorded loss year (1–25, or zero for no loss). It weights each qualifying pixel by its WGS84 area at row centre. Gross loss divided by baseline area is the selected percentage. The default minimum canopy is 30%. Changing the year range affects the loss overlay, chart highlights, metrics and export. The composite dates remain fixed. No net change, cause, regrowth or legal status is inferred. Review thresholds are local UI alerts.

Reproduce from the frontend root with Python 3.11, rasterio, Pillow and NumPy installed. Run python scripts/forest.py. The extractor reads selected strips of [Hansen et al., UMD GLAD Global Forest Change v1.13](https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/download.html) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It caches raw NumPy arrays locally, crops and repacks the two data layers, and applies a shared percentile stretch per pair of composites using SWIR1, near infrared and red. Use a fresh cache if changing windows. No Python service or paid inference is required at runtime.

Run npm test -- --run to check the three packaged windows and calculation edge cases.
