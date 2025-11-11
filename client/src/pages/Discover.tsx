import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { MapPin, Music, Users, MessageCircle, Heart, Filter, X } from "lucide-react";
import type { User } from "@shared/schema";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Discover() {
  const [filters, setFilters] = useState({
    genre: "",
    location: "",
    experience: 50,
  });
  const [showFilters, setShowFilters] = useState(false);

  const { data: creators, isLoading } = useQuery<User[]>({
    queryKey: ["/api/creators/discover", filters],
  });

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
              Discover Creators
            </h1>
            <p className="text-muted-foreground">
              Find your perfect collaborator based on style, skills, and genre
            </p>
          </div>

          <Sheet open={showFilters} onOpenChange={setShowFilters}>
            <SheetTrigger asChild>
              <Button variant="outline" className="gap-2" data-testid="button-filters">
                <Filter className="w-4 h-4" />
                Filters
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle className="font-display">Filter Creators</SheetTitle>
                <SheetDescription>
                  Narrow down your search to find the perfect match
                </SheetDescription>
              </SheetHeader>
              <FiltersPanel filters={filters} setFilters={setFilters} />
            </SheetContent>
          </Sheet>
        </div>

        {/* Creators Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse" data-testid={`skeleton-creator-${i}`}>
                <CardContent className="p-6">
                  <div className="w-24 h-24 rounded-full bg-muted mx-auto mb-4" />
                  <div className="h-4 bg-muted rounded w-3/4 mx-auto mb-2" />
                  <div className="h-3 bg-muted rounded w-1/2 mx-auto" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : !creators?.length ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">No creators found. Try adjusting your filters.</p>
              <Button onClick={() => setFilters({ genre: "", location: "", experience: 50 })}>
                Reset Filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {creators.map((creator) => (
              <CreatorCard key={creator.id} creator={creator} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CreatorCard({ creator }: { creator: User }) {
  const [isLiked, setIsLiked] = useState(false);

  return (
    <Card className="hover-elevate hover:shadow-lg transition-all overflow-hidden" data-testid={`card-creator-${creator.id}`}>
      {/* Cover Image */}
      <div className="h-32 bg-gradient-to-br from-primary/20 via-accent/20 to-gold/20 relative">
        {creator.coverImageUrl && (
          <img
            src={creator.coverImageUrl}
            alt={`${creator.firstName}'s cover`}
            className="w-full h-full object-cover"
          />
        )}
      </div>

      <CardHeader className="pb-3 -mt-12 relative">
        <div className="flex flex-col items-center">
          <Avatar className="w-24 h-24 border-4 border-card mb-3">
            <AvatarImage src={creator.profileImageUrl || undefined} alt={creator.firstName || "Creator"} />
            <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
              {creator.firstName?.[0] || "C"}
            </AvatarFallback>
          </Avatar>
          <h3 className="font-accent font-bold text-xl text-center">
            {creator.firstName} {creator.lastName}
          </h3>
          {creator.location && (
            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
              <MapPin className="w-3 h-3" />
              {creator.location}
            </p>
          )}
        </div>
      </CardHeader>

      <CardContent className="pb-4">
        {creator.bio && (
          <p className="text-sm text-muted-foreground text-center line-clamp-2 mb-4">
            {creator.bio}
          </p>
        )}

        {creator.genres && creator.genres.length > 0 && (
          <div className="flex flex-wrap gap-2 justify-center mb-4">
            {creator.genres.slice(0, 3).map((genre) => (
              <Badge key={genre} variant="secondary" className="font-accent text-xs">
                {genre}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{creator.followersCount || 0}</span>
          </div>
          <div className="flex items-center gap-1">
            <Music className="w-4 h-4" />
            <span>{creator.collabCount || 0}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex gap-2 pt-4 border-t border-card-border">
        <Button
          variant="outline"
          size="icon"
          className={`hover-elevate ${isLiked ? "text-accent border-accent" : ""}`}
          data-testid={`button-like-creator-${creator.id}`}
          onClick={() => setIsLiked(!isLiked)}
        >
          <Heart className="w-4 h-4" fill={isLiked ? "currentColor" : "none"} />
        </Button>
        <Button
          variant="outline"
          className="flex-1 gap-2"
          data-testid={`button-message-${creator.id}`}
        >
          <MessageCircle className="w-4 h-4" />
          Message
        </Button>
        <Button
          className="flex-1 gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
          data-testid={`button-collab-request-${creator.id}`}
        >
          <Users className="w-4 h-4" />
          Collab
        </Button>
      </CardFooter>
    </Card>
  );
}

function FiltersPanel({ 
  filters, 
  setFilters 
}: { 
  filters: any; 
  setFilters: (filters: any) => void;
}) {
  return (
    <div className="space-y-6 mt-6">
      <div>
        <Label htmlFor="genre" className="text-sm font-accent font-medium mb-2 block">
          Genre
        </Label>
        <Select
          value={filters.genre}
          onValueChange={(value) => setFilters({ ...filters, genre: value })}
        >
          <SelectTrigger id="genre" data-testid="select-genre">
            <SelectValue placeholder="Select genre" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="afrobeats">Afrobeats</SelectItem>
            <SelectItem value="amapiano">Amapiano</SelectItem>
            <SelectItem value="highlife">Highlife</SelectItem>
            <SelectItem value="afro_house">Afro House</SelectItem>
            <SelectItem value="afro_soul">Afro Soul</SelectItem>
            <SelectItem value="hiplife">Hiplife</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="location" className="text-sm font-accent font-medium mb-2 block">
          Location
        </Label>
        <Input
          id="location"
          placeholder="e.g., Lagos, Nairobi, Accra"
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          data-testid="input-location"
        />
      </div>

      <div>
        <Label className="text-sm font-accent font-medium mb-4 block">
          Collaboration Score: {filters.experience}%
        </Label>
        <Slider
          value={[filters.experience]}
          onValueChange={([value]) => setFilters({ ...filters, experience: value })}
          max={100}
          step={1}
          data-testid="slider-experience"
        />
        <p className="text-xs text-muted-foreground mt-2">
          Filter by creator activity and collaboration success rate
        </p>
      </div>

      <div className="flex gap-2 pt-4">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => setFilters({ genre: "", location: "", experience: 50 })}
          data-testid="button-reset-filters"
        >
          <X className="w-4 h-4 mr-2" />
          Reset
        </Button>
        <Button
          className="flex-1 bg-accent hover:bg-accent/90"
          data-testid="button-apply-filters"
        >
          Apply
        </Button>
      </div>
    </div>
  );
}
