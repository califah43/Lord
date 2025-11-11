// Updated to use DatabaseStorage from javascript_database blueprint
import {
  users,
  portfolioItems,
  collaborations,
  collaborationParticipants,
  messages,
  tips,
  followers,
  notifications,
  type User,
  type UpsertUser,
  type InsertPortfolioItem,
  type PortfolioItem,
  type InsertCollaboration,
  type Collaboration,
  type InsertMessage,
  type Message,
  type InsertTip,
  type Tip,
  type InsertFollower,
  type Follower,
  type InsertNotification,
  type Notification,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Portfolio operations
  getPortfolioItem(id: string): Promise<PortfolioItem | undefined>;
  getPortfolioByUser(userId: string): Promise<PortfolioItem[]>;
  getTrendingPortfolio(): Promise<PortfolioItem[]>;
  getFeedPortfolio(): Promise<PortfolioItem[]>;
  createPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem>;
  
  // Collaboration operations
  getCollaboration(id: string): Promise<Collaboration | undefined>;
  getCollaborationsByUser(userId: string): Promise<Collaboration[]>;
  createCollaboration(collab: InsertCollaboration): Promise<Collaboration>;
  
  // Message operations
  getConversations(userId: string): Promise<any[]>;
  getMessages(userId: string, otherUserId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  
  // Tip operations
  createTip(tip: InsertTip): Promise<Tip>;
  
  // Follow operations
  followUser(follower: InsertFollower): Promise<Follower>;
  unfollowUser(followerId: string, followingId: string): Promise<void>;
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotifications(userId: string): Promise<Notification[]>;
  markNotificationRead(id: string): Promise<void>;
  
  // Discovery operations
  discoverCreators(filters?: any): Promise<User[]>;
  
  // Admin operations
  getDashboardStats(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Portfolio operations
  async getPortfolioItem(id: string): Promise<PortfolioItem | undefined> {
    const [item] = await db.select().from(portfolioItems).where(eq(portfolioItems.id, id));
    return item;
  }

  async getPortfolioByUser(userId: string): Promise<PortfolioItem[]> {
    return await db
      .select()
      .from(portfolioItems)
      .where(eq(portfolioItems.userId, userId))
      .orderBy(desc(portfolioItems.createdAt));
  }

  async getTrendingPortfolio(): Promise<PortfolioItem[]> {
    return await db
      .select()
      .from(portfolioItems)
      .orderBy(desc(portfolioItems.playsCount))
      .limit(12);
  }

  async getFeedPortfolio(): Promise<PortfolioItem[]> {
    return await db
      .select()
      .from(portfolioItems)
      .orderBy(desc(portfolioItems.createdAt))
      .limit(20);
  }

  async createPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem> {
    const [created] = await db.insert(portfolioItems).values(item).returning();
    return created;
  }

  // Collaboration operations
  async getCollaboration(id: string): Promise<Collaboration | undefined> {
    const [collab] = await db.select().from(collaborations).where(eq(collaborations.id, id));
    return collab;
  }

  async getCollaborationsByUser(userId: string): Promise<Collaboration[]> {
    return await db
      .select()
      .from(collaborations)
      .where(eq(collaborations.creatorId, userId))
      .orderBy(desc(collaborations.updatedAt));
  }

  async createCollaboration(collab: InsertCollaboration): Promise<Collaboration> {
    const [created] = await db.insert(collaborations).values(collab).returning();
    return created;
  }

  // Message operations
  async getConversations(userId: string): Promise<any[]> {
    // Get unique conversation partners with last message
    const conversations = await db
      .select()
      .from(messages)
      .where(or(eq(messages.senderId, userId), eq(messages.receiverId, userId)))
      .orderBy(desc(messages.createdAt))
      .limit(50);
    
    // Group by conversation partner and return unique conversations
    const uniqueConvs = new Map();
    conversations.forEach((msg) => {
      const partnerId = msg.senderId === userId ? msg.receiverId : msg.senderId;
      if (!uniqueConvs.has(partnerId)) {
        uniqueConvs.set(partnerId, msg);
      }
    });
    
    return Array.from(uniqueConvs.values());
  }

  async getMessages(userId: string, otherUserId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(
        or(
          and(eq(messages.senderId, userId), eq(messages.receiverId, otherUserId)),
          and(eq(messages.senderId, otherUserId), eq(messages.receiverId, userId))
        )
      )
      .orderBy(messages.createdAt);
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [created] = await db.insert(messages).values(message).returning();
    return created;
  }

  // Tip operations
  async createTip(tip: InsertTip): Promise<Tip> {
    const [created] = await db.insert(tips).values({ ...tip, status: 'pending' }).returning();
    
    // Update total tips received
    await db
      .update(users)
      .set({ 
        totalTipsReceived: sql`${users.totalTipsReceived} + ${tip.amount}` 
      })
      .where(eq(users.id, tip.toUserId));
    
    return created;
  }

  // Follow operations
  async followUser(follower: InsertFollower): Promise<Follower> {
    const [created] = await db.insert(followers).values(follower).returning();
    
    // Update follower counts
    await db
      .update(users)
      .set({ followersCount: sql`${users.followersCount} + 1` })
      .where(eq(users.id, follower.followingId));
    
    await db
      .update(users)
      .set({ followingCount: sql`${users.followingCount} + 1` })
      .where(eq(users.id, follower.followerId));
    
    return created;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    await db
      .delete(followers)
      .where(
        and(
          eq(followers.followerId, followerId),
          eq(followers.followingId, followingId)
        )
      );
    
    // Update follower counts
    await db
      .update(users)
      .set({ followersCount: sql`${users.followersCount} - 1` })
      .where(eq(users.id, followingId));
    
    await db
      .update(users)
      .set({ followingCount: sql`${users.followingCount} - 1` })
      .where(eq(users.id, followerId));
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [created] = await db.insert(notifications).values(notification).returning();
    return created;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);
  }

  async markNotificationRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  // Discovery operations
  async discoverCreators(filters?: any): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.userType, 'creator'))
      .orderBy(desc(users.followersCount))
      .limit(20);
  }

  // Admin operations
  async getDashboardStats(): Promise<any> {
    const [totalUsersResult] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [totalCreatorsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.userType, 'creator'));
    const [totalTracksResult] = await db.select({ count: sql<number>`count(*)` }).from(portfolioItems);
    const [totalTipsResult] = await db.select({ sum: sql<number>`coalesce(sum(amount), 0)` }).from(tips);

    return {
      totalUsers: totalUsersResult.count || 0,
      totalCreators: totalCreatorsResult.count || 0,
      totalTracks: totalTracksResult.count || 0,
      totalTips: totalTipsResult.sum || 0,
      userGrowth: 0, // Would need historical data
      trackGrowth: 0, // Would need historical data
    };
  }
}

export const storage = new DatabaseStorage();
