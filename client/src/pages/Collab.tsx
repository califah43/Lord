import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, Plus, Clock, CheckCircle, XCircle } from "lucide-react";
import type { Collaboration, User } from "@shared/schema";

type CollaborationWithUsers = Collaboration & {
  creator: User;
  participants: Array<{ user: User; accepted: boolean }>;
};

export default function Collab() {
  const { data: collaborations, isLoading } = useQuery<CollaborationWithUsers[]>({
    queryKey: ["/api/collaborations/me"],
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-muted text-muted-foreground';
      case 'review': return 'bg-accent/20 text-accent';
      case 'final': return 'bg-primary/20 text-primary';
      case 'released': return 'bg-gold/20 text-gold';
      case 'cancelled': return 'bg-destructive/20 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
              My Collaborations
            </h1>
            <p className="text-muted-foreground">
              Manage your active projects and collab requests
            </p>
          </div>
          <Button className="gap-2 bg-accent hover:bg-accent/90" data-testid="button-new-collab">
            <Plus className="w-4 h-4" />
            New Collab
          </Button>
        </div>

        {/* Collaborations List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse" data-testid={`skeleton-collab-${i}`}>
                <CardContent className="p-6">
                  <div className="h-6 bg-muted rounded w-1/3 mb-4" />
                  <div className="h-4 bg-muted rounded w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : !collaborations?.length ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">You don't have any collaborations yet</p>
              <Button className="bg-accent hover:bg-accent/90" data-testid="button-find-collaborators">
                Find Collaborators
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {collaborations.map((collab) => (
              <Card key={collab.id} className="hover-elevate hover:shadow-lg transition-all" data-testid={`card-collab-${collab.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="font-display text-xl mb-2">
                        {collab.title}
                      </CardTitle>
                      {collab.description && (
                        <p className="text-muted-foreground text-sm mb-3">
                          {collab.description}
                        </p>
                      )}
                      {collab.genres && collab.genres.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {collab.genres.map((genre) => (
                            <Badge key={genre} variant="secondary" className="font-accent text-xs">
                              {genre}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    <Badge className={`${getStatusColor(collab.status)} font-accent`}>
                      {collab.status}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {/* Creator */}
                      <div className="flex items-center gap-2">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={collab.creator.profileImageUrl || undefined} alt={collab.creator.firstName || "Creator"} />
                          <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                            {collab.creator.firstName?.[0] || "C"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-accent">
                          {collab.creator.firstName} {collab.creator.lastName}
                        </span>
                      </div>

                      {/* Participants */}
                      {collab.participants && collab.participants.length > 0 && (
                        <>
                          <span className="text-muted-foreground">+</span>
                          <div className="flex -space-x-2">
                            {collab.participants.slice(0, 3).map((participant) => (
                              <Avatar key={participant.user.id} className="w-8 h-8 border-2 border-card">
                                <AvatarImage src={participant.user.profileImageUrl || undefined} alt={participant.user.firstName || "User"} />
                                <AvatarFallback className="bg-accent text-accent-foreground text-xs">
                                  {participant.user.firstName?.[0] || "U"}
                                </AvatarFallback>
                              </Avatar>
                            ))}
                            {collab.participants.length > 3 && (
                              <div className="w-8 h-8 rounded-full bg-muted border-2 border-card flex items-center justify-center">
                                <span className="text-xs font-accent">+{collab.participants.length - 3}</span>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" data-testid={`button-view-${collab.id}`}>
                        View Details
                      </Button>
                      {collab.status === 'draft' && (
                        <Button size="sm" className="bg-accent hover:bg-accent/90" data-testid={`button-advance-${collab.id}`}>
                          Submit for Review
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
