# Security Policy

## Supported Branch
- `main`

## Reporting a Vulnerability
- Email: `help@founders.bh`
- Include reproduction steps, impact, and suggested remediation.
- Do not open public issues for sensitive vulnerabilities.

## Response Targets
- Initial acknowledgment: 72 hours
- Triage decision: 7 days
- Patch timeline: based on severity and exploitability

## Security Controls
- Input validation with Zod
- RBAC enforcement
- CSRF protection on state-changing routes
- Rate limiting on all API routes
- Signed webhook verification
