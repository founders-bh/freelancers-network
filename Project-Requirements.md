# Freelancers Network - Project Requirements Reference
**Version:** 1.0  
**Date:** February 7, 2026  
**Organization:** Freelance Founders for Business Systems  
**Domain:** https://freelancers.network  
**License:** AGPL-3.0-only  
**Location:** Kingdom of Bahrain

---

## Project Overview

### Mission
Create a self-sustainable, not-for-profit, open-source freelancing platform that introduces sellers (salespersons) who connect clients with creators for commission-based compensation. The platform operates on corporate and government sponsorships rather than transaction commissions.

### Unique Value Proposition
- **Zero Platform Fees**: No commissions collected by the network from creators
- **Seller-Creator Model**: Salespersons bring clients to creators and earn direct commissions (10-20%)
- **Sponsorship-Driven**: Funded by corporate and government sponsors only
- **Open Source**: Complete transparency under AGPL-3.0 license
- **GCC-First**: Initial focus on Gulf region talent with worldwide clients

### Core Principles
- KISS Principle (Keep It Simple, Stupid)
- FOSS Movement alignment
- DevOps best practices
- ESG Framework compliance
- Open Organization Definition adherence

---

## User Types & Roles

### 1. Clients (Service Buyers)
**Scope:** Worldwide acceptance from Day 1

**Capabilities:**
- Browse creator portfolios and services
- Post project requests with requirements and budget
- Review seller-referred creator matches
- Communicate directly with creators and sellers
- Make payments via Tap Payments integration
- Manage escrow for projects
- Rate and review completed projects
- View project history and invoices

**Profile Requirements:**
- Full name and organization (optional)
- Email address and phone number
- Location/timezone
- Business type (individual, startup, SME, enterprise)
- Industry sector
- Payment method verification

### 2. Creators (Service Providers)
**Scope:** GCC states only (Bahrain, Saudi Arabia, UAE, Kuwait, Oman, Qatar) - Phase 1

**Categories (Phase 1 Only):**
1. **Application Creators**
   - Web development (frontend, backend, full-stack)
   - Mobile development (iOS, Android, cross-platform)
   - API development and integration
   - Database design and optimization
   - System architecture

2. **Multimedia Creators**
   - Graphic design (logos, branding, UI/UX)
   - Video editing and production
   - Animation (2D, 3D, motion graphics)
   - Photo editing and retouching
   - Audio production

**Capabilities:**
- Create detailed profiles with portfolio
- List services with pricing (hourly or fixed)
- Showcase previous work and testimonials
- Accept/decline project proposals
- Communicate with clients and sellers
- Receive 100% of project payment (minus seller commission)
- Manage seller relationships and commissions
- Track earnings and project history
- Withdraw funds to bank account

**Profile Requirements:**
- Full name and professional title
- Email, phone, and location (GCC country)
- Category and specializations
- Portfolio (minimum 3 work samples)
- Skills and expertise tags
- Hourly/project rates
- Availability status
- Years of experience
- Education and certifications
- Languages spoken
- Bank account details for withdrawals

**Onboarding Process:**
- Submit application with portfolio
- Moderator review (2-3 business days)
- Scheduled video interview (30 minutes)
- Skill verification and background check
- Approval or rejection with feedback
- Profile activation upon approval

### 3. Sellers (Salespersons/Matchmakers)
**Scope:** GCC states only - Phase 1

**Capabilities:**
- Prospect and acquire clients
- Understand client project requirements
- Match clients with appropriate creators
- Facilitate introductions and negotiations
- Track client relationships in CRM dashboard
- Earn commissions directly from creators (10-20% standard)
- Monitor project progress and satisfaction
- Build repeat client relationships
- Access seller training resources
- View earnings and commission history

**Profile Requirements:**
- Full name and professional background
- Email, phone, and location (GCC country)
- Sales experience and track record
- Industry expertise areas
- Target client segments
- LinkedIn profile
- References (optional)
- Bank account details for commission payments

**Onboarding Process:**
- Submit application with sales background
- Moderator review
- Video interview (30-45 minutes) covering:
  - Sales experience
  - Understanding of freelancing marketplace
  - Client acquisition strategies
  - Communication skills
- Approval or rejection with feedback
- Seller training program completion
- Profile activation

**Commission Model:**
- Negotiated directly between seller and creator
- Industry standard: 10-20% of project value
- Paid by creator after receiving client payment
- Platform does not take any portion
- Transparent tracking in platform

### 4. Moderators (Platform Administrators)
**Scope:** FFBS team members and trusted community members

**Responsibilities:**
- Review creator and seller applications
- Conduct video interviews via Zoom/Google Meet
- Verify credentials, portfolios, and backgrounds
- Approve or reject applications with feedback
- Monitor platform activity and quality
- Handle disputes and mediation
- Manage user reports and violations
- Oversee sponsorship relationships
- Engage with Telegram community
- Create platform announcements and updates
- Generate reports for sponsors
- Ensure compliance with policies

**Admin Dashboard Features:**
- Application queue with filtering
- Interview scheduling calendar
- User management (suspend, ban, reinstate)
- Dispute resolution workflow
- Analytics and reporting
- Sponsorship management
- Content moderation tools
- Communication templates
- Audit logs and activity tracking

---

## Technical Stack

### Frontend Framework
**Vike (v0.4+)**
- Full-stack React/Vue/Solid framework
- Server-side rendering (SSR) and static site generation (SSG)
- File-based routing
- Built on Vite for fast HMR and builds
- Cloudflare Workers integration

**Vue 3 (v3.4+)**
- Composition API primary approach
- TypeScript support throughout
- Component-based architecture
- Reactive state management with Pinia
- Vue Router for client-side navigation

**Vite (v5.0+)**
- Lightning-fast development server
- Hot Module Replacement (HMR)
- Optimized production builds
- Plugin ecosystem integration
- Asset optimization

### UI Framework & Styling
**TailwindCSS (v3.4+)**
- Utility-first CSS framework
- Custom configuration for brand colors
- Responsive design utilities
- Dark mode support (future)
- JIT compiler for optimal bundle size

**DaisyUI (v4.0+)**
- Pre-built Tailwind component library
- Customizable themes
- Accessibility-first components
- Responsive by default
- Form, modal, card, navigation components

### Backend & Infrastructure
**Hono Server (v4.0+)**
- Ultra-lightweight web framework
- TypeScript-first design
- Middleware support
- RESTful API routing
- WebSocket support for real-time features

**Cloudflare Workers**
- Serverless edge computing platform
- Global CDN distribution (300+ locations)
- Zero cold starts
- Automatic scaling
- Pay-per-request pricing

**Cloudflare D1**
- Serverless SQLite database
- SQL-based queries
- Low-latency reads globally
- Automatic backups
- Migration tooling

**Cloudflare R2**
- S3-compatible object storage
- Zero egress fees
- High-performance file storage
- Portfolio images, videos, documents
- CDN integration

**Cloudflare KV**
- Global key-value store
- Sub-millisecond reads
- Session management
- Cache layer
- Feature flags

### Authentication & Security
**AuthJS (v5.0+) - formerly NextAuth.js**
- Secure authentication flows
- OAuth provider support (Google, LinkedIn, GitHub)
- Email/password authentication
- JWT session management
- CSRF protection
- Role-based access control (RBAC)

**Security Requirements:**
- Multi-factor authentication (MFA) optional for all users, required for moderators
- End-to-end encryption for direct messages
- Rate limiting on all API endpoints
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CORS configuration
- Content Security Policy headers
- Regular security audits

### Payment Integration
**Tap Payments GoSell API**
- Documentation: https://developers.tap.company/
- Integration approach: Manual payment requests (no automatic split-payments)
- Payment request workflow through moderators
- Supported currencies: KWD, SAR, AED, BHD, OMR, QAR, USD, EUR
- Payment methods: Credit/debit cards, Apple Pay, Google Pay, local payment methods

**Payment Flow:**
1. Client posts project and agrees on terms with creator
2. Client initiates payment through Tap Payments
3. Funds held in platform escrow (Tap Payments)
4. Creator delivers work
5. Client approves delivery
6. Moderator processes manual payment release
7. Funds transferred to creator's account
8. Creator pays seller commission separately (off-platform or via platform transfer)

**Escrow Management:**
- Milestone-based releases supported
- Dispute handling with refund options
- Automated payment reminders
- Transaction history and receipts
- Tax documentation generation

### Development & Operations
**Version Control & CI/CD:**
- **GitHub**: Public repository (AGPL-3.0 compliance)
- **GitHub Actions**: Automated testing and deployment
- **Conventional Commits**: Standardized commit messages
- **Semantic Versioning**: Release management

**Deployment:**
- **Wrangler CLI**: Cloudflare Workers deployment tool
- **Preview Deployments**: Automatic for pull requests
- **Production Deployment**: Main branch auto-deploy
- **Rollback Strategy**: Version tagging and instant rollback

**Testing:**
- **Vitest**: Unit and integration testing
- **Playwright**: End-to-end testing
- **Testing Library**: Component testing
- **Minimum Coverage**: 80% for critical paths

**Monitoring & Observability:**
- **Sentry**: Error tracking and performance monitoring
- **Cloudflare Analytics**: Privacy-first web analytics
- **Uptime Monitoring**: Third-party service (UptimeRobot or similar)
- **Custom Dashboards**: Grafana for business metrics

**Code Quality:**
- **ESLint**: JavaScript/TypeScript linting
- **Prettier**: Code formatting
- **TypeScript**: Strict mode enabled
- **Husky**: Git hooks for pre-commit checks
- **Lint-staged**: Run linters on staged files

---

## Core Features & Requirements

### Phase 1: MVP (Months 1-4)

#### User Management
- **Registration System**
  - Multi-step registration forms for each user type
  - Email verification required
  - Phone number verification (SMS OTP)
  - Terms of service and privacy policy acceptance
  - GDPR/data privacy compliance

- **Authentication**
  - Email/password login
  - OAuth providers (Google, LinkedIn)
  - "Remember me" functionality
  - Password reset flow
  - Account recovery options

- **Profile Management**
  - Creator: Portfolio upload (images, videos, PDFs), skill tags, pricing, availability
  - Seller: Experience, references, target industries
  - Client: Company info, payment methods, project history
  - Moderator: Admin permissions, activity logs

#### Application & Vetting System
- **Creator Application**
  - Portfolio submission (min 3 samples)
  - Skill assessment questionnaire
  - Experience verification
  - Category selection (Application or Multimedia)
  - Availability scheduling for interview

- **Seller Application**
  - Sales background submission
  - Client acquisition strategy description
  - References and LinkedIn profile
  - Industry expertise selection
  - Interview scheduling

- **Moderator Review Dashboard**
  - Application queue with filters (pending, approved, rejected)
  - Application details view
  - Portfolio/background review interface
  - Interview notes and scoring
  - Approval/rejection workflow with feedback templates
  - Video interview integration (Zoom/Google Meet links)

- **Video Interview System**
  - Calendar integration for scheduling
  - Email reminders (24hr, 1hr before)
  - Interview guidelines and questions template
  - Recording capability (with consent)
  - Scoring rubric for consistency

#### Project Marketplace
- **Project Posting (Clients)**
  - Project title, description, requirements
  - Category selection (Application or Multimedia)
  - Budget range (fixed price or hourly)
  - Timeline and deadline
  - Attachments (briefs, references, assets)
  - Preferred communication method
  - Draft saving functionality

- **Project Discovery (Creators)**
  - Browse all open projects
  - Filter by category, budget, timeline
  - Search by keywords
  - Saved projects/watchlist
  - Project recommendations based on skills

- **Seller Matching Dashboard**
  - View all active clients and creators
  - Match clients with suitable creators
  - Send introduction messages
  - Track match status (pending, accepted, rejected, in progress, completed)
  - Commission negotiation interface
  - Performance analytics (conversion rates, earnings)

#### Communication System
- **Direct Messaging**
  - Real-time chat using WebSockets
  - One-on-one conversations (client-creator, client-seller, seller-creator)
  - Message threading
  - File sharing (images, documents up to 10MB)
  - Read receipts
  - Message search and filtering
  - Notification badges

- **Notifications**
  - In-app notification center
  - Email notifications (configurable)
  - Push notifications (future - PWA)
  - Notification types:
    - New project matches
    - Messages received
    - Payment updates
    - Application status changes
    - System announcements

#### Payment & Escrow System
- **Manual Payment Request Workflow**
  - Client initiates payment request to moderator
  - Moderator reviews project agreement
  - Moderator generates Tap Payments link
  - Client completes payment via Tap
  - Funds held in escrow
  - Milestone tracking (optional)
  - Delivery confirmation from client
  - Moderator releases payment to creator
  - Creator receives notification and funds

- **Transaction Management**
  - Transaction history for all parties
  - Invoice generation (PDF)
  - Receipt generation
  - Refund processing (dispute resolution)
  - Payment status tracking
  - Currency conversion (if applicable)

- **Withdrawal System (Creators)**
  - Minimum withdrawal threshold ($50)
  - Bank account verification
  - Withdrawal requests to moderators
  - Processing time (3-5 business days)
  - Transaction fees transparency
  - Withdrawal history

#### Rating & Review System
- **Post-Project Reviews**
  - 5-star rating system
  - Written review (optional, 500 char max)
  - Rating categories:
    - Communication
    - Quality of work
    - Timeliness
    - Professionalism
  - Review submission after project completion
  - Review moderation (prevent abuse)
  - Response to reviews (optional)

- **Reputation Display**
  - Average rating on profiles
  - Total number of reviews
  - Recent reviews highlighted
  - Badges for top performers (5-star, 10+ projects, etc.)
  - Client/creator rating visible to all

#### Community Integration
- **Telegram Group**
  - Link from platform to Telegram group
  - Automatic member verification (link user account to Telegram)
  - Community guidelines posted
  - Moderator presence in group
  - Weekly updates and announcements
  - Event notifications

### Phase 2: Enhancement (Months 5-8)

#### Advanced Search & Discovery
- **Creator Discovery**
  - Advanced filters (location, price range, rating, availability)
  - Sort by: rating, price, experience, recent activity
  - Search autocomplete
  - Faceted search
  - "Featured creators" section (sponsored)

- **Project Search**
  - Full-text search across projects
  - Filter by date posted, budget, status
  - Save search criteria
  - Email alerts for new matching projects

#### Automated Escrow Management
- **Smart Escrow**
  - Automatic fund release based on conditions (optional)
  - Multi-milestone projects
  - Percentage-based milestone releases
  - Auto-reminders for delivery and approval
  - Dispute flag raising by either party

#### Dispute Resolution System
- **Dispute Workflow**
  - Dispute initiation by client or creator
  - Evidence submission (messages, files, screenshots)
  - Moderator assignment
  - Mediation process with notes
  - Resolution options: refund, partial refund, release to creator
  - Decision logging and transparency
  - Appeal process (limited)

#### Analytics Dashboards
- **Creator Dashboard**
  - Earnings overview (daily, weekly, monthly)
  - Project completion rate
  - Average rating and reviews
  - Profile views and engagement
  - Top-performing services
  - Commission paid to sellers

- **Seller Dashboard**
  - Total commissions earned
  - Active clients and projects
  - Conversion rates (matches to completed projects)
  - Top-performing creators in network
  - Client satisfaction scores
  - Monthly performance trends

- **Client Dashboard**
  - Total projects posted and completed
  - Total spend
  - Favorite creators
  - Project history timeline
  - Average project duration
  - Saved searches and recommendations

- **Moderator Dashboard**
  - Platform health metrics (active users, projects, transactions)
  - Application queue status
  - Dispute resolution queue
  - User reports and moderation actions
  - Revenue and sponsorship tracking
  - Community engagement metrics

#### Mobile Optimization
- **Progressive Web App (PWA)**
  - Installable on mobile devices
  - Offline functionality (basic browsing)
  - App-like experience
  - Push notifications support
  - Home screen icon
  - Fast loading (Lighthouse score 90+)

#### Multi-Language Support
- **Internationalization (i18n)**
  - English (default)
  - Arabic (RTL support) - Priority
  - Language switcher in header
  - Translated content for all UI elements
  - User-generated content remains in original language
  - Date/time localization
  - Currency formatting

### Phase 3: Scale (Months 9-12)

#### AI-Powered Features
- **Smart Matching Algorithm**
  - ML-based creator recommendations for projects
  - Skill matching based on project requirements
  - Historical performance weighting
  - Availability and workload balancing
  - Price optimization suggestions

- **Chatbot Support**
  - AI assistant for common questions
  - Onboarding guidance
  - Platform navigation help
  - Escalation to human moderators

#### Video Conferencing Integration
- **Built-in Video Calls**
  - Integration with Jitsi Meet or Daily.co
  - Schedule video calls between clients and creators
  - Call recording (with consent)
  - Screen sharing
  - Call history and notes

#### Contract Generation Tools
- **Smart Contracts**
  - Template library (service agreements, NDAs)
  - Auto-populate with project details
  - E-signature integration (DocuSign or similar)
  - Version control
  - Legal compliance (per GCC country)

#### Automated Invoicing
- **Invoice Management**
  - Auto-generate invoices on payment
  - Customizable invoice templates
  - Tax calculation (VAT in GCC)
  - Multi-currency support
  - Recurring invoices for retainer projects

#### Seller Performance Tracking
- **Advanced Seller Analytics**
  - Lead-to-conversion funnel
  - Average deal size
  - Client retention rate
  - Creator network performance
  - Commission trends
  - Leaderboard and competitions

#### Creator Skill Verification
- **Verification Badges**
  - Skill tests and assessments
  - Portfolio verification (proof of work)
  - Client testimonial verification
  - Identity verification (KYC)
  - Education credentials
  - Certification uploads

#### Sponsor Reporting Tools
- **Sponsor Dashboard**
  - Platform usage statistics
  - Social impact metrics (jobs created, earnings distributed)
  - Sponsor brand visibility analytics
  - Community growth charts
  - Download branded reports (PDF)

#### Mobile Apps (Native)
- **iOS and Android Apps**
  - Built with Capacitor or React Native
  - Native push notifications
  - Camera integration for portfolio uploads
  - Biometric authentication
  - Offline mode improvements
  - App Store and Google Play deployment

---

## Database Schema (Cloudflare D1)

### Core Tables

#### users
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  email_verified INTEGER DEFAULT 0,
  phone TEXT,
  phone_verified INTEGER DEFAULT 0,
  password_hash TEXT,
  user_type TEXT NOT NULL CHECK(user_type IN ('client', 'creator', 'seller', 'moderator')),
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'active', 'suspended', 'banned')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  last_login INTEGER
);
```

#### creator_profiles
```sql
CREATE TABLE creator_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  full_name TEXT NOT NULL,
  professional_title TEXT,
  category TEXT NOT NULL CHECK(category IN ('application', 'multimedia')),
  specializations TEXT, -- JSON array
  bio TEXT,
  location TEXT NOT NULL,
  country_code TEXT NOT NULL,
  hourly_rate REAL,
  years_experience INTEGER,
  languages TEXT, -- JSON array
  availability_status TEXT DEFAULT 'available' CHECK(availability_status IN ('available', 'busy', 'unavailable')),
  portfolio_url TEXT,
  linkedin_url TEXT,
  github_url TEXT,
  website_url TEXT,
  average_rating REAL DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  total_projects INTEGER DEFAULT 0,
  total_earnings REAL DEFAULT 0,
  bank_account_verified INTEGER DEFAULT 0,
  application_status TEXT DEFAULT 'pending' CHECK(application_status IN ('pending', 'approved', 'rejected')),
  application_date INTEGER,
  approval_date INTEGER,
  rejection_reason TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

#### seller_profiles
```sql
CREATE TABLE seller_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  full_name TEXT NOT NULL,
  bio TEXT,
  location TEXT NOT NULL,
  country_code TEXT NOT NULL,
  sales_experience_years INTEGER,
  industry_expertise TEXT, -- JSON array
  target_segments TEXT, -- JSON array
  linkedin_url TEXT,
  total_commissions REAL DEFAULT 0,
  total_matches INTEGER DEFAULT 0,
  successful_projects INTEGER DEFAULT 0,
  conversion_rate REAL DEFAULT 0,
  average_commission_rate REAL,
  application_status TEXT DEFAULT 'pending' CHECK(application_status IN ('pending', 'approved', 'rejected')),
  application_date INTEGER,
  approval_date INTEGER,
  rejection_reason TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

#### client_profiles
```sql
CREATE TABLE client_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  full_name TEXT NOT NULL,
  company_name TEXT,
  business_type TEXT,
  industry TEXT,
  location TEXT,
  timezone TEXT,
  total_projects INTEGER DEFAULT 0,
  total_spent REAL DEFAULT 0,
  average_rating REAL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

#### projects
```sql
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK(category IN ('application', 'multimedia')),
  budget_type TEXT CHECK(budget_type IN ('fixed', 'hourly')),
  budget_min REAL,
  budget_max REAL,
  timeline_days INTEGER,
  deadline INTEGER,
  status TEXT DEFAULT 'open' CHECK(status IN ('draft', 'open', 'in_progress', 'completed', 'cancelled', 'disputed')),
  assigned_creator_id TEXT REFERENCES users(id),
  matched_by_seller_id TEXT REFERENCES users(id),
  attachments TEXT, -- JSON array of R2 URLs
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  started_at INTEGER,
  completed_at INTEGER
);
```

#### matches
```sql
CREATE TABLE matches (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id),
  seller_id TEXT NOT NULL REFERENCES users(id),
  creator_id TEXT NOT NULL REFERENCES users(id),
  client_id TEXT NOT NULL REFERENCES users(id),
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected', 'in_progress', 'completed')),
  proposed_commission_rate REAL,
  notes TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

#### transactions
```sql
CREATE TABLE transactions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id),
  client_id TEXT NOT NULL REFERENCES users(id),
  creator_id TEXT NOT NULL REFERENCES users(id),
  amount REAL NOT NULL,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'escrowed', 'released', 'refunded')),
  tap_charge_id TEXT,
  payment_method TEXT,
  milestone_number INTEGER,
  total_milestones INTEGER,
  seller_commission REAL,
  seller_id TEXT REFERENCES users(id),
  moderator_id TEXT REFERENCES users(id),
  notes TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  released_at INTEGER
);
```

#### reviews
```sql
CREATE TABLE reviews (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id),
  reviewer_id TEXT NOT NULL REFERENCES users(id),
  reviewee_id TEXT NOT NULL REFERENCES users(id),
  reviewer_type TEXT CHECK(reviewer_type IN ('client', 'creator')),
  rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
  communication_rating INTEGER CHECK(communication_rating >= 1 AND communication_rating <= 5),
  quality_rating INTEGER CHECK(quality_rating >= 1 AND quality_rating <= 5),
  timeliness_rating INTEGER CHECK(timeliness_rating >= 1 AND timeliness_rating <= 5),
  professionalism_rating INTEGER CHECK(professionalism_rating >= 1 AND professionalism_rating <= 5),
  comment TEXT,
  response TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

#### messages
```sql
CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  sender_id TEXT NOT NULL REFERENCES users(id),
  receiver_id TEXT NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  attachments TEXT, -- JSON array
  read INTEGER DEFAULT 0,
  read_at INTEGER,
  created_at INTEGER NOT NULL
);
```

#### applications
```sql
CREATE TABLE applications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  user_type TEXT NOT NULL CHECK(user_type IN ('creator', 'seller')),
  portfolio_urls TEXT, -- JSON array (creators)
  work_samples TEXT, -- JSON array (creators)
  skills TEXT, -- JSON array (creators)
  sales_background TEXT, -- TEXT (sellers)
  references TEXT, -- JSON array (sellers)
  questionnaire_responses TEXT, -- JSON object
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'under_review', 'interview_scheduled', 'approved', 'rejected')),
  interview_scheduled_at INTEGER,
  interview_notes TEXT,
  reviewed_by TEXT REFERENCES users(id),
  review_notes TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

#### disputes
```sql
CREATE TABLE disputes (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id),
  transaction_id TEXT REFERENCES transactions(id),
  raised_by TEXT NOT NULL REFERENCES users(id),
  against_user TEXT NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  description TEXT NOT NULL,
  evidence TEXT, -- JSON array of file URLs
  status TEXT DEFAULT 'open' CHECK(status IN ('open', 'under_review', 'resolved', 'closed')),
  assigned_moderator TEXT REFERENCES users(id),
  resolution TEXT,
  resolution_notes TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  resolved_at INTEGER
);
```

#### notifications
```sql
CREATE TABLE notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  read INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL
);
```

---

## API Routes Structure

### Authentication Routes
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/verify-email` - Email verification
- `POST /api/auth/verify-phone` - Phone verification (SMS OTP)
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password` - Password reset confirmation
- `GET /api/auth/session` - Get current session

### User Profile Routes
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `POST /api/users/:id/avatar` - Upload avatar
- `DELETE /api/users/:id` - Delete account

### Creator Routes
- `GET /api/creators` - List all creators (paginated, filtered)
- `GET /api/creators/:id` - Get creator profile
- `PUT /api/creators/:id` - Update creator profile
- `POST /api/creators/:id/portfolio` - Add portfolio item
- `DELETE /api/creators/:id/portfolio/:itemId` - Remove portfolio item
- `GET /api/creators/:id/projects` - Get creator's projects
- `GET /api/creators/:id/reviews` - Get creator's reviews
- `GET /api/creators/:id/earnings` - Get creator's earnings
- `POST /api/creators/:id/withdraw` - Request withdrawal

### Seller Routes
- `GET /api/sellers` - List all sellers
- `GET /api/sellers/:id` - Get seller profile
- `PUT /api/sellers/:id` - Update seller profile
- `GET /api/sellers/:id/matches` - Get seller's matches
- `GET /api/sellers/:id/commissions` - Get seller's commissions
- `GET /api/sellers/:id/analytics` - Get seller analytics

### Project Routes
- `GET /api/projects` - List all projects (filtered)
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/apply` - Creator applies to project
- `GET /api/projects/:id/applicants` - Get project applicants

### Match Routes
- `POST /api/matches` - Seller creates match
- `GET /api/matches/:id` - Get match details
- `PUT /api/matches/:id/status` - Update match status (accept/reject)
- `GET /api/matches/seller/:sellerId` - Get seller's matches

### Transaction Routes
- `POST /api/transactions/request-payment` - Client requests payment
- `POST /api/transactions/process` - Moderator processes payment
- `GET /api/transactions/:id` - Get transaction details
- `POST /api/transactions/:id/release` - Moderator releases payment
- `POST /api/transactions/:id/refund` - Moderator processes refund
- `GET /api/transactions/user/:userId` - Get user's transactions

### Review Routes
- `POST /api/reviews` - Submit review
- `GET /api/reviews/project/:projectId` - Get project reviews
- `GET /api/reviews/user/:userId` - Get user's reviews
- `PUT /api/reviews/:id/response` - Respond to review

### Message Routes
- `GET /api/messages/conversations` - Get user's conversations
- `GET /api/messages/conversation/:conversationId` - Get conversation messages
- `POST /api/messages` - Send message
- `PUT /api/messages/:id/read` - Mark message as read
- `GET /api/messages/unread-count` - Get unread message count

### Application Routes
- `POST /api/applications` - Submit application
- `GET /api/applications/:id` - Get application details
- `PUT /api/applications/:id` - Update application
- `GET /api/applications/pending` - Get pending applications (moderators)
- `POST /api/applications/:id/schedule-interview` - Schedule interview
- `POST /api/applications/:id/approve` - Approve application
- `POST /api/applications/:id/reject` - Reject application

### Dispute Routes
- `POST /api/disputes` - Raise dispute
- `GET /api/disputes/:id` - Get dispute details
- `PUT /api/disputes/:id` - Update dispute (add evidence)
- `GET /api/disputes/moderator/queue` - Get dispute queue (moderators)
- `POST /api/disputes/:id/resolve` - Resolve dispute (moderators)

### Notification Routes
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

### Admin/Moderator Routes
- `GET /api/admin/dashboard` - Get admin dashboard stats
- `GET /api/admin/users` - Get all users (paginated, filtered)
- `PUT /api/admin/users/:id/status` - Update user status (suspend/ban)
- `GET /api/admin/reports` - Get platform reports
- `GET /api/admin/analytics` - Get platform analytics

### Payment Webhook Routes
- `POST /api/webhooks/tap-payments` - Tap Payments webhook handler

---

## Design Requirements

### Brand Identity
- **Primary Color**: #2563EB (Blue 600) - Trust and professionalism
- **Secondary Color**: #10B981 (Green 500) - Growth and success
- **Accent Color**: #F59E0B (Amber 500) - Energy and attention
- **Neutral Colors**: Gray scale from 50 to 900
- **Error Color**: #EF4444 (Red 500)
- **Success Color**: #10B981 (Green 500)
- **Warning Color**: #F59E0B (Amber 500)

### Typography
- **Headings**: Inter or similar modern sans-serif
- **Body Text**: Inter or similar
- **Code/Monospace**: JetBrains Mono or Fira Code

### Layout Principles
- **Mobile-First**: Design for mobile screens first, scale up
- **Responsive Breakpoints**: 
  - Mobile: < 640px
  - Tablet: 640px - 1024px
  - Desktop: > 1024px
  - Wide: > 1280px
- **Max Content Width**: 1280px
- **Spacing Scale**: 4px base unit (0, 4, 8, 12, 16, 24, 32, 48, 64, 96)

### Key Pages Design
1. **Homepage**
   - Hero section with value proposition
   - How it works (3-step process)
   - Creator categories showcase
   - Statistics (users, projects, earnings distributed)
   - Testimonials
   - Sponsor logos
   - CTA buttons (Get Started, Browse Creators)

2. **Creator/Seller Directory**
   - Search and filter sidebar
   - Grid/list view toggle
   - Creator/seller cards with: avatar, name, rating, specialization, price range
   - Pagination
   - Featured creators section

3. **Profile Pages**
   - Header with avatar, name, rating, location
   - Tabs: About, Portfolio, Reviews, Services/Rates
   - CTA buttons (Contact, Hire, Follow)
   - Verification badges
   - Statistics cards

4. **Project Posting Form**
   - Multi-step wizard
   - Progress indicator
   - Form validation with helpful errors
   - File upload with drag-and-drop
   - Budget calculator
   - Preview before posting

5. **Dashboard Pages**
   - Overview cards (key metrics)
   - Recent activity feed
   - Quick actions
   - Charts and graphs (earnings, projects over time)
   - Notifications panel

6. **Messaging Interface**
   - Conversation list (left sidebar)
   - Message thread (main area)
   - User info panel (right sidebar, collapsible)
   - File sharing with previews
   - Real-time typing indicators

### Accessibility Requirements
- **WCAG 2.1 Level AA Compliance**
- Color contrast ratio minimum 4.5:1 for text
- Keyboard navigation support (tab order, focus indicators)
- Screen reader compatibility (ARIA labels, semantic HTML)
- Alt text for all images
- Form labels and error messages
- Skip navigation links

---

## Open Source & Licensing

### AGPL-3.0 Requirements
- **Source Code Availability**: Complete codebase on GitHub (https://github.com/[org]/freelancers-network)
- **Network Use Clause**: Anyone using the software over a network must have access to source code
- **License Notice**: Include license text in repository root
- **Copyright Notices**: Maintain in all source files
- **Modification Sharing**: All modifications must be shared under AGPL-3.0
- **No Proprietary Forks**: Cannot be relicensed under closed-source terms

### Repository Structure
```
freelancers-network/
├── README.md                 # Project overview, setup instructions
├── LICENSE                   # AGPL-3.0 license text
├── CONTRIBUTING.md           # Contribution guidelines
├── CODE_OF_CONDUCT.md        # Community code of conduct
├── SECURITY.md               # Security policy and reporting
├── .github/
│   ├── ISSUE_TEMPLATE/       # Issue templates
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/            # GitHub Actions CI/CD
├── docs/
│   ├── architecture.md       # System architecture
│   ├── api.md                # API documentation
│   ├── deployment.md         # Deployment guide
│   └── development.md        # Development setup
├── src/
│   ├── client/               # Frontend code (Vue, Vike)
│   ├── server/               # Backend code (Hono)
│   ├── shared/               # Shared types, utilities
│   └── db/                   # Database migrations, seeds
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── public/                   # Static assets
├── scripts/                  # Build and deployment scripts
├── .env.example              # Environment variables template
├── package.json
├── tsconfig.json
├── vite.config.ts
├── wrangler.toml             # Cloudflare Workers config
└── tailwind.config.js
```

### Contribution Guidelines
- **Code Style**: ESLint + Prettier configuration enforced
- **Commit Messages**: Conventional Commits format
- **Pull Requests**: Require 2 approvals from maintainers
- **Issue Templates**: Bug report, feature request, documentation
- **Branch Protection**: Main branch requires passing CI/CD
- **Contributor License Agreement**: Optional CLA for large contributions

### Community Governance
- **Maintainers**: FFBS core team (2-3 people)
- **Committers**: Trusted community members with merge rights
- **Contributors**: Anyone submitting PRs
- **Advisory Board**: Includes community-elected representatives
- **Decision Making**: Consensus-seeking with maintainer final say
- **Code of Conduct**: Inclusive, respectful, professional environment

---

## Deployment & Infrastructure

### Cloudflare Configuration
**Cloudflare Workers:**
- Region: Global (all Cloudflare data centers)
- CPU Limit: 50ms (free tier), upgrade if needed
- Memory: 128MB per request
- Environment Variables: Stored in Workers secrets

**Cloudflare D1:**
- Database: Production and staging databases
- Backup: Daily automatic backups
- Replication: Multi-region reads

**Cloudflare R2:**
- Buckets: `freelancers-network-portfolios`, `freelancers-network-documents`
- Public access: Controlled via signed URLs
- CDN: Enabled for fast global delivery

**Cloudflare KV:**
- Namespaces: `sessions`, `cache`, `feature-flags`
- TTL: Configured per use case

### Environment Variables
```bash
# Application
NODE_ENV=production
APP_URL=https://freelancers.network
API_URL=https://api.freelancers.network

# Database (Cloudflare D1)
DATABASE_ID=your_d1_database_id

# Storage (Cloudflare R2)
R2_ACCOUNT_ID=your_r2_account_id
R2_ACCESS_KEY_ID=your_r2_access_key
R2_SECRET_ACCESS_KEY=your_r2_secret_key
R2_BUCKET_NAME=freelancers-network-portfolios

# Authentication (AuthJS)
AUTH_SECRET=your_auth_secret
AUTH_URL=https://freelancers.network

# OAuth Providers
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret

# Payments (Tap Payments)
TAP_SECRET_KEY=your_tap_secret_key
TAP_PUBLIC_KEY=your_tap_public_key
TAP_WEBHOOK_SECRET=your_webhook_secret

# Email (SendGrid or similar)
EMAIL_FROM=noreply@freelancers.network
EMAIL_API_KEY=your_email_api_key

# SMS (Twilio or similar)
SMS_ACCOUNT_SID=your_sms_account_sid
SMS_AUTH_TOKEN=your_sms_auth_token
SMS_FROM_NUMBER=your_sms_from_number

# Monitoring
SENTRY_DSN=your_sentry_dsn
CLOUDFLARE_ANALYTICS_TOKEN=your_analytics_token

# Feature Flags
ENABLE_VIDEO_INTERVIEWS=true
ENABLE_AI_MATCHING=false
```

### CI/CD Pipeline (GitHub Actions)
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run test:unit
      - run: npm run test:e2e

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run build
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          command: deploy
```

### Monitoring & Alerting
- **Uptime Monitoring**: UptimeRobot or Pingdom (99.9% target)
- **Error Tracking**: Sentry for JavaScript errors
- **Performance Monitoring**: Cloudflare Analytics + custom metrics
- **Log Aggregation**: Cloudflare Logpush to external storage
- **Alerts**: 
  - Email/Slack for critical errors
  - Daily digest of warnings
  - Weekly performance reports

---

## Security Considerations

### Data Protection
- **Encryption at Rest**: All D1 and R2 data encrypted
- **Encryption in Transit**: TLS 1.3 for all connections
- **Password Hashing**: bcrypt with cost factor 12
- **Sensitive Data**: Environment variables in Workers secrets
- **PII Handling**: GDPR compliance, data minimization

### API Security
- **Rate Limiting**: Cloudflare rate limiting rules
- **Authentication**: JWT tokens with short expiry (1 hour)
- **Authorization**: Role-based access control (RBAC)
- **Input Validation**: Zod schemas for all API inputs
- **SQL Injection Prevention**: Parameterized queries only
- **XSS Prevention**: Content Security Policy, sanitized outputs
- **CSRF Protection**: AuthJS built-in protection

### Payment Security
- **PCI Compliance**: Tap Payments handles card data (no storage on platform)
- **Webhook Verification**: Verify Tap webhook signatures
- **Amount Validation**: Server-side validation of all amounts
- **Audit Trail**: Log all financial transactions

### Operational Security
- **Access Control**: GitHub repository access limited
- **Secrets Management**: Cloudflare Workers secrets, no .env in repo
- **Dependency Scanning**: Dependabot alerts enabled
- **Regular Updates**: Monthly security patch updates
- **Incident Response Plan**: Documented procedure for breaches

---

## Performance Requirements

### Page Load Targets
- **First Contentful Paint (FCP)**: < 1.5s
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Time to Interactive (TTI)**: < 3.5s
- **Cumulative Layout Shift (CLS)**: < 0.1
- **First Input Delay (FID)**: < 100ms

### API Response Times
- **Read Operations**: < 200ms (p95)
- **Write Operations**: < 500ms (p95)
- **Search Queries**: < 300ms (p95)
- **File Uploads**: Dependent on size, < 3s for 10MB

### Scalability Targets
- **Concurrent Users**: 1,000+ (Year 1)
- **API Requests**: 10,000+ requests/hour
- **Database Queries**: 50,000+ queries/hour
- **File Storage**: 500GB+ (Year 1)

### Optimization Techniques
- **Code Splitting**: Lazy load routes and components
- **Image Optimization**: WebP format, responsive images, lazy loading
- **Caching**: Aggressive caching with Cloudflare CDN
- **Database Indexing**: Indexes on frequently queried fields
- **Query Optimization**: Minimize N+1 queries
- **Bundle Size**: < 200KB initial JavaScript bundle

---

## Testing Strategy

### Unit Testing
- **Framework**: Vitest
- **Coverage Target**: 80% for business logic
- **Test Files**: Co-located with source files (`.test.ts`)
- **Mocking**: Mock external services (Tap Payments, email, SMS)

### Integration Testing
- **Framework**: Vitest + Supertest for API testing
- **Coverage**: All API endpoints
- **Database**: In-memory SQLite for tests
- **Test Data**: Factories and fixtures

### End-to-End Testing
- **Framework**: Playwright
- **Browsers**: Chromium, Firefox, WebKit
- **Critical Paths**:
  - User registration and onboarding
  - Creator application and approval
  - Project posting and matching
  - Payment and escrow flow
  - Messaging and notifications
- **Test Environment**: Staging environment with test data

### Performance Testing
- **Tools**: Lighthouse CI, WebPageTest
- **Load Testing**: Artillery or k6 for API load testing
- **Frequency**: Before each production deployment

### Security Testing
- **OWASP Top 10**: Regular checks
- **Penetration Testing**: Quarterly by third party
- **Dependency Scanning**: Automated with npm audit
- **Code Review**: Security-focused reviews for auth/payment code

---

## Documentation Requirements

### User Documentation
- **User Guide**: Comprehensive guide for all user types
- **Video Tutorials**: Onboarding walkthrough videos
- **FAQ**: Common questions and troubleshooting
- **Blog**: Platform updates, tips, success stories

### Developer Documentation
- **API Reference**: OpenAPI/Swagger documentation
- **Architecture Guide**: System design and data flow
- **Setup Guide**: Local development environment setup
- **Contribution Guide**: How to contribute code
- **Code Comments**: JSDoc for functions and complex logic

### Admin Documentation
- **Moderator Manual**: Procedures for application reviews, disputes
- **Sponsor Reporting**: How to generate and interpret reports
- **Incident Response**: Security and downtime procedures
- **Backup and Recovery**: Data backup and restoration procedures

---

## Legal & Compliance

### Terms of Service
- User agreements for each user type
- Intellectual property rights
- Dispute resolution procedures
- Limitation of liability
- Termination clauses

### Privacy Policy
- Data collection and usage
- Cookie policy
- Third-party services (Tap Payments, Cloudflare)
- User rights (access, deletion, portability)
- GDPR compliance for EU users

### Regulatory Compliance
- **Bahrain**: Commercial registration, data protection
- **GCC Countries**: Cross-border data transfer regulations
- **Tax Compliance**: VAT registration if applicable
- **Labor Laws**: Freelancer classification (not employees)

### Intellectual Property
- **Platform Code**: AGPL-3.0 (open source)
- **User Content**: Creators retain ownership
- **Trademarks**: "Freelancers Network" brand protection

---

## Success Metrics & KPIs

### User Acquisition
- **Target Month 6**: 500 creators, 200 sellers, 2,000 clients
- **Target Month 12**: 1,000 creators, 300 sellers, 5,000 clients
- **Conversion Rate**: 10% from landing page to registration
- **Approval Rate**: 60% of creator/seller applications approved

### Engagement
- **Daily Active Users**: 20% of registered users
- **Monthly Active Users**: 50% of registered users
- **Average Session Duration**: 5+ minutes
- **Messages Sent**: 100+ per day

### Transaction
- **Projects Posted**: 200+ per month (Month 12)
- **Projects Completed**: 100+ per month (Month 12)
- **Average Project Value**: $500-$2,000
- **Completion Rate**: 85%+
- **Total GMV (Gross Merchandise Value)**: $500K+ (Year 1)

### Quality
- **Average Creator Rating**: 4.5+/5.0
- **Average Seller Rating**: 4.5+/5.0
- **Dispute Rate**: < 5%
- **User Satisfaction**: 80%+ (quarterly survey)

### Financial
- **Sponsorship Revenue**: $250K+ (Year 1)
- **Operating Costs**: $213K (Year 1)
- **Surplus**: $37K+ (15% margin for growth)

### Community
- **Telegram Members**: 2,000+ (Year 1)
- **Meetup Attendance**: 50+ per event
- **GitHub Stars**: 500+ (Year 1)
- **External Contributors**: 50+ (Year 1)

---

## Risk Register

### High Priority Risks
1. **Insufficient Sponsorship Funding**
   - Mitigation: Diversify funding sources, community fundraising, grants
   - Contingency: Reduce operational costs, delay feature development

2. **Low Creator/Seller Adoption**
   - Mitigation: Aggressive marketing, incentive programs, referral bonuses
   - Contingency: Adjust marketing strategy, improve value proposition

3. **Payment Fraud or Disputes**
   - Mitigation: Escrow system, identity verification, dispute resolution
   - Contingency: Insurance coverage, legal support

4. **Security Breach or Data Leak**
   - Mitigation: Regular security audits, encryption, access controls
   - Contingency: Incident response plan, user notification, remediation

### Medium Priority Risks
1. **Competition from Established Platforms**
   - Mitigation: Unique value proposition (zero commission), regional focus
   - Contingency: Pivot to niche markets, enhance differentiators

2. **Regulatory Compliance Issues**
   - Mitigation: Legal counsel, compliance officer, regular audits
   - Contingency: Market-specific adjustments, licensing

3. **Technical Scalability Challenges**
   - Mitigation: Cloud-native architecture, performance monitoring
   - Contingency: Infrastructure upgrades, optimization

### Low Priority Risks
1. **Key Team Member Departure**
   - Mitigation: Documentation, knowledge sharing, succession planning
   - Contingency: Hiring pipeline, contractor backup

2. **Open Source License Violations**
   - Mitigation: Clear licensing, legal review, community education
   - Contingency: Legal action if necessary

---

## Future Roadmap (Beyond Year 1)

### Year 2: Regional Expansion
- Expand creator/seller acceptance to full MENA region
- Additional categories: Content Writing, Digital Marketing, Consulting
- Mobile apps (iOS, Android)
- Advanced AI matching and recommendations
- White-label solutions for organizations

### Year 3: Ecosystem Development
- Third-party developer API marketplace
- Educational programs and certifications
- Creator/seller insurance and benefits
- International payment options (PayPal, Stripe)
- Multi-language support (French, Urdu, Hindi)

### Year 4: Global Platform
- Accept creators worldwide (selective approval)
- Regional offices in UAE, Saudi Arabia
- Enterprise B2B services tier
- Open-source governance foundation
- Industry standards advocacy

### Year 5: Market Leadership
- 20,000+ creators, 5,000+ sellers, 100,000+ clients
- $2M+ annual sustainable funding
- Regional conferences and events
- Policy influence and freelancer rights advocacy
- Open-source ecosystem grants for contributors

---

## Immediate Next Steps (First 30 Days)

### Week 1: Legal & Setup
- [ ] Finalize FFBS company registration
- [ ] Acquire freelancers.network domain
- [ ] Set up Cloudflare account
- [ ] Create GitHub organization
- [ ] Draft Terms of Service and Privacy Policy
- [ ] Open business bank account

### Week 2: Team & Planning
- [ ] Hire Lead Developer
- [ ] Set up development tools and workflows
- [ ] Create detailed sprint plan (8 sprints for MVP)
- [ ] Design database schema
- [ ] Create wireframes for key pages
- [ ] Set up project management (GitHub Projects or Jira)

### Week 3: Development Environment
- [ ] Initialize repository with boilerplate
- [ ] Set up CI/CD pipeline
- [ ] Configure Cloudflare Workers
- [ ] Create D1 database
- [ ] Set up R2 buckets
- [ ] Implement authentication basics

### Week 4: Community & Marketing
- [ ] Create Telegram group
- [ ] Launch landing page (coming soon)
- [ ] Social media accounts setup
- [ ] Begin content creation (blog posts)
- [ ] Reach out to first potential sponsors
- [ ] Recruit beta testers (20-30 users)

---

## Key Contacts & Resources

### FFBS Team
- **Managing Director**: Ahmed Almadhoob
- **Email**: help@founders.bh
- **Company Registration**: 194425-1
- **Location**: Capital Governorate, Bahrain

### Technical Resources
- **Vike Documentation**: https://vike.dev
- **Cloudflare Workers**: https://developers.cloudflare.com/workers
- **Tap Payments API**: https://developers.tap.company
- **AuthJS**: https://authjs.dev
- **DaisyUI**: https://daisyui.com

### Open Source
- **License**: AGPL-3.0 - https://www.gnu.org/licenses/agpl-3.0.html
- **GitHub Repository**: https://github.com/[org]/freelancers-network (TBD)
- **Code of Conduct**: Contributor Covenant

### Community
- **Telegram**: [To be created]
- **Twitter**: @freelancersnet (TBD)
- **LinkedIn**: Freelancers Network (TBD)

---

## Appendices

### Glossary
- **Creator**: Freelancer providing services (developer, designer, etc.)
- **Seller**: Salesperson who connects clients with creators for commission
- **Client**: Individual or organization hiring creators
- **Moderator**: Platform administrator managing operations
- **Escrow**: Temporary holding of funds until project completion
- **GMV**: Gross Merchandise Value - total transaction value on platform
- **GCC**: Gulf Cooperation Council (Bahrain, Kuwait, Oman, Qatar, Saudi Arabia, UAE)

### Acronyms
- **AGPL**: GNU Affero General Public License
- **API**: Application Programming Interface
- **CI/CD**: Continuous Integration/Continuous Deployment
- **CRM**: Customer Relationship Management
- **FOSS**: Free and Open Source Software
- **GCC**: Gulf Cooperation Council
- **GDPR**: General Data Protection Regulation
- **HMR**: Hot Module Replacement
- **JWT**: JSON Web Token
- **KPI**: Key Performance Indicator
- **KYC**: Know Your Customer
- **MFA**: Multi-Factor Authentication
- **MVP**: Minimum Viable Product
- **PII**: Personally Identifiable Information
- **PWA**: Progressive Web App
- **RBAC**: Role-Based Access Control
- **REST**: Representational State Transfer
- **RTL**: Right-to-Left (for Arabic support)
- **SaaS**: Software as a Service
- **SME**: Small and Medium Enterprise
- **SQL**: Structured Query Language
- **SSG**: Static Site Generation
- **SSR**: Server-Side Rendering
- **TLS**: Transport Layer Security
- **UI/UX**: User Interface/User Experience
- **VAT**: Value Added Tax

---

**Document Version**: 1.0  
**Last Updated**: February 7, 2026  
**Next Review**: March 7, 2026  
**Maintained By**: FFBS Technical Team

---

## Notes for Development

This requirements document is intended for use with AI coding assistants (ChatGPT, Claude, etc.) and development teams. It contains comprehensive technical and business requirements for building the Freelancers Network platform.

### Usage Guidelines
1. Reference specific sections when asking for code generation
2. Ensure adherence to technical stack and architecture
3. Follow AGPL-3.0 licensing requirements in all code
4. Maintain consistency with database schema and API routes
5. Prioritize features based on phase (MVP first, enhancements later)
6. Always consider security, performance, and accessibility

### Important Reminders
- **Zero platform commissions** - Core differentiator, never charge creators
- **Manual payment processing** - No automatic split-payments via Tap
- **GCC-only creators/sellers** - Phase 1 geographic restriction
- **Open source transparency** - All code public on GitHub
- **Community-first approach** - Build with and for the community
- **KISS principle** - Keep it simple and maintainable

---

*This document is living and will be updated as requirements evolve. All changes should be tracked in version control with clear commit messages.*
