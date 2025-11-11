import { Music } from "lucide-react";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative">
        <div className="absolute inset-0 bg-accent rounded-full blur-sm opacity-50" />
        <Music className="relative w-8 h-8 text-accent" />
      </div>
      <span className="font-display text-2xl font-bold bg-gradient-to-r from-primary via-accent to-gold bg-clip-text text-transparent">
        AfroSphere
      </span>
    </div>
  );
}
