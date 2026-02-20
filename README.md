# LinkedIn Jobs API

A REST API built with Bun and Hono that searches for company information and active job listings from LinkedIn.

## Features

- Get company information from LinkedIn
- Search active job listings by company name
- RESTful API with JSON responses
- Built with Bun + Hono + TypeScript

## Installation

```bash
bun install
```

## Usage

### Development mode (with hot reload)

```bash
bun run dev
```

### Production mode

```bash
bun run start
```

The server will start on port 3000 (or the port specified in `PORT` environment variable).

## API Endpoints

### Get API Info

```
GET /
```

Returns API information and available endpoints.

### Health Check

```
GET /health
```

Returns server status.

### Get Company Information

```
GET /api/company/:name
```

Returns company information from LinkedIn.

**Example:**
```bash
curl http://localhost:3000/api/company/google
```

**Response:**
```json
{
  "success": true,
  "data": {
    "name": "Google",
    "description": "A problem isn't solved until it's solved for all...",
    "industry": "Software Development",
    "companySize": "10,000+ employees",
    "website": "https://www.linkedin.com/company/google",
    "linkedinUrl": "https://www.linkedin.com/company/google"
  }
}
```

### Get Company Jobs

```
GET /api/company/:name/jobs
```

Returns all active job listings from a specific company.

**Example:**
```bash
curl http://localhost:3000/api/company/google/jobs
```

**Response:**
```json
{
  "success": true,
  "company": {
    "name": "Google",
    "linkedinUrl": "https://www.linkedin.com/company/google"
  },
  "jobs": [
    {
      "id": "1234567890",
      "title": "Software Engineer",
      "company": "Google",
      "location": "Mountain View, CA",
      "link": "https://www.linkedin.com/jobs/view/1234567890",
      "postedAt": "2024-01-15"
    }
  ],
  "count": 1
}
```

## Notes

- This API scrapes LinkedIn's public pages. LinkedIn may rate-limit or block requests.
- For production use, consider implementing:
  - Rate limiting
  - Caching (Redis)
  - Proxy rotation
  - LinkedIn API official integration

## License

MIT
