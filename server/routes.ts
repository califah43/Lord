// Backend routes for AfroSphere
import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-11-20.acacia",
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware setup
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Portfolio routes
  app.get('/api/portfolio/trending', async (req, res) => {
    try {
      const items = await storage.getTrendingPortfolio();
      res.json(items);
    } catch (error) {
      console.error("Error fetching trending portfolio:", error);
      res.status(500).json({ message: "Failed to fetch trending items" });
    }
  });

  app.get('/api/portfolio/feed', async (req, res) => {
    try {
      const items = await storage.getFeedPortfolio();
      // TODO: Join with user data for complete feed items
      res.json(items);
    } catch (error) {
      console.error("Error fetching feed:", error);
      res.status(500).json({ message: "Failed to fetch feed" });
    }
  });

  app.get('/api/portfolio/me', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const items = await storage.getPortfolioByUser(userId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching user portfolio:", error);
      res.status(500).json({ message: "Failed to fetch portfolio" });
    }
  });

  app.post('/api/portfolio', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const item = await storage.createPortfolioItem({
        ...req.body,
        userId,
      });
      res.json(item);
    } catch (error) {
      console.error("Error creating portfolio item:", error);
      res.status(500).json({ message: "Failed to create portfolio item" });
    }
  });

  // Creator discovery routes
  app.get('/api/creators/discover', async (req, res) => {
    try {
      const filters = req.query;
      const creators = await storage.discoverCreators(filters);
      res.json(creators);
    } catch (error) {
      console.error("Error discovering creators:", error);
      res.status(500).json({ message: "Failed to discover creators" });
    }
  });

  app.get('/api/users/:userId', async (req, res) => {
    try {
      const user = await storage.getUser(req.params.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Collaboration routes
  app.get('/api/collaborations/me', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const collabs = await storage.getCollaborationsByUser(userId);
      // TODO: Join with creator and participant data
      res.json(collabs);
    } catch (error) {
      console.error("Error fetching collaborations:", error);
      res.status(500).json({ message: "Failed to fetch collaborations" });
    }
  });

  app.post('/api/collaborations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const collab = await storage.createCollaboration({
        ...req.body,
        creatorId: userId,
      });
      res.json(collab);
    } catch (error) {
      console.error("Error creating collaboration:", error);
      res.status(500).json({ message: "Failed to create collaboration" });
    }
  });

  // Message routes
  app.get('/api/messages/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await storage.getConversations(userId);
      // TODO: Enrich with user data and unread counts
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.get('/api/messages/:otherUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getMessages(userId, req.params.otherUserId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const message = await storage.createMessage({
        ...req.body,
        senderId: userId,
      });
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Tip/Payment routes
  app.post('/api/tips/create', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { toUserId, amount, message } = req.body;

      // Create Stripe payment intent
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amount, // already in cents
        currency: "usd",
        metadata: {
          fromUserId: userId,
          toUserId,
        },
      });

      // Create tip record
      const tip = await storage.createTip({
        fromUserId: userId,
        toUserId,
        amount,
        message,
        stripePaymentIntentId: paymentIntent.id,
      });

      // Create notification
      const toUser = await storage.getUser(toUserId);
      const fromUser = await storage.getUser(userId);
      
      await storage.createNotification({
        userId: toUserId,
        type: 'tip',
        title: 'New Tip Received!',
        message: `${fromUser?.firstName} ${fromUser?.lastName} tipped you $${(amount / 100).toFixed(2)}`,
        relatedUserId: userId,
        relatedItemId: tip.id,
      });

      res.json({ 
        tip, 
        clientSecret: paymentIntent.client_secret 
      });
    } catch (error: any) {
      console.error("Error creating tip:", error);
      res.status(500).json({ message: error.message || "Failed to create tip" });
    }
  });

  // Follow routes
  app.post('/api/follow', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { followingId } = req.body;
      
      const follow = await storage.followUser({
        followerId: userId,
        followingId,
      });

      // Create notification
      const follower = await storage.getUser(userId);
      await storage.createNotification({
        userId: followingId,
        type: 'follower',
        title: 'New Follower',
        message: `${follower?.firstName} ${follower?.lastName} started following you`,
        relatedUserId: userId,
      });

      res.json(follow);
    } catch (error) {
      console.error("Error following user:", error);
      res.status(500).json({ message: "Failed to follow user" });
    }
  });

  app.post('/api/unfollow', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { followingId } = req.body;
      
      await storage.unfollowUser(userId, followingId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unfollowing user:", error);
      res.status(500).json({ message: "Failed to unfollow user" });
    }
  });

  // Notification routes
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.patch('/api/notifications/:id/read', isAuthenticated, async (req, res) => {
    try {
      await storage.markNotificationRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to update notification" });
    }
  });

  // Admin routes
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.userType !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time messaging (referenced from javascript_websocket blueprint)
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');

    ws.on('message', (data: string) => {
      try {
        const message = JSON.parse(data.toString());
        // Broadcast message to relevant users
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(message));
          }
        });
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  return httpServer;
}
