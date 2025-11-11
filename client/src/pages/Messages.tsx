import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Send, Paperclip, MessageCircle } from "lucide-react";
import type { Message, User } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { useWebSocket } from "@/hooks/useWebSocket";
import { apiRequest, queryClient } from "@/lib/queryClient";

type Conversation = {
  user: User;
  lastMessage: Message;
  unreadCount: number;
};

export default function Messages() {
  const { user: currentUser } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);

  const { data: conversations, isLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/messages/conversations"],
  });

  return (
    <div className="h-[calc(100vh-4rem)] pb-16 md:pb-0">
      <div className="max-w-7xl mx-auto h-full">
        <div className="grid grid-cols-1 md:grid-cols-3 h-full">
          {/* Conversations List */}
          <div className="border-r border-border md:col-span-1 bg-card overflow-hidden flex flex-col">
            <div className="p-4 border-b border-border">
              <h2 className="font-display text-2xl font-bold mb-4">Messages</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search conversations..."
                  className="pl-10"
                  data-testid="input-search-conversations"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {isLoading ? (
                <div className="p-4 space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-3 animate-pulse" data-testid={`skeleton-conversation-${i}`}>
                      <div className="w-12 h-12 rounded-full bg-muted" />
                      <div className="flex-1">
                        <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                        <div className="h-3 bg-muted rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : !conversations?.length ? (
                <div className="p-8 text-center">
                  <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground text-sm">No conversations yet</p>
                  <p className="text-muted-foreground text-xs mt-1">Start collaborating to begin messaging</p>
                </div>
              ) : (
                <div>
                  {conversations.map((conv) => (
                    <button
                      key={conv.user.id}
                      onClick={() => setSelectedConversation(conv.user.id)}
                      data-testid={`conversation-${conv.user.id}`}
                      className={`w-full p-4 flex items-center gap-3 hover-elevate transition-colors border-b border-border/50 ${
                        selectedConversation === conv.user.id ? "bg-muted/50" : ""
                      }`}
                    >
                      <div className="relative">
                        <Avatar>
                          <AvatarImage src={conv.user.profileImageUrl || undefined} alt={conv.user.firstName || "User"} />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {conv.user.firstName?.[0] || "U"}
                          </AvatarFallback>
                        </Avatar>
                        {conv.unreadCount > 0 && (
                          <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center bg-accent text-accent-foreground text-xs">
                            {conv.unreadCount}
                          </Badge>
                        )}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-accent font-semibold text-sm">
                          {conv.user.firstName} {conv.user.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {conv.lastMessage.content || "Sent a file"}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {new Date(conv.lastMessage.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className="hidden md:flex md:col-span-2 flex-col bg-background">
            {selectedConversation ? (
              <ChatWindow userId={selectedConversation} currentUser={currentUser} />
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Select a conversation to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChatWindow({ userId, currentUser }: { userId: string; currentUser: User | undefined }) {
  const [message, setMessage] = useState("");
  const { lastMessage, sendMessage, isConnected } = useWebSocket();

  const { data: otherUser } = useQuery<User>({
    queryKey: ["/api/users", userId],
  });

  const { data: messages, isLoading } = useQuery<Message[]>({
    queryKey: ["/api/messages", userId],
  });

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest("POST", "/api/messages", {
        receiverId: userId,
        content,
      });
      return response.json();
    },
    onSuccess: (newMessage) => {
      // Send via WebSocket for real-time delivery
      if (currentUser) {
        sendMessage({
          type: 'message',
          senderId: currentUser.id,
          receiverId: userId,
          content: message,
          timestamp: new Date().toISOString(),
        });
      }
      // Optimistically update the cache
      queryClient.setQueryData(["/api/messages", userId], (old: Message[] = []) => [...old, newMessage]);
      queryClient.invalidateQueries({ queryKey: ["/api/messages/conversations"] });
    },
  });

  // Listen for incoming WebSocket messages
  useEffect(() => {
    if (!lastMessage || !currentUser) return;
    
    // Only handle messages in this conversation
    if (
      (lastMessage.senderId === userId && lastMessage.receiverId === currentUser.id) ||
      (lastMessage.senderId === currentUser.id && lastMessage.receiverId === userId)
    ) {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", userId] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/conversations"] });
    }
  }, [lastMessage, userId, currentUser]);

  const handleSend = () => {
    if (!message.trim()) return;
    sendMutation.mutate(message);
    setMessage("");
  };

  return (
    <>
      {/* Chat Header */}
      <div className="p-4 border-b border-border flex items-center gap-3">
        <Avatar>
          <AvatarImage src={otherUser?.profileImageUrl || undefined} alt={otherUser?.firstName || "User"} />
          <AvatarFallback className="bg-primary text-primary-foreground">
            {otherUser?.firstName?.[0] || "U"}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-accent font-semibold">
            {otherUser?.firstName} {otherUser?.lastName}
          </p>
          <p className="text-xs text-muted-foreground">{otherUser?.bio}</p>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full" />
          </div>
        ) : !messages?.length ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground text-sm">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isSent = msg.senderId === currentUser?.id;
            return (
              <div
                key={msg.id}
                className={`flex ${isSent ? "justify-end" : "justify-start"}`}
                data-testid={`message-${msg.id}`}
              >
                <div
                  className={`max-w-[70%] rounded-lg p-3 ${
                    isSent
                      ? "bg-accent text-accent-foreground"
                      : "bg-muted"
                  }`}
                >
                  {msg.fileUrl && (
                    <div className="mb-2 p-2 bg-background/10 rounded flex items-center gap-2">
                      <Paperclip className="w-4 h-4" />
                      <span className="text-sm">{msg.fileName}</span>
                    </div>
                  )}
                  {msg.content && <p className="text-sm">{msg.content}</p>}
                  <p className="text-xs opacity-70 mt-1">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" data-testid="button-attach-file">
            <Paperclip className="w-5 h-5" />
          </Button>
          <Input
            placeholder="Type a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSend()}
            data-testid="input-message"
            className="flex-1"
          />
          <Button
            onClick={handleSend}
            disabled={!message.trim()}
            className="bg-accent hover:bg-accent/90"
            data-testid="button-send-message"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </>
  );
}
