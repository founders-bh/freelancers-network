# Contributing to Freelancers Network

Thank you for contributing to Freelancers Network.

## Requirements
- License all contributions under `AGPL-3.0-only`.
- Use Conventional Commits (e.g. `feat(api): add transaction release route`).
- Keep TypeScript strict-mode clean (`npm run typecheck`).
- Pass lint and tests before opening a pull request.

## Local Setup
1. `npm install`
2. `npm run generate-types`
3. `npm run drizzle:migrate`
4. `npm run dev`

## Pull Requests
- Describe scope and affected API routes.
- Include screenshots for UI changes.
- Include migration notes for schema changes.
- Do not include secrets in code or commits.
