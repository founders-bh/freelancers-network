# Architecture

## Stack
- Design: TailwindCSS + DaisyUI
- Frontend: Vike + Vite + Vue (Composition API)
- Backend: Hono/TypeScript on Cloudflare Workers
- Auth: Auth.js (with JWT sessions)
- Database: Cloudflare D1 (with Drizzle ORM)
- Storage: Cloudflare R2
- Cache: Cloudflare KV
- Messaging: Durable Object WebSocket Relay

## Backend Structure
- `src/server/app.ts`: middleware + route composition
- `src/server/routes/*`: domain route modules
- `src/server/middleware/*`: auth, CSRF, rate limiting, security headers
- `src/server/integrations/*`: Tap/Email/SMS/Telegram/storage adapters
- `src/db/schema.ts`: core + supplemental schema model

## Security Baseline
- Zod input validation
- CSRF protection for state-changing endpoints
- Route-level rate limiting
- RBAC and moderator MFA gate
- Tap webhook signature verification

## Payments
Manual escrow flow:
1. Client requests payment
2. Moderator generates Tap payment link
3. Webhook marks escrowed transaction
4. Moderator releases or refunds funds
