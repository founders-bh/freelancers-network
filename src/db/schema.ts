/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as
 * published by the Free Software Foundation, version 3.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import { index, integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

const userTypeValues = ["client", "creator", "seller", "moderator"] as const;
const userStatusValues = ["pending", "active", "suspended", "banned"] as const;
const creatorCategoryValues = ["application", "multimedia"] as const;
const availabilityStatusValues = ["available", "busy", "unavailable"] as const;
const profileApplicationStatusValues = ["pending", "approved", "rejected"] as const;
const projectBudgetTypeValues = ["fixed", "hourly"] as const;
const projectStatusValues = ["draft", "open", "in_progress", "completed", "cancelled", "disputed"] as const;
const matchStatusValues = ["pending", "accepted", "rejected", "in_progress", "completed"] as const;
const transactionStatusValues = ["pending", "escrowed", "released", "refunded"] as const;
const reviewerTypeValues = ["client", "creator"] as const;
const applicationStatusValues = ["pending", "under_review", "interview_scheduled", "approved", "rejected"] as const;
const disputeStatusValues = ["open", "under_review", "resolved", "closed"] as const;

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull().unique(),
    emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
    phone: text("phone"),
    phoneVerified: integer("phone_verified", { mode: "boolean" }).notNull().default(false),
    passwordHash: text("password_hash"),
    userType: text("user_type", { enum: userTypeValues }).notNull(),
    status: text("status", { enum: userStatusValues }).notNull().default("pending"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
    lastLogin: integer("last_login"),
  },
  (table) => [index("idx_users_user_type").on(table.userType), index("idx_users_status").on(table.status)],
);

export const creatorProfiles = sqliteTable(
  "creator_profiles",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    fullName: text("full_name").notNull(),
    professionalTitle: text("professional_title"),
    category: text("category", { enum: creatorCategoryValues }).notNull(),
    specializations: text("specializations"),
    bio: text("bio"),
    location: text("location").notNull(),
    countryCode: text("country_code").notNull(),
    hourlyRate: real("hourly_rate"),
    yearsExperience: integer("years_experience"),
    languages: text("languages"),
    availabilityStatus: text("availability_status", { enum: availabilityStatusValues }).notNull().default("available"),
    portfolioUrl: text("portfolio_url"),
    linkedinUrl: text("linkedin_url"),
    githubUrl: text("github_url"),
    websiteUrl: text("website_url"),
    averageRating: real("average_rating").notNull().default(0),
    totalReviews: integer("total_reviews").notNull().default(0),
    totalProjects: integer("total_projects").notNull().default(0),
    totalEarnings: real("total_earnings").notNull().default(0),
    bankAccountVerified: integer("bank_account_verified", { mode: "boolean" }).notNull().default(false),
    applicationStatus: text("application_status", { enum: profileApplicationStatusValues })
      .notNull()
      .default("pending"),
    applicationDate: integer("application_date"),
    approvalDate: integer("approval_date"),
    rejectionReason: text("rejection_reason"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    uniqueIndex("idx_creator_profiles_user_id_unique").on(table.userId),
    index("idx_creator_profiles_category").on(table.category),
    index("idx_creator_profiles_country_code").on(table.countryCode),
    index("idx_creator_profiles_application_status").on(table.applicationStatus),
    index("idx_creator_profiles_average_rating").on(table.averageRating),
    index("idx_creator_profiles_availability_status").on(table.availabilityStatus),
  ],
);

export const sellerProfiles = sqliteTable(
  "seller_profiles",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    fullName: text("full_name").notNull(),
    bio: text("bio"),
    location: text("location").notNull(),
    countryCode: text("country_code").notNull(),
    salesExperienceYears: integer("sales_experience_years"),
    industryExpertise: text("industry_expertise"),
    targetSegments: text("target_segments"),
    linkedinUrl: text("linkedin_url"),
    totalCommissions: real("total_commissions").notNull().default(0),
    totalMatches: integer("total_matches").notNull().default(0),
    successfulProjects: integer("successful_projects").notNull().default(0),
    conversionRate: real("conversion_rate").notNull().default(0),
    averageCommissionRate: real("average_commission_rate"),
    applicationStatus: text("application_status", { enum: profileApplicationStatusValues })
      .notNull()
      .default("pending"),
    applicationDate: integer("application_date"),
    approvalDate: integer("approval_date"),
    rejectionReason: text("rejection_reason"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    uniqueIndex("idx_seller_profiles_user_id_unique").on(table.userId),
    index("idx_seller_profiles_country_code").on(table.countryCode),
    index("idx_seller_profiles_application_status").on(table.applicationStatus),
    index("idx_seller_profiles_conversion_rate").on(table.conversionRate),
  ],
);

export const clientProfiles = sqliteTable(
  "client_profiles",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    fullName: text("full_name").notNull(),
    companyName: text("company_name"),
    businessType: text("business_type"),
    industry: text("industry"),
    location: text("location"),
    timezone: text("timezone"),
    totalProjects: integer("total_projects").notNull().default(0),
    totalSpent: real("total_spent").notNull().default(0),
    averageRating: real("average_rating").notNull().default(0),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [uniqueIndex("idx_client_profiles_user_id_unique").on(table.userId)],
);

export const projects = sqliteTable(
  "projects",
  {
    id: text("id").primaryKey(),
    clientId: text("client_id")
      .notNull()
      .references(() => users.id),
    title: text("title").notNull(),
    description: text("description").notNull(),
    category: text("category", { enum: creatorCategoryValues }).notNull(),
    budgetType: text("budget_type", { enum: projectBudgetTypeValues }),
    budgetMin: real("budget_min"),
    budgetMax: real("budget_max"),
    timelineDays: integer("timeline_days"),
    deadline: integer("deadline"),
    status: text("status", { enum: projectStatusValues }).notNull().default("open"),
    assignedCreatorId: text("assigned_creator_id").references(() => users.id),
    matchedBySellerId: text("matched_by_seller_id").references(() => users.id),
    attachments: text("attachments"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
    startedAt: integer("started_at"),
    completedAt: integer("completed_at"),
  },
  (table) => [
    index("idx_projects_client_id").on(table.clientId),
    index("idx_projects_category").on(table.category),
    index("idx_projects_status").on(table.status),
    index("idx_projects_deadline").on(table.deadline),
    index("idx_projects_created_at").on(table.createdAt),
    index("idx_projects_assigned_creator_id").on(table.assignedCreatorId),
    index("idx_projects_matched_by_seller_id").on(table.matchedBySellerId),
  ],
);

export const matches = sqliteTable(
  "matches",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id),
    sellerId: text("seller_id")
      .notNull()
      .references(() => users.id),
    creatorId: text("creator_id")
      .notNull()
      .references(() => users.id),
    clientId: text("client_id")
      .notNull()
      .references(() => users.id),
    status: text("status", { enum: matchStatusValues }).notNull().default("pending"),
    proposedCommissionRate: real("proposed_commission_rate"),
    notes: text("notes"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    index("idx_matches_project_id").on(table.projectId),
    index("idx_matches_seller_id").on(table.sellerId),
    index("idx_matches_creator_id").on(table.creatorId),
    index("idx_matches_client_id").on(table.clientId),
    index("idx_matches_status").on(table.status),
    index("idx_matches_created_at").on(table.createdAt),
  ],
);

export const transactions = sqliteTable(
  "transactions",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id),
    clientId: text("client_id")
      .notNull()
      .references(() => users.id),
    creatorId: text("creator_id")
      .notNull()
      .references(() => users.id),
    amount: real("amount").notNull(),
    currency: text("currency").notNull().default("USD"),
    status: text("status", { enum: transactionStatusValues }).notNull().default("pending"),
    tapChargeId: text("tap_charge_id"),
    paymentMethod: text("payment_method"),
    milestoneNumber: integer("milestone_number"),
    totalMilestones: integer("total_milestones"),
    sellerCommission: real("seller_commission"),
    sellerId: text("seller_id").references(() => users.id),
    moderatorId: text("moderator_id").references(() => users.id),
    notes: text("notes"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
    releasedAt: integer("released_at"),
  },
  (table) => [
    index("idx_transactions_project_id").on(table.projectId),
    index("idx_transactions_client_id").on(table.clientId),
    index("idx_transactions_creator_id").on(table.creatorId),
    index("idx_transactions_seller_id").on(table.sellerId),
    index("idx_transactions_status").on(table.status),
    uniqueIndex("idx_transactions_tap_charge_id_unique").on(table.tapChargeId),
    index("idx_transactions_created_at").on(table.createdAt),
    index("idx_transactions_released_at").on(table.releasedAt),
  ],
);

export const reviews = sqliteTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id),
    reviewerId: text("reviewer_id")
      .notNull()
      .references(() => users.id),
    revieweeId: text("reviewee_id")
      .notNull()
      .references(() => users.id),
    reviewerType: text("reviewer_type", { enum: reviewerTypeValues }),
    rating: integer("rating").notNull(),
    communicationRating: integer("communication_rating"),
    qualityRating: integer("quality_rating"),
    timelinessRating: integer("timeliness_rating"),
    professionalismRating: integer("professionalism_rating"),
    comment: text("comment"),
    response: text("response"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    index("idx_reviews_project_id").on(table.projectId),
    index("idx_reviews_reviewee_id").on(table.revieweeId),
    index("idx_reviews_reviewer_id").on(table.reviewerId),
    index("idx_reviews_created_at").on(table.createdAt),
  ],
);

export const messages = sqliteTable(
  "messages",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id").notNull(),
    senderId: text("sender_id")
      .notNull()
      .references(() => users.id),
    receiverId: text("receiver_id")
      .notNull()
      .references(() => users.id),
    content: text("content").notNull(),
    attachments: text("attachments"),
    read: integer("read", { mode: "boolean" }).notNull().default(false),
    readAt: integer("read_at"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("idx_messages_conversation_id").on(table.conversationId),
    index("idx_messages_sender_id").on(table.senderId),
    index("idx_messages_receiver_id").on(table.receiverId),
    index("idx_messages_read").on(table.read),
    index("idx_messages_created_at").on(table.createdAt),
  ],
);

export const applications = sqliteTable(
  "applications",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    userType: text("user_type", { enum: ["creator", "seller"] }).notNull(),
    portfolioUrls: text("portfolio_urls"),
    workSamples: text("work_samples"),
    skills: text("skills"),
    salesBackground: text("sales_background"),
    references: text("references"),
    questionnaireResponses: text("questionnaire_responses"),
    status: text("status", { enum: applicationStatusValues }).notNull().default("pending"),
    interviewScheduledAt: integer("interview_scheduled_at"),
    interviewNotes: text("interview_notes"),
    reviewedBy: text("reviewed_by").references(() => users.id),
    reviewNotes: text("review_notes"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    index("idx_applications_user_id").on(table.userId),
    index("idx_applications_user_type").on(table.userType),
    index("idx_applications_status").on(table.status),
    index("idx_applications_interview_scheduled_at").on(table.interviewScheduledAt),
    index("idx_applications_created_at").on(table.createdAt),
  ],
);

export const disputes = sqliteTable(
  "disputes",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id),
    transactionId: text("transaction_id").references(() => transactions.id),
    raisedBy: text("raised_by")
      .notNull()
      .references(() => users.id),
    againstUser: text("against_user")
      .notNull()
      .references(() => users.id),
    reason: text("reason").notNull(),
    description: text("description").notNull(),
    evidence: text("evidence"),
    status: text("status", { enum: disputeStatusValues }).notNull().default("open"),
    assignedModerator: text("assigned_moderator").references(() => users.id),
    resolution: text("resolution"),
    resolutionNotes: text("resolution_notes"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
    resolvedAt: integer("resolved_at"),
  },
  (table) => [
    index("idx_disputes_project_id").on(table.projectId),
    index("idx_disputes_status").on(table.status),
    index("idx_disputes_assigned_moderator").on(table.assignedModerator),
    index("idx_disputes_created_at").on(table.createdAt),
  ],
);

export const notifications = sqliteTable(
  "notifications",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    type: text("type").notNull(),
    title: text("title").notNull(),
    message: text("message").notNull(),
    link: text("link"),
    read: integer("read", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("idx_notifications_user_id").on(table.userId),
    index("idx_notifications_read").on(table.read),
    index("idx_notifications_created_at").on(table.createdAt),
  ],
);

export const authAccounts = sqliteTable(
  "auth_accounts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    expiresAt: integer("expires_at"),
    tokenType: text("token_type"),
    scope: text("scope"),
    idToken: text("id_token"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    index("idx_auth_accounts_user_id").on(table.userId),
    uniqueIndex("idx_auth_accounts_provider_unique").on(table.provider, table.providerAccountId),
  ],
);

export const authSessions = sqliteTable(
  "auth_sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    tokenHash: text("token_hash").notNull().unique(),
    csrfToken: text("csrf_token").notNull(),
    expiresAt: integer("expires_at").notNull(),
    mfaCompleted: integer("mfa_completed", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    index("idx_auth_sessions_user_id").on(table.userId),
    index("idx_auth_sessions_expires_at").on(table.expiresAt),
  ],
);

export const verificationTokens = sqliteTable(
  "verification_tokens",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => users.id),
    email: text("email"),
    phone: text("phone"),
    tokenHash: text("token_hash").notNull(),
    purpose: text("purpose").notNull(),
    expiresAt: integer("expires_at").notNull(),
    consumedAt: integer("consumed_at"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("idx_verification_tokens_user_id").on(table.userId),
    index("idx_verification_tokens_purpose").on(table.purpose),
  ],
);

export const passwordResetTokens = sqliteTable(
  "password_reset_tokens",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: integer("expires_at").notNull(),
    consumedAt: integer("consumed_at"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("idx_password_reset_tokens_user_id").on(table.userId)],
);

export const mfaFactors = sqliteTable(
  "mfa_factors",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    secretEncrypted: text("secret_encrypted").notNull(),
    enabled: integer("enabled", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [uniqueIndex("idx_mfa_factors_user_id_unique").on(table.userId)],
);

export const mfaBackupCodes = sqliteTable(
  "mfa_backup_codes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    codeHash: text("code_hash").notNull(),
    usedAt: integer("used_at"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("idx_mfa_backup_codes_user_id").on(table.userId)],
);

export const auditLogs = sqliteTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    actorUserId: text("actor_user_id").references(() => users.id),
    action: text("action").notNull(),
    targetType: text("target_type").notNull(),
    targetId: text("target_id"),
    metadata: text("metadata"),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("idx_audit_logs_actor_user_id").on(table.actorUserId),
    index("idx_audit_logs_action").on(table.action),
    index("idx_audit_logs_created_at").on(table.createdAt),
  ],
);

export const fileUploads = sqliteTable(
  "file_uploads",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    bucket: text("bucket").notNull(),
    objectKey: text("object_key").notNull(),
    url: text("url").notNull(),
    mimeType: text("mime_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("idx_file_uploads_user_id").on(table.userId),
    uniqueIndex("idx_file_uploads_object_key_unique").on(table.objectKey),
  ],
);

export const conversationParticipants = sqliteTable(
  "conversation_participants",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("idx_conversation_participants_conversation_id").on(table.conversationId),
    uniqueIndex("idx_conversation_participants_unique").on(table.conversationId, table.userId),
  ],
);

export const projectApplications = sqliteTable(
  "project_applications",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id),
    creatorId: text("creator_id")
      .notNull()
      .references(() => users.id),
    proposal: text("proposal"),
    status: text("status", { enum: ["pending", "accepted", "rejected"] })
      .notNull()
      .default("pending"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    index("idx_project_applications_project_id").on(table.projectId),
    index("idx_project_applications_creator_id").on(table.creatorId),
    index("idx_project_applications_status").on(table.status),
    uniqueIndex("idx_project_applications_unique").on(table.projectId, table.creatorId),
  ],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
