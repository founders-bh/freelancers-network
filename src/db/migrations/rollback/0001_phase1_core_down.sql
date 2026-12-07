-- Freelancers Network
-- Copyright (C) 2026 Freelance Founders for Business Systems
-- AGPL-3.0-only

PRAGMA foreign_keys = OFF;

DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS disputes;
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS matches;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS client_profiles;
DROP TABLE IF EXISTS seller_profiles;
DROP TABLE IF EXISTS creator_profiles;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  email text NOT NULL,
  role text DEFAULT 'client' NOT NULL,
  is_verified integer DEFAULT false NOT NULL
);
CREATE UNIQUE INDEX users_email_unique ON users (email);

CREATE TABLE projects (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  client_id integer,
  creator_id integer,
  seller_id integer,
  total_price integer NOT NULL,
  status text DEFAULT 'pending_deposit' NOT NULL,
  funds_status text DEFAULT 'unpaid' NOT NULL,
  creator_amount integer DEFAULT 0 NOT NULL,
  seller_amount integer DEFAULT 0 NOT NULL,
  FOREIGN KEY (client_id) REFERENCES users(id),
  FOREIGN KEY (creator_id) REFERENCES users(id),
  FOREIGN KEY (seller_id) REFERENCES users(id)
);

CREATE TABLE payout_requests (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  user_id integer NOT NULL,
  project_id integer NOT NULL,
  amount integer NOT NULL,
  iban_or_wallet_info text NOT NULL,
  status text DEFAULT 'requested' NOT NULL,
  admin_note text,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

PRAGMA foreign_keys = ON;
