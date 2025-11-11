import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Heart, MessageCircle, Share2, DollarSign, Play, Music } from "lucide-react";
import type { PortfolioItem, User } from "@shared/schema";
import { useState } from "react";

export default function Home() {
  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
            Welcome to AfroSphere
          </h1>
          <p className="text-muted-foreground">
            Discover trending tracks and connect with talented creators
          </p>
        </div>

        {/* Trending Section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-semibold">Trending Now</h2>
            <Button variant="ghost" data-testid="button-view-all-trending">
              View All
            </Button>
          </div>
          <TrendingTracks />
        </section>

        {/* Feed Section */}
        <section>
          <h2 className="font-display text-2xl font-semibold mb-6">Latest Uploads</h2>
          <FeedContent />
        </section>
      </div>
    </div>
  );
}

function TrendingTracks() {
  const { data: tracks, isLoading } = useQuery<PortfolioItem[]>({
    queryKey: ["/api/portfolio/trending"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse" data-testid={`skeleton-trending-${i}`}>
            <CardContent className="p-6">
              <div className="h-48 bg-muted rounded-lg mb-4" />
              <div className="h-4 bg-muted rounded w-3/4 mb-2" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!tracks?.length) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Music className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No trending tracks yet. Be the first to upload!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {tracks.map((track, index) => (
        <Card key={track.id} className="hover-elevate hover:shadow-lg transition-all group" data-testid={`card-trending-${track.id}`}>
          <CardContent className="p-0">
            <div className="relative aspect-square">
              {track.thumbnailUrl ? (
                <img
                  src={track.thumbnailUrl}
                  alt={track.title}
                  className="w-full h-full object-cover rounded-t-lg"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary/20 via-accent/20 to-gold/20 flex items-center justify-center rounded-t-lg">
                  <Music className="w-16 h-16 text-muted-foreground" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button size="icon" className="rounded-full w-16 h-16 bg-accent hover:bg-accent/90" data-testid={`button-play-${track.id}`}>
                  <Play className="w-8 h-8" fill="currentColor" />
                </Button>
              </div>
              {index < 3 && (
                <Badge className="absolute top-2 right-2 bg-gold text-gold-foreground">
                  #{index + 1}
                </Badge>
              )}
            </div>
            <div className="p-4">
              <h3 className="font-accent font-semibold text-lg mb-1 line-clamp-1">{track.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-1">{track.description}</p>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Heart className="w-4 h-4" />
                  <span>{track.likesCount || 0}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Play className="w-4 h-4" />
                  <span>{track.playsCount || 0}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function FeedContent() {
  const { data: items, isLoading } = useQuery<(PortfolioItem & { user?: User })[]>({
    queryKey: ["/api/portfolio/feed"],
  });

  const [tipModalOpen, setTipModalOpen] = useState(false);
  const [selectedCreator, setSelectedCreator] = useState<User | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse" data-testid={`skeleton-feed-${i}`}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-muted" />
                <div className="flex-1">
                  <div className="h-4 bg-muted rounded w-1/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-1/6" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-muted rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!items?.length) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Music className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground mb-4">Your feed is empty. Follow creators to see their latest uploads!</p>
          <Button data-testid="button-discover-creators">Discover Creators</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {items.map((item) => (
        <Card key={item.id} className="overflow-hidden" data-testid={`card-feed-${item.id}`}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={item.user?.profileImageUrl || undefined} alt={item.user?.firstName || "Creator"} />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {item.user?.firstName?.[0] || "C"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-accent font-semibold">
                    {item.user?.firstName} {item.user?.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground">2 hours ago</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" data-testid={`button-follow-${item.userId}`}>
                Follow
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="p-0">
            {item.type === 'video' && item.thumbnailUrl ? (
              <div className="relative aspect-video bg-black">
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  className="w-full h-full object-contain"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Button size="icon" className="rounded-full w-16 h-16 bg-accent/90 hover:bg-accent backdrop-blur-sm" data-testid={`button-play-video-${item.id}`}>
                    <Play className="w-8 h-8" fill="currentColor" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="relative aspect-[2/1] bg-gradient-to-br from-primary/10 via-accent/5 to-gold/10">
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <Music className="w-16 h-16 text-muted-foreground mb-4" />
                  <h3 className="font-accent font-bold text-2xl mb-2">{item.title}</h3>
                  {item.description && (
                    <p className="text-muted-foreground text-sm max-w-md">{item.description}</p>
                  )}
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex flex-col gap-4 pt-4">
            <div className="flex items-center gap-2 flex-wrap">
              {item.genres?.map((genre) => (
                <Badge key={genre} variant="secondary" className="font-accent text-xs">
                  {genre}
                </Badge>
              ))}
            </div>
            
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" className="gap-2" data-testid={`button-like-${item.id}`}>
                  <Heart className="w-5 h-5" />
                  <span>{item.likesCount || 0}</span>
                </Button>
                <Button variant="ghost" size="sm" className="gap-2" data-testid={`button-comment-${item.id}`}>
                  <MessageCircle className="w-5 h-5" />
                  <span>0</span>
                </Button>
                <Button variant="ghost" size="sm" className="gap-2" data-testid={`button-share-${item.id}`}>
                  <Share2 className="w-5 h-5" />
                </Button>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                className="gap-2 border-accent text-accent hover:bg-accent hover:text-accent-foreground"
                data-testid={`button-tip-${item.id}`}
                onClick={() => {
                  setSelectedCreator(item.user || null);
                  setTipModalOpen(true);
                }}
              >
                <DollarSign className="w-4 h-4" />
                Tip Creator
              </Button>
            </div>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
