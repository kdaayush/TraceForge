# TraceForge

API synthetics, uptime monitoring, and incident management platform with Spring Boot and React + Supabase Auth.

## Environment Configuration

Copy `.env.example` to `.env` (never commit `.env`) or export the required variables before running the backend.

### Required Backend Environment Variables

| Variable | Description | Default |
| --- | --- | --- |
| `DB_PASSWORD` | PostgreSQL / Supabase database password for `spring.datasource.password` | _(none — required)_ |
| `SUPABASE_JWT_ISSUER_URI` | Expected `iss` claim for Supabase JWT validation | `https://tbatloqjgvgoymwmnyph.supabase.co/auth/v1` |
| `SUPABASE_JWK_SET_URI` | JWKS endpoint or classpath resource for ES256/RS256 token verification | `classpath:supabase-jwks.json` |
| `CORS_ALLOWED_ORIGIN_PATTERNS` | Comma-separated CORS origin patterns for frontend access | `http://localhost:*,http://127.0.0.1:*` |
| `PORT` | HTTP server port (set automatically by most hosting providers) | `8080` |

### Local Development vs. Production JWKS

- **Local development:** Leave `SUPABASE_JWK_SET_URI` unset (or set to `classpath:supabase-jwks.json`) so the backend loads the bundled public key from `backend/TraceForge/src/main/resources/supabase-jwks.json` without outbound DNS issues.
- **Production:** Set `SUPABASE_JWK_SET_URI=https://tbatloqjgvgoymwmnyph.supabase.co/auth/v1/.well-known/jwks.json` so keys are fetched dynamically from Supabase, and set `CORS_ALLOWED_ORIGIN_PATTERNS` to your deployed frontend origin(s).

### Deployment Checklist

1. **Backend (`backend/TraceForge`):**
   - Build/deploy with `backend/TraceForge/Dockerfile` (or `./gradlew bootJar`).
   - Configure `DB_PASSWORD`, `SUPABASE_JWK_SET_URI`, `CORS_ALLOWED_ORIGIN_PATTERNS`, and `LOG_LEVEL=INFO`.
   - Health check endpoint: `GET /api/v1/public/health` (returns `{"status":"UP"}`).
2. **Frontend (`frontend--`):**
   - Build command: `npm ci && npm run build` (output directory: `dist`).
   - Set `VITE_API_BASE_URL` to your deployed backend `/api/v1` URL, plus `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

### Running Backend Tests

From `backend/TraceForge`:

```powershell
.\gradlew.bat test --console=plain
```
