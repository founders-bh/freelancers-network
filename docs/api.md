# API Reference (Phase 1)

All routes are served under `/api`.

## Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/verify-email`
- `POST /api/auth/verify-phone`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/auth/session`
- `POST /api/auth/mfa/setup`
- `POST /api/auth/mfa/verify`

## User and Profiles
- `GET /api/users/:id`
- `PUT /api/users/:id`
- `POST /api/users/:id/avatar`
- `DELETE /api/users/:id`

- `GET /api/creators`
- `GET /api/creators/:id`
- `PUT /api/creators/:id`
- `POST /api/creators/:id/portfolio`
- `DELETE /api/creators/:id/portfolio/:itemId`
- `GET /api/creators/:id/projects`
- `GET /api/creators/:id/reviews`
- `GET /api/creators/:id/earnings`
- `POST /api/creators/:id/withdraw`

- `GET /api/sellers`
- `GET /api/sellers/:id`
- `PUT /api/sellers/:id`
- `GET /api/sellers/:id/matches`
- `GET /api/sellers/:id/commissions`
- `GET /api/sellers/:id/analytics`

## Marketplace and Matching
- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:id`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- `POST /api/projects/:id/apply`
- `GET /api/projects/:id/applicants`

- `POST /api/matches`
- `GET /api/matches/:id`
- `PUT /api/matches/:id/status`
- `GET /api/matches/seller/:sellerId`

## Payments
- `POST /api/transactions/request-payment`
- `POST /api/transactions/process`
- `GET /api/transactions/:id`
- `POST /api/transactions/:id/release`
- `POST /api/transactions/:id/refund`
- `GET /api/transactions/user/:userId`

## Reviews, Messaging, Applications
- `POST /api/reviews`
- `GET /api/reviews/project/:projectId`
- `GET /api/reviews/user/:userId`
- `PUT /api/reviews/:id/response`

- `GET /api/messages/conversations`
- `GET /api/messages/conversation/:conversationId`
- `POST /api/messages`
- `PUT /api/messages/:id/read`
- `GET /api/messages/unread-count`
- `GET /api/messages/ws/:conversationId`

- `POST /api/applications`
- `GET /api/applications/:id`
- `PUT /api/applications/:id`
- `GET /api/applications/pending`
- `POST /api/applications/:id/schedule-interview`
- `POST /api/applications/:id/approve`
- `POST /api/applications/:id/reject`

## Disputes, Notifications, Admin, Webhooks
- `POST /api/disputes`
- `GET /api/disputes/:id`
- `PUT /api/disputes/:id`
- `GET /api/disputes/moderator/queue`
- `POST /api/disputes/:id/resolve`

- `GET /api/notifications`
- `PUT /api/notifications/:id/read`
- `PUT /api/notifications/read-all`
- `DELETE /api/notifications/:id`

- `GET /api/admin/dashboard`
- `GET /api/admin/users`
- `PUT /api/admin/users/:id/status`
- `GET /api/admin/reports`
- `GET /api/admin/analytics`

- `POST /api/webhooks/tap-payments`
