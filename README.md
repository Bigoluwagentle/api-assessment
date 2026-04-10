# HNG Stage 0 — Gender Classification API

A simple REST API that integrates with the [Genderize.io](https://genderize.io) API to classify names by gender.

## Endpoint

### `GET /api/classify?name={name}`

Classifies the gender of a given name.

**Query Parameters**

| Parameter | Type   | Required | Description          |
|-----------|--------|----------|----------------------|
| `name`    | string | Yes      | The name to classify |

**Success Response (200)**

```json
{
  "status": "success",
  "data": {
    "name": "john",
    "gender": "male",
    "probability": 0.99,
    "sample_size": 1234,
    "is_confident": true,
    "processed_at": "2026-04-10T12:00:00.000Z"
  }
}
```

**Error Responses**

| Status | Reason |
|--------|--------|
| 400    | Missing or empty `name` parameter |
| 422    | `name` is not a string |
| 500    | Internal server error |
| 502    | Upstream Genderize API failure |

All errors follow the structure:
```json
{ "status": "error", "message": "<error message>" }
```

**Edge Case — No prediction available:**
```json
{ "status": "error", "message": "No prediction available for the provided name" }
```

## Business Logic

- `sample_size` is the Genderize `count` field (renamed)
- `is_confident` = `true` when **both**: `probability >= 0.7` AND `sample_size >= 100`
- `processed_at` is a fresh UTC ISO 8601 timestamp on every request

## Running Locally

```bash
npm install
npm start
```

Server runs on `http://localhost:3000`

## Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **External API**: [Genderize.io](https://genderize.io)