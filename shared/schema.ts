import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userTypeEnum = pgEnum('user_type', ['creator', 'fan', 'brand', 'admin']);
export const genreEnum = pgEnum('genre', [
  'afrobeats',
  'amapiano',
  'highlife',
  'afro_house',
  'afro_soul',
  'hiplife',
  'kwaito',
  'afro_jazz',
  'soukous',
  'makossa',
  'bongo_flava',
  'genge',
  'juju',
  'fuji',
  'other'
]);
export const collaborationStatusEnum = pgEnum('collaboration_status', [
  'draft',
  'review',
  'final',
  'released',
  'cancelled'
]);
export const notificationTypeEnum = pgEnum('notification_type', [
  'collab_request',
  'collab_accepted',
  'collab_update',
  'message',
  'tip',
  'follower',
  'system'
]);

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table (mandatory for Replit Auth with AfroSphere extensions)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  userType: userTypeEnum("user_type").notNull().default('creator'),
  bio: text("bio"),
  location: varchar("location"),
  genres: text("genres").array(),
  instruments: text("instruments").array(),
  productionStyle: text("production_style"),
  spotifyUrl: varchar("spotify_url"),
  tiktokUrl: varchar("tiktok_url"),
  youtubeUrl: varchar("youtube_url"),
  coverImageUrl: varchar("cover_image_url"),
  followersCount: integer("followers_count").default(0),
  followingCount: integer("following_count").default(0),
  collabCount: integer("collab_count").default(0),
  totalTipsReceived: integer("total_tips_received").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  portfolioItems: many(portfolioItems),
  collaborationsCreated: many(collaborations, { relationName: 'creatorCollaborations' }),
  collaborationsInvited: many(collaborationParticipants),
  sentMessages: many(messages, { relationName: 'sentMessages' }),
  receivedMessages: many(messages, { relationName: 'receivedMessages' }),
  tipsGiven: many(tips, { relationName: 'tipsGiven' }),
  tipsReceived: many(tips, { relationName: 'tipsReceived' }),
  followersRel: many(followers, { relationName: 'following' }),
  followingRel: many(followers, { relationName: 'follower' }),
  notifications: many(notifications),
}));

// Portfolio items (tracks, videos, projects)
export const portfolioItems = pgTable("portfolio_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar("title").notNull(),
  description: text("description"),
  type: varchar("type").notNull(), // 'audio' | 'video' | 'project'
  fileUrl: varchar("file_url").notNull(),
  thumbnailUrl: varchar("thumbnail_url"),
  duration: integer("duration"), // in seconds
  genres: text("genres").array(),
  likesCount: integer("likes_count").default(0),
  playsCount: integer("plays_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const portfolioItemsRelations = relations(portfolioItems, ({ one }) => ({
  user: one(users, {
    fields: [portfolioItems.userId],
    references: [users.id],
  }),
}));

// Collaborations
export const collaborations = pgTable("collaborations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  creatorId: varchar("creator_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar("title").notNull(),
  description: text("description"),
  status: collaborationStatusEnum("status").notNull().default('draft'),
  genres: text("genres").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const collaborationsRelations = relations(collaborations, ({ one, many }) => ({
  creator: one(users, {
    fields: [collaborations.creatorId],
    references: [users.id],
    relationName: 'creatorCollaborations',
  }),
  participants: many(collaborationParticipants),
  files: many(collaborationFiles),
}));

// Collaboration participants
export const collaborationParticipants = pgTable("collaboration_participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  collaborationId: varchar("collaboration_id").notNull().references(() => collaborations.id, { onDelete: 'cascade' }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  role: varchar("role"), // e.g., 'producer', 'vocalist', 'engineer'
  accepted: boolean("accepted").default(false),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const collaborationParticipantsRelations = relations(collaborationParticipants, ({ one }) => ({
  collaboration: one(collaborations, {
    fields: [collaborationParticipants.collaborationId],
    references: [collaborations.id],
  }),
  user: one(users, {
    fields: [collaborationParticipants.userId],
    references: [users.id],
  }),
}));

// Collaboration files
export const collaborationFiles = pgTable("collaboration_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  collaborationId: varchar("collaboration_id").notNull().references(() => collaborations.id, { onDelete: 'cascade' }),
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id, { onDelete: 'cascade' }),
  fileName: varchar("file_name").notNull(),
  fileUrl: varchar("file_url").notNull(),
  fileType: varchar("file_type").notNull(),
  fileSize: integer("file_size"),
  version: integer("version").default(1),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

export const collaborationFilesRelations = relations(collaborationFiles, ({ one }) => ({
  collaboration: one(collaborations, {
    fields: [collaborationFiles.collaborationId],
    references: [collaborations.id],
  }),
  uploader: one(users, {
    fields: [collaborationFiles.uploadedBy],
    references: [users.id],
  }),
}));

// Messages
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  receiverId: varchar("receiver_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  content: text("content"),
  fileUrl: varchar("file_url"),
  fileName: varchar("file_name"),
  fileType: varchar("file_type"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messagesRelations = relations(messages, ({ one }) => ({
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
    relationName: 'sentMessages',
  }),
  receiver: one(users, {
    fields: [messages.receiverId],
    references: [users.id],
    relationName: 'receivedMessages',
  }),
}));

// Tips/Payments
export const tips = pgTable("tips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromUserId: varchar("from_user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  toUserId: varchar("to_user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  amount: integer("amount").notNull(), // in cents
  message: text("message"),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  status: varchar("status").notNull().default('pending'), // 'pending' | 'completed' | 'failed'
  createdAt: timestamp("created_at").defaultNow(),
});

export const tipsRelations = relations(tips, ({ one }) => ({
  fromUser: one(users, {
    fields: [tips.fromUserId],
    references: [users.id],
    relationName: 'tipsGiven',
  }),
  toUser: one(users, {
    fields: [tips.toUserId],
    references: [users.id],
    relationName: 'tipsReceived',
  }),
}));

// Followers
export const followers = pgTable("followers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  followerId: varchar("follower_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  followingId: varchar("following_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const followersRelations = relations(followers, ({ one }) => ({
  follower: one(users, {
    fields: [followers.followerId],
    references: [users.id],
    relationName: 'follower',
  }),
  following: one(users, {
    fields: [followers.followingId],
    references: [users.id],
    relationName: 'following',
  }),
}));

// Notifications
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: notificationTypeEnum("type").notNull(),
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  relatedUserId: varchar("related_user_id").references(() => users.id, { onDelete: 'set null' }),
  relatedItemId: varchar("related_item_id"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
  relatedUser: one(users, {
    fields: [notifications.relatedUserId],
    references: [users.id],
  }),
}));

// Zod schemas for validation
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export const insertPortfolioItemSchema = createInsertSchema(portfolioItems).omit({ id: true, createdAt: true });
export type InsertPortfolioItem = z.infer<typeof insertPortfolioItemSchema>;
export type PortfolioItem = typeof portfolioItems.$inferSelect;

export const insertCollaborationSchema = createInsertSchema(collaborations).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCollaboration = z.infer<typeof insertCollaborationSchema>;
export type Collaboration = typeof collaborations.$inferSelect;

export const insertCollaborationParticipantSchema = createInsertSchema(collaborationParticipants).omit({ id: true, joinedAt: true });
export type InsertCollaborationParticipant = z.infer<typeof insertCollaborationParticipantSchema>;
export type CollaborationParticipant = typeof collaborationParticipants.$inferSelect;

export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true, isRead: true });
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

export const insertTipSchema = createInsertSchema(tips).omit({ id: true, createdAt: true, status: true });
export type InsertTip = z.infer<typeof insertTipSchema>;
export type Tip = typeof tips.$inferSelect;

export const insertFollowerSchema = createInsertSchema(followers).omit({ id: true, createdAt: true });
export type InsertFollower = z.infer<typeof insertFollowerSchema>;
export type Follower = typeof followers.$inferSelect;

export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true, isRead: true });
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;
