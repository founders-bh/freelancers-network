# Deployment

## Prerequisites
- Cloudflare account with Workers, D1, R2, KV, Durable Objects
- Wrangler CLI
- Project secrets configured via `wrangler secret put`

## Local
1. `npm install`
2. `npm run generate-types`
3. `npm run drizzle:migrate`
4. `npm run dev`

## Production
1. Verify lint/typecheck/tests pass.
2. Apply D1 migrations:
   - `wrangler d1 migrations apply DB`
3. Deploy worker:
   - `npm run deploy`

## Required Bindings
- D1: `DB`
- R2: `PORTFOLIO_BUCKET`, `DOCUMENTS_BUCKET`
- KV: `SESSIONS_KV`, `CACHE_KV`, `RATE_LIMIT_KV`
- Durable Object: `CHAT_DO`
