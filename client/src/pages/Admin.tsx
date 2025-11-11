import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Music, DollarSign, TrendingUp } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

type DashboardStats = {
  totalUsers: number;
  totalCreators: number;
  totalTracks: number;
  totalTips: number;
  userGrowth: number;
  trackGrowth: number;
};

export default function Admin() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.userType !== 'admin')) {
      toast({
        title: "Unauthorized",
        description: "You don't have access to this page.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
    }
  }, [isAuthenticated, isLoading, user, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/admin/stats"],
    enabled: isAuthenticated && user?.userType === 'admin',
  });

  if (isLoading || user?.userType !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-8">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-8">
          Admin Dashboard
        </h1>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatsCard
            title="Total Users"
            value={stats?.totalUsers || 0}
            growth={stats?.userGrowth}
            icon={Users}
            loading={statsLoading}
          />
          <StatsCard
            title="Total Creators"
            value={stats?.totalCreators || 0}
            icon={Users}
            loading={statsLoading}
          />
          <StatsCard
            title="Total Tracks"
            value={stats?.totalTracks || 0}
            growth={stats?.trackGrowth}
            icon={Music}
            loading={statsLoading}
          />
          <StatsCard
            title="Total Tips"
            value={`$${((stats?.totalTips || 0) / 100).toFixed(2)}`}
            icon={DollarSign}
            loading={statsLoading}
            valueColor="text-gold"
          />
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-display">Recent Users</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center py-8">User management coming soon</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-display">Platform Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center py-8">Activity logs coming soon</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatsCard({
  title,
  value,
  growth,
  icon: Icon,
  loading,
  valueColor = "text-foreground",
}: {
  title: string;
  value: string | number;
  growth?: number;
  icon: React.ElementType;
  loading: boolean;
  valueColor?: string;
}) {
  if (loading) {
    return (
      <Card className="animate-pulse" data-testid={`skeleton-stat-${title.toLowerCase().replace(' ', '-')}`}>
        <CardContent className="p-6">
          <div className="h-12 bg-muted rounded mb-2" />
          <div className="h-8 bg-muted rounded w-1/2" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover-elevate transition-all" data-testid={`stat-${title.toLowerCase().replace(' ', '-')}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-accent font-medium text-muted-foreground">{title}</p>
          <Icon className="w-5 h-5 text-muted-foreground" />
        </div>
        <p className={`text-3xl font-display font-bold ${valueColor} mb-2`}>{value}</p>
        {growth !== undefined && (
          <div className="flex items-center gap-1 text-sm">
            <TrendingUp className={`w-4 h-4 ${growth >= 0 ? 'text-accent' : 'text-destructive'}`} />
            <span className={growth >= 0 ? 'text-accent' : 'text-destructive'}>
              {growth >= 0 ? '+' : ''}{growth}%
            </span>
            <span className="text-muted-foreground">vs last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
