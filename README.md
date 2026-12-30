# Streamify API

Backend for [Streamify](https://github.com/kenenisa-kg7/streamify), a student movie and TV discovery project. It handles accounts, profiles, saved lists, watch history and the AI features. Movie data comes from the frontend, which calls TMDB directly.

## Tech

- Node.js, Express, TypeScript
- Prisma ORM with PostgreSQL (hosted on Neon)
- JWT authentication
- Google Gemini API for movie recommendations and the chatbot
- Docker, deployed on Render

## API routes

| Route | Purpose |
| --- | --- |
| `GET /health` | Health check |
| `/api/auth` | Register and log in |
| `/api/profiles` | Up to 5 profiles per account |
| `/api/watchlist` | My List, per profile |
| `/api/favorites` | Favorites, per profile |
| `/api/watch-history` | Continue watching, per profile |
| `/api/recommendations` | Recommendations and AI picks |
| `/api/chat` | Movie chatbot |

## Security

- `helmet` sets secure HTTP headers
- CORS only allows the frontend URL (`CLIENT_URL`)
- Rate limiting on the auth routes (20 failed attempts per 15 minutes)
- Request body limited to 10 KB
- The server refuses to start if a required environment variable is missing
- Server errors return a generic message; details stay in the logs

## Environment variables

Create a `.env` file (never commit it):

```
DATABASE_URL=
JWT_SECRET=
CLIENT_URL=http://localhost:3000
GEMINI_API_KEY=
GEMINI_MODEL=        # optional, to choose a different Gemini model
PORT=5000            # optional
```

`DATABASE_URL`, `JWT_SECRET` and `CLIENT_URL` are required.

## Run locally

```bash
npm install
npx prisma generate
npm run dev
```

## Run with Docker

Requires Docker Desktop and the `.env` file above.

```bash
docker compose up --build
```

The API runs at http://localhost:5000 (health check at `/health`). The database is hosted on Neon, so only the API runs in the container. The image uses a multi-stage build and runs as a non-root user.

## Notes

This is a learning project. The AI features call a free-tier model, so they can be slow or unavailable when the model is busy. The app keeps working without them.