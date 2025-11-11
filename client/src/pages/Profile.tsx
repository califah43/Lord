import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, Music, Users, DollarSign, Settings, Play, Video, FileMusic } from "lucide-react";
import { SiSpotify, SiTiktok, SiYoutube } from "react-icons/si";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { PortfolioItem } from "@shared/schema";
import patternBg from "@assets/generated_images/African_pattern_background_texture_226d5fb7.png";

export default function Profile() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: portfolioItems, isLoading: portfolioLoading } = useQuery<PortfolioItem[]>({
    queryKey: ["/api/portfolio/me"],
    enabled: isAuthenticated,
  });

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      {/* Profile Header */}
      <div className="relative">
        {/* Cover Image */}
        <div
          className="h-64 md:h-80 bg-gradient-to-br from-primary/30 via-accent/20 to-gold/30"
          style={{
            backgroundImage: user.coverImageUrl ? `url(${user.coverImageUrl})` : `url(${patternBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />

        {/* Profile Info */}
        <div className="max-w-6xl mx-auto px-4 -mt-20">
          <div className="flex flex-col md:flex-row gap-6 md:items-end">
            <Avatar className="w-40 h-40 border-4 border-background">
              <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || "User"} />
              <AvatarFallback className="bg-primary text-primary-foreground text-4xl">
                {user.firstName?.[0] || user.email?.[0] || "U"}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="bg-card p-6 rounded-lg">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                  <div>
                    <h1 className="font-display text-3xl font-bold mb-2">
                      {user.firstName} {user.lastName}
                    </h1>
                    {user.location && (
                      <p className="text-muted-foreground flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {user.location}
                      </p>
                    )}
                  </div>
                  <Button variant="outline" className="gap-2" data-testid="button-edit-profile">
                    <Settings className="w-4 h-4" />
                    Edit Profile
                  </Button>
                </div>

                {user.bio && (
                  <p className="text-foreground/80 mb-4">{user.bio}</p>
                )}

                {user.genres && user.genres.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {user.genres.map((genre) => (
                      <Badge key={genre} className="font-accent">
                        {genre}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-6 mb-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-muted-foreground" />
                    <span className="font-accent font-semibold">{user.followersCount || 0}</span>
                    <span className="text-muted-foreground text-sm">Followers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Music className="w-5 h-5 text-muted-foreground" />
                    <span className="font-accent font-semibold">{user.collabCount || 0}</span>
                    <span className="text-muted-foreground text-sm">Collabs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-muted-foreground" />
                    <span className="font-accent font-semibold">${(user.totalTipsReceived || 0) / 100}</span>
                    <span className="text-muted-foreground text-sm">Total Tips</span>
                  </div>
                </div>

                {/* Social Links */}
                <div className="flex items-center gap-3">
                  {user.spotifyUrl && (
                    <a
                      href={user.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover-elevate p-2 rounded-full bg-muted"
                      data-testid="link-spotify"
                    >
                      <SiSpotify className="w-5 h-5" />
                    </a>
                  )}
                  {user.tiktokUrl && (
                    <a
                      href={user.tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover-elevate p-2 rounded-full bg-muted"
                      data-testid="link-tiktok"
                    >
                      <SiTiktok className="w-5 h-5" />
                    </a>
                  )}
                  {user.youtubeUrl && (
                    <a
                      href={user.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover-elevate p-2 rounded-full bg-muted"
                      data-testid="link-youtube"
                    >
                      <SiYoutube className="w-5 h-5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Portfolio Tabs */}
      <div className="max-w-6xl mx-auto px-4 mt-8">
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="w-full md:w-auto">
            <TabsTrigger value="all" className="flex-1 md:flex-initial" data-testid="tab-all">
              All
            </TabsTrigger>
            <TabsTrigger value="tracks" className="flex-1 md:flex-initial" data-testid="tab-tracks">
              Tracks
            </TabsTrigger>
            <TabsTrigger value="videos" className="flex-1 md:flex-initial" data-testid="tab-videos">
              Videos
            </TabsTrigger>
            <TabsTrigger value="collabs" className="flex-1 md:flex-initial" data-testid="tab-collabs">
              Collaborations
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <PortfolioGrid items={portfolioItems} isLoading={portfolioLoading} />
          </TabsContent>

          <TabsContent value="tracks" className="mt-6">
            <PortfolioGrid
              items={portfolioItems?.filter(item => item.type === 'audio')}
              isLoading={portfolioLoading}
            />
          </TabsContent>

          <TabsContent value="videos" className="mt-6">
            <PortfolioGrid
              items={portfolioItems?.filter(item => item.type === 'video')}
              isLoading={portfolioLoading}
            />
          </TabsContent>

          <TabsContent value="collabs" className="mt-6">
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Collaboration history coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function PortfolioGrid({ items, isLoading }: { items?: PortfolioItem[]; isLoading: boolean }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse" data-testid={`skeleton-portfolio-${i}`}>
            <CardContent className="p-0">
              <div className="aspect-square bg-muted" />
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
          <FileMusic className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground mb-4">No portfolio items yet</p>
          <Button data-testid="button-upload-content">Upload Your First Track</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {items.map((item) => (
        <Card key={item.id} className="hover-elevate hover:shadow-lg transition-all overflow-hidden group" data-testid={`portfolio-item-${item.id}`}>
          <CardContent className="p-0">
            <div className="relative aspect-square">
              {item.thumbnailUrl ? (
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary/20 via-accent/20 to-gold/20 flex items-center justify-center">
                  {item.type === 'video' ? (
                    <Video className="w-16 h-16 text-muted-foreground" />
                  ) : (
                    <Music className="w-16 h-16 text-muted-foreground" />
                  )}
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button size="icon" className="rounded-full w-14 h-14 bg-accent hover:bg-accent/90">
                  <Play className="w-6 h-6" fill="currentColor" />
                </Button>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-accent font-semibold line-clamp-1 mb-1">{item.title}</h3>
              {item.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
              )}
              <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Play className="w-3 h-3" />
                  {item.playsCount || 0}
                </span>
                <span>•</span>
                <span>{item.duration ? `${Math.floor(item.duration / 60)}:${(item.duration % 60).toString().padStart(2, '0')}` : '--:--'}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
