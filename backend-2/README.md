# AI File Extractor Backend

Node.js + Express backend that accepts **PDF / CSV / XLSX** uploads, sends them to **Gemini** for structured table extraction, stores the original in **Firebase Storage** and the extracted rows in **Firestore**, then serves everything back to a small HTML frontend as a table.

## Architecture

```
Client (public/index.html)
        ↓
Express API (controllers)
        ↓
Service Layer  (file.service → ai.service + firebase.service)
        ↓
Firebase Storage + Firestore  |  Gemini API
```

### Folder layout
```
src/
  controllers/   file.controller.js
  services/      file.service.js | ai.service.js | firebase.service.js
  models/        file.model.js
  routes/        file.routes.js
  middlewares/   upload.middleware.js | error.middleware.js
  utils/         ApiError.js | asyncHandler.js
  config/        firebase.js
  app.js
  server.js
public/          index.html   (demo frontend)
```

## Setup

1. `npm install`
2. Put `serviceAccountKey.json` (Firebase Admin SDK key) in the project root.
3. Fill in `.env`:
   ```
   PORT=5000
   GEMINI_API_KEY=...
   GEMINI_MODEL=gemini-2.5-flash
   FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
   FIREBASE_STORAGE_BUCKET=<your-bucket>.appspot.com
   FIRESTORE_COLLECTION=extracted_files
   MAX_FILE_SIZE_MB=20
   ```
4. `npm run dev` (or `npm start`)
5. Open http://localhost:5000

## REST API

| Method | Path                | Body            | Description                               |
| ------ | ------------------- | --------------- | ----------------------------------------- |
| GET    | `/api/health`       | —               | Health probe                              |
| POST   | `/api/files/upload` | `multipart` `file` | Upload + extract + store                  |
| GET    | `/api/files`        | —               | List all extractions (newest first)       |
| GET    | `/api/files/:id`    | —               | Fetch a single extraction                 |

### Upload response shape
```json
{
  "success": true,
  "data": {
    "id": "firestore-doc-id",
    "fileName": "invoice.pdf",
    "mimeType": "application/pdf",
    "sizeBytes": 12345,
    "kind": "pdf",
    "storage": { "bucket": "...", "objectName": "...", "downloadUrl": "..." },
    "extraction": {
      "title": "...",
      "summary": "...",
      "columns": ["..."],
      "rows": [ { "...": "..." } ],
      "tables": [ { "name": "...", "columns": ["..."], "rows": [] } ]
    }
  }
}
```

## Notes
- PDFs are sent directly to Gemini as `inlineData` (no `pdf-parse` or similar).
- Excel is read with the `xlsx` library and converted to CSV text for Gemini.
- CSV is sent as plain text.
- All errors flow through a single `errorHandler` returning a consistent JSON shape.
- Credentials are loaded from `.env` / `serviceAccountKey.json` — nothing is hardcoded.
