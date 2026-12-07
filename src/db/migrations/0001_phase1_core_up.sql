-- Freelancers Network
-- Copyright (C) 2026 Freelance Founders for Business Systems
-- AGPL-3.0-only

PRAGMA foreign_keys = OFF;

DROP TABLE IF EXISTS payout_requests;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS users;

PRAGMA foreign_keys = ON;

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

CREATE TABLE creator_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  full_name TEXT NOT NULL,
  professional_title TEXT,
  category TEXT NOT NULL CHECK(category IN ('application', 'multimedia')),
  specializations TEXT,
  bio TEXT,
  location TEXT NOT NULL,
  country_code TEXT NOT NULL,
  hourly_rate REAL,
  years_experience INTEGER,
  languages TEXT,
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

CREATE TABLE seller_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  full_name TEXT NOT NULL,
  bio TEXT,
  location TEXT NOT NULL,
  country_code TEXT NOT NULL,
  sales_experience_years INTEGER,
  industry_expertise TEXT,
  target_segments TEXT,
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
  attachments TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  started_at INTEGER,
  completed_at INTEGER
);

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

CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  sender_id TEXT NOT NULL REFERENCES users(id),
  receiver_id TEXT NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  attachments TEXT,
  read INTEGER DEFAULT 0,
  read_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE applications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  user_type TEXT NOT NULL CHECK(user_type IN ('creator', 'seller')),
  portfolio_urls TEXT,
  work_samples TEXT,
  skills TEXT,
  sales_background TEXT,
  references TEXT,
  questionnaire_responses TEXT,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'under_review', 'interview_scheduled', 'approved', 'rejected')),
  interview_scheduled_at INTEGER,
  interview_notes TEXT,
  reviewed_by TEXT REFERENCES users(id),
  review_notes TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE disputes (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id),
  transaction_id TEXT REFERENCES transactions(id),
  raised_by TEXT NOT NULL REFERENCES users(id),
  against_user TEXT NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  description TEXT NOT NULL,
  evidence TEXT,
  status TEXT DEFAULT 'open' CHECK(status IN ('open', 'under_review', 'resolved', 'closed')),
  assigned_moderator TEXT REFERENCES users(id),
  resolution TEXT,
  resolution_notes TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  resolved_at INTEGER
);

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

CREATE INDEX idx_users_user_type ON users(user_type);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_created_at ON users(created_at);

CREATE UNIQUE INDEX idx_creator_profiles_user_id_unique ON creator_profiles(user_id);
CREATE INDEX idx_creator_profiles_category ON creator_profiles(category);
CREATE INDEX idx_creator_profiles_country_code ON creator_profiles(country_code);
CREATE INDEX idx_creator_profiles_application_status ON creator_profiles(application_status);
CREATE INDEX idx_creator_profiles_average_rating ON creator_profiles(average_rating);
CREATE INDEX idx_creator_profiles_availability_status ON creator_profiles(availability_status);

CREATE UNIQUE INDEX idx_seller_profiles_user_id_unique ON seller_profiles(user_id);
CREATE INDEX idx_seller_profiles_country_code ON seller_profiles(country_code);
CREATE INDEX idx_seller_profiles_application_status ON seller_profiles(application_status);
CREATE INDEX idx_seller_profiles_conversion_rate ON seller_profiles(conversion_rate);

CREATE UNIQUE INDEX idx_client_profiles_user_id_unique ON client_profiles(user_id);

CREATE INDEX idx_projects_client_id ON projects(client_id);
CREATE INDEX idx_projects_category ON projects(category);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_deadline ON projects(deadline);
CREATE INDEX idx_projects_created_at ON projects(created_at);
CREATE INDEX idx_projects_assigned_creator_id ON projects(assigned_creator_id);
CREATE INDEX idx_projects_matched_by_seller_id ON projects(matched_by_seller_id);

CREATE INDEX idx_matches_project_id ON matches(project_id);
CREATE INDEX idx_matches_seller_id ON matches(seller_id);
CREATE INDEX idx_matches_creator_id ON matches(creator_id);
CREATE INDEX idx_matches_client_id ON matches(client_id);
CREATE INDEX idx_matches_status ON matches(status);
CREATE INDEX idx_matches_created_at ON matches(created_at);

CREATE INDEX idx_transactions_project_id ON transactions(project_id);
CREATE INDEX idx_transactions_client_id ON transactions(client_id);
CREATE INDEX idx_transactions_creator_id ON transactions(creator_id);
CREATE INDEX idx_transactions_seller_id ON transactions(seller_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE UNIQUE INDEX idx_transactions_tap_charge_id_unique ON transactions(tap_charge_id);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);
CREATE INDEX idx_transactions_released_at ON transactions(released_at);

CREATE INDEX idx_reviews_project_id ON reviews(project_id);
CREATE INDEX idx_reviews_reviewee_id ON reviews(reviewee_id);
CREATE INDEX idx_reviews_reviewer_id ON reviews(reviewer_id);
CREATE INDEX idx_reviews_created_at ON reviews(created_at);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_receiver_id ON messages(receiver_id);
CREATE INDEX idx_messages_read ON messages(read);
CREATE INDEX idx_messages_created_at ON messages(created_at);

CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_user_type ON applications(user_type);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_interview_scheduled_at ON applications(interview_scheduled_at);
CREATE INDEX idx_applications_created_at ON applications(created_at);

CREATE INDEX idx_disputes_project_id ON disputes(project_id);
CREATE INDEX idx_disputes_status ON disputes(status);
CREATE INDEX idx_disputes_assigned_moderator ON disputes(assigned_moderator);
CREATE INDEX idx_disputes_created_at ON disputes(created_at);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);
