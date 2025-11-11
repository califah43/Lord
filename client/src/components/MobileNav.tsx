import { Home, Compass, Users, MessageCircle, User } from "lucide-react";
import { Link, useLocation } from "wouter";

export function MobileNav() {
  const [location] = useLocation();
  
  const navItems = [
    { icon: Home, label: "Home", path: "/", testId: "nav-home" },
    { icon: Compass, label: "Discover", path: "/discover", testId: "nav-discover" },
    { icon: Users, label: "Collab", path: "/collab", testId: "nav-collab" },
    { icon: MessageCircle, label: "Messages", path: "/messages", testId: "nav-messages" },
    { icon: User, label: "Profile", path: "/profile", testId: "nav-profile" },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-card-border">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map(({ icon: Icon, label, path, testId }) => {
          const isActive = location === path;
          return (
            <Link key={path} href={path}>
              <a
                data-testid={testId}
                className={`flex flex-col items-center justify-center w-full h-full gap-1 hover-elevate rounded-lg transition-colors ${
                  isActive ? "text-accent" : "text-muted-foreground"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-accent font-medium">{label}</span>
              </a>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
