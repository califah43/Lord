import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Music, Users, DollarSign, Trophy, ArrowRight } from "lucide-react";
import heroImage from "@assets/generated_images/African_music_studio_collaboration_scene_2b6bc15b.png";

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[600px] md:min-h-[700px] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center py-20">
          <h1 className="font-display text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Where African Creativity
            <span className="block mt-2 bg-gradient-to-r from-accent via-primary to-gold bg-clip-text text-transparent">
              Meets the World
            </span>
          </h1>
          <p className="text-lg md:text-xl text-foreground/90 mb-8 max-w-2xl mx-auto leading-relaxed">
            Connect with talented musicians, producers, and sound engineers across Africa. 
            Collaborate on groundbreaking projects, showcase your portfolio, and monetize your craft.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              data-testid="button-get-started"
              onClick={() => window.location.href = "/api/login"}
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-accent font-semibold px-8 py-6 text-lg backdrop-blur-md"
            >
              Get Started
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              data-testid="button-learn-more"
              className="font-accent font-semibold px-8 py-6 text-lg backdrop-blur-md bg-background/50 hover:bg-background/70"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Elevate Your Music Career
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Everything you need to connect, collaborate, and grow as an African creator
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Users,
                title: "Smart Matching",
                description: "Find collaborators based on genre, skills, and creative style",
                color: "accent"
              },
              {
                icon: Music,
                title: "Portfolio Showcase",
                description: "Share your tracks, videos, and projects with the world",
                color: "primary"
              },
              {
                icon: DollarSign,
                title: "Monetize Your Talent",
                description: "Receive tips and build a sustainable music career",
                color: "gold"
              },
              {
                icon: Trophy,
                title: "Challenges & Contests",
                description: "Compete, win prizes, and gain recognition",
                color: "accent"
              }
            ].map(({ icon: Icon, title, description, color }, index) => (
              <Card key={index} className="hover-elevate hover:shadow-lg transition-all duration-300" data-testid={`card-feature-${index}`}>
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-lg bg-${color}/10 flex items-center justify-center mb-4`}>
                    <Icon className={`w-6 h-6 text-${color}`} />
                  </div>
                  <h3 className="font-accent font-semibold text-lg mb-2">{title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-primary/10 via-accent/5 to-gold/10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-6">
            Ready to Join the Community?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Thousands of creators are already collaborating, growing, and earning on AfroSphere
          </p>
          <Button
            size="lg"
            data-testid="button-join-now"
            onClick={() => window.location.href = "/api/login"}
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-accent font-semibold px-12 py-6 text-lg"
          >
            Join AfroSphere Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border">
        <div className="max-w-6xl mx-auto text-center text-muted-foreground text-sm">
          <p>&copy; 2025 AfroSphere. Celebrating African creativity worldwide.</p>
        </div>
      </footer>
    </div>
  );
}
