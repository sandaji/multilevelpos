"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/icons";
import { formatCurrency } from "@/lib/utils";

interface DashboardStats {
  todaySales: number;
  todayTransactions: number;
  lowStockItems: number;
  pendingTransfers: number;
  monthlySales: number;
  customerCount: number;
  pendingApprovals: number;
}

interface RecentActivity {
  id: string;
  type: "sale" | "transfer" | "stock_update";
  description: string;
  timestamp: string;
  user: string;
  amount?: number;
}

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  branchId?: string;
  branch?: {
    id: string;
    name: string;
    code: string;
  };
}

interface LowStockItem {
  id: string;
  itemCode: string;
  description: string;
  quantity: number;
  unit: string;
}

export default function ManagerDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [lowStockItems, setLowStockItems] = useState<LowStockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Get user from localStorage
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, activityRes, stockRes] = await Promise.all([
        fetch("/api/branch/dashboard/stats"),
        fetch("/api/branch/dashboard/activity"),
        fetch("/api/inventory/low-stock"),
      ]);

      if (!statsRes.ok) throw new Error("Failed to fetch stats");
      if (!activityRes.ok) throw new Error("Failed to fetch activity");
      if (!stockRes.ok) throw new Error("Failed to fetch low stock items");

      const [statsData, activityData, stockData] = await Promise.all([
        statsRes.json(),
        activityRes.json(),
        stockRes.json(),
      ]);

      setStats(statsData);
      setRecentActivity(activityData);
      setLowStockItems(stockData);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setError(
        error instanceof Error ? error.message : "Failed to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);
      // Force logout anyway
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6 flex items-center justify-center min-h-96">
        <div className="flex flex-col items-center gap-4">
          <Icons.spinner className="w-8 h-8 animate-spin" />
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex flex-col items-center justify-center min-h-96">
          <Icons.warning className="w-12 h-12 text-red-500 mb-4" />
          <h2 className="text-xl font-bold mb-2">Error Loading Dashboard</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={fetchDashboardData}>
            <Icons.refresh className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Branch Manager Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back,{" "}
            <span className="font-semibold">
              {user?.firstName} {user?.lastName}
            </span>{" "}
            • {user?.branch?.name}
          </p>
        </div>
        <div className="flex items-center gap-4">
          {user?.branch && (
            <Badge variant="secondary" className="text-sm px-3 py-1">
              {user.branch.code}
            </Badge>
          )}
          <Button onClick={fetchDashboardData} variant="outline" size="sm">
            <Icons.refresh className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={handleLogout} variant="destructive" size="sm">
            <Icons.logout className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Today's Sales"
          value={stats?.todaySales || 0}
          icon={<Icons.shoppingCart className="w-4 h-4" />}
          trend="up"
          trendValue="12%"
          format="currency"
        />

        <StatCard
          title="Today's Transactions"
          value={stats?.todayTransactions || 0}
          icon={<Icons.barChart3 className="w-4 h-4" />}
          trend="up"
          trendValue="8%"
        />

        <StatCard
          title="Low Stock Items"
          value={stats?.lowStockItems || 0}
          icon={<Icons.warning className="w-4 h-4" />}
          trend="down"
          trendValue="5%"
          variant="warning"
        />

        <StatCard
          title="Pending Transfers"
          value={stats?.pendingTransfers || 0}
          icon={<Icons.package className="w-4 w-4" />}
          trend="neutral"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions & Performance */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Frequently used operations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <QuickActionButton
                icon={<Icons.shoppingCart className="w-4 h-4" />}
                label="New Sale"
                href="/sales"
                variant="default"
              />
              <QuickActionButton
                icon={<Icons.package className="w-4 h-4" />}
                label="Manage Inventory"
                href="/inventory"
                variant="outline"
              />
              <QuickActionButton
                icon={<Icons.users className="w-4 h-4" />}
                label="View Customers"
                href="/customers"
                variant="outline"
              />
              <QuickActionButton
                icon={<Icons.fileText className="w-4 h-4" />}
                label="Sales Reports"
                href="/reports"
                variant="outline"
              />
              <QuickActionButton
                icon={<Icons.package className="w-4 h-4" />}
                label="Transfer Requests"
                href="/transfers"
                variant="outline"
              />
            </CardContent>
          </Card>

          {/* Monthly Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Icons.trendingUp className="w-5 h-5" />
                Monthly Performance
              </CardTitle>
              <CardDescription>Current month overview</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Monthly Sales:</span>
                  <span className="font-semibold">
                    {formatCurrency(stats?.monthlySales || 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Total Customers:</span>
                  <span className="font-semibold">
                    {stats?.customerCount || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Pending Approvals:</span>
                  <span className="font-semibold">
                    {stats?.pendingApprovals || 0}
                  </span>
                </div>
              </div>
              <div className="pt-4">
                <MonthlySalesChart />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest branch activities</CardDescription>
          </CardHeader>
          <CardContent>
            <RecentActivityList activities={recentActivity} />
          </CardContent>
        </Card>
      </div>

      {/* Stock Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icons.warning className="w-5 h-5 text-amber-500" />
            Low Stock Alerts
          </CardTitle>
          <CardDescription>Items that need immediate attention</CardDescription>
        </CardHeader>
        <CardContent>
          <LowStockAlerts items={lowStockItems} />
        </CardContent>
      </Card>
    </div>
  );
}

// Stat Card Component
interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  format?: "currency" | "number";
  variant?: "default" | "warning";
}

function StatCard({
  title,
  value,
  icon,
  trend,
  trendValue,
  format = "number",
  variant = "default",
}: StatCardProps) {
  const formatValue = (val: number) => {
    if (format === "currency") {
      return formatCurrency(val);
    }
    return val.toLocaleString();
  };

  const getTrendColor = () => {
    if (variant === "warning") return "text-amber-500";
    if (trend === "up") return "text-green-500";
    if (trend === "down") return "text-red-500";
    return "text-gray-500";
  };

  return (
    <Card className={variant === "warning" ? "border-amber-200" : ""}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div
          className={
            variant === "warning"
              ? "text-amber-500"
              : "text-muted-foreground"
          }
        >
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formatValue(value)}</div>
        {trend && trendValue && (
          <p className={`text-xs flex items-center gap-1 ${getTrendColor()}`}>
            {trend === "up" ? "↑" : trend === "down" ? "↓" : "•"} {trendValue}{" "}
            from yesterday
          </p>
        )}
      </CardContent>
    </Card>
  );
}

// Quick Action Button Component
interface QuickActionButtonProps {
  icon: React.ReactNode;
  label: string;
  href: string;
  variant: "default" | "outline";
}

function QuickActionButton({
  icon,
  label,
  href,
  variant,
}: QuickActionButtonProps) {
  const handleClick = () => {
    window.location.href = href;
  };

  return (
    <Button variant={variant} className="w-full justify-start" onClick={handleClick}>
      {icon}
      <span className="ml-2">{label}</span>
    </Button>
  );
}

// Monthly Sales Chart Component
function MonthlySalesChart() {
  const salesData = [
    { day: "1", sales: 12000 },
    { day: "2", sales: 19000 },
    { day: "3", sales: 15000 },
    { day: "4", sales: 22000 },
    { day: "5", sales: 18000 },
    { day: "6", sales: 25000 },
    { day: "7", sales: 21000 },
  ];

  const maxSales = Math.max(...salesData.map((d) => d.sales));

  return (
    <div className="space-y-2">
      <div className="flex items-end gap-1 h-20">
        {salesData.map((data, index) => (
          <div key={index} className="flex flex-col items-center flex-1">
            <div
              className="w-full bg-blue-500 rounded-t transition-all duration-300 hover:bg-blue-600"
              style={{
                height: `${(data.sales / maxSales) * 60}px`,
                minHeight: "4px",
              }}
            />
            <span className="text-xs mt-1 text-muted-foreground">
              {data.day}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Recent Activity List Component
function RecentActivityList({ activities }: { activities: RecentActivity[] }) {
  if (activities.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        No recent activity
      </div>
    );
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "sale":
        return <Icons.shoppingCart className="w-3 h-3" />;
      case "transfer":
        return <Icons.package className="w-3 h-3" />;
      default:
        return <Icons.package className="w-3 h-3" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "sale":
        return "bg-green-500";
      case "transfer":
        return "bg-blue-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="space-y-3">
      {activities.map((activity) => (
        <div
          key={activity.id}
          className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50"
        >
          <div
            className={`${getActivityColor(
              activity.type
            )} rounded-full p-1 mt-0.5 flex-shrink-0 text-white`}
          >
            {getActivityIcon(activity.type)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {activity.description}
            </p>
            <p className="text-xs text-muted-foreground">
              {activity.user} •{" "}
              {new Date(activity.timestamp).toLocaleTimeString()}
            </p>
          </div>
          {activity.amount && (
            <div className="text-sm font-semibold text-green-600 flex-shrink-0">
              {formatCurrency(activity.amount)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// Low Stock Alerts Component
function LowStockAlerts({ items }: { items: LowStockItem[] }) {
  if (items.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        No low stock items - All good! ✓
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.slice(0, 5).map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50"
        >
          <div className="flex items-center gap-3">
            <Icons.package className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="font-medium text-sm">{item.itemCode}</p>
              <p className="text-xs text-muted-foreground">
                {item.description}
              </p>
            </div>
          </div>
          <Badge variant="destructive" className="whitespace-nowrap">
            {item.quantity} {item.unit} left
          </Badge>
        </div>
      ))}
      {items.length > 5 && (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => (window.location.href = "/inventory")}
        >
          View All ({items.length} items)
        </Button>
      )}
    </div>
  );
}
