# IBM PBEL Secure Data Pipeline Workstation

A full-stack browser-based demonstration of a secure data pipeline. It includes a frontend dashboard and a Node.js/Express backend.

## What this project demonstrates

- A visual pipeline from ingestion through validation, transformation, and delivery.
- Backend REST APIs for running a pipeline and retrieving its activity.
- Schema checks and required-field validation.
- Data normalization before delivery.
- Basic security middleware: Helmet, CORS configuration, and rate limiting.
- A simulated delivery destination and output preview.

> **Important:** This is an educational local demonstration. It does not connect to IBM Cloud or implement production-grade IAM, TLS termination, encryption-key management, private networking, or audit retention. The IBM service names in the UI describe possible integration points, not deployed services. Do not submit real personal or confidential data.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

1. Extract the project ZIP.
2. Open a terminal in the project folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the backend:

   ```bash
   npm start
   ```

5. Open this URL in your browser:

   `http://localhost:3000`

The backend serves the frontend and API from the same local server.

## Example input

The dashboard includes a sample event. You can also submit your own JSON:

```json
{
  "title": "PBEL class activity",
  "department": "Computer Science",
  "source": "postman-demo",
  "message": "Learning data pipeline concepts"
}
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check server status |
| GET | `/api/activity` | Get recent pipeline activity |
| POST | `/api/pipeline/run` | Validate, transform, and deliver a record |
| GET | `/api/output` | Get the latest delivered records |

### Run the pipeline

Send a `POST` request to `/api/pipeline/run` with `Content-Type: application/json` and a JSON object containing `title`, `department`, and `message`. `source` is optional.

Example using curl:

```bash
curl -X POST http://localhost:3000/api/pipeline/run \
  -H "Content-Type: application/json" \
  -d '{"title":"PBEL class activity","department":"Computer Science","message":"Learning data pipeline concepts"}'
```

## Project structure

```text
ibm-pbel-secure-data-pipeline/
├── README.md
├── package.json
├── .gitignore
├── backend/
│   ├── server.js
│   ├── routes/
│   │   └── pipeline.js
│   └── services/
│       └── pipelineService.js
└── frontend/
    ├── index.html
    ├── styles.css
    └── app.js
```

## Pipeline stages

1. **Ingestion** — receives a JSON record through the backend API.
2. **Validation** — checks required fields and basic data types.
3. **Transformation** — trims text, normalizes the department name, and adds processing metadata.
4. **Delivery** — stores the accepted output in the in-memory demo output store.

## Security notes

- Helmet adds common HTTP security headers.
- The API applies a basic rate limit.
- CORS is restricted to the local origin by default.
- Input is validated on the backend; frontend validation alone is not trusted.
- This sample does not authenticate users. Add authentication and authorization before exposing it beyond a local learning environment.
- Use HTTPS, IBM Cloud IAM, managed secrets, encryption, logging, and retention controls for a real deployment.

## Possible IBM Cloud extensions

The service adapters can later be replaced with actual integrations for IBM Event Streams, Cloud Object Storage, Code Engine, Cloudant, and IBM Cloud IAM. Keep API keys and tokens in environment variables or a secret manager; never commit them to Git.
