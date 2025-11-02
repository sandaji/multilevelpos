// app/(protected)/management/admin/dashboard/page.tsx
"use client";

import { useState, useEffect } from "react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

// Types for our data
interface Branch {
  id: string;
  name: string;
  location: string;
  phone: string;
  email: string | null;
  isActive?: boolean;
  createdAt: string;
}

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  isActive: boolean;
  branch: {
    name: string;
    code: string;
  } | null;
}

interface DashboardStats {
  totalBranches: number;
  activeBranches: number;
  totalUsers: number;
  totalCustomers: number;
  todaySales: number;
  lowStockItems: number;
  pendingTransfers: number;
}

interface DashboardData {
  stats: DashboardStats;
  branches: Branch[];
  users: User[];
  branchPerformance: Array<{
    name: string;
    sales: number;
    transactions: number;
    growth: number;
  }>;
  salesTrend: Array<{
    month: string;
    sales: number;
    target: number;
  }>;
  recentActivities: Array<{
    id: number;
    action: string;
    user: string;
    time: string;
    branch: string;
  }>;
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

interface SalesTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; name: string }>;
  label?: string;
}

const SalesTooltip = ({ active, payload, label }: SalesTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-900 p-3 border border-slate-200 dark:border-slate-700 rounded-lg shadow">
        <p className="text-sm font-medium">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm">
            {entry.name}: {formatCurrency(entry.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function SuperAdminDashboard() {
  const [timeRange, setTimeRange] = useState<"week" | "month" | "quarter">(
    "month"
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );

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

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all data in parallel
      const [statsRes, branchesRes, usersRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/branches"),
        fetch("/api/admin/users"),
      ]);

      if (!statsRes.ok) throw new Error("Failed to fetch stats");
      if (!branchesRes.ok) throw new Error("Failed to fetch branches");
      if (!usersRes.ok) throw new Error("Failed to fetch users");

      const [stats, branches, users] = await Promise.all([
        statsRes.json(),
        branchesRes.json(),
        usersRes.json(),
      ]);

      // Generate mock performance data based on actual branches
      const branchPerformance = branches.map((branch: Branch) => ({
        name: branch.name,
        sales: Math.floor(Math.random() * 500000) + 100000,
        transactions: Math.floor(Math.random() * 300) + 50,
        growth: Math.random() * 30 - 5,
      }));

      setDashboardData({
        stats,
        branches,
        users,
        branchPerformance,
        salesTrend: [
          { month: "Jan", sales: 400000, target: 450000 },
          { month: "Feb", sales: 420000, target: 460000 },
          { month: "Mar", sales: 480000, target: 470000 },
          { month: "Apr", sales: 520000, target: 480000 },
          { month: "May", sales: 580000, target: 490000 },
          { month: "Jun", sales: 620000, target: 500000 },
        ],
        recentActivities: [
          {
            id: 1,
            action: "New user registered",
            user: "System",
            time: "2 mins ago",
            branch: "Nairobi",
          },
          {
            id: 2,
            action: "Stock transfer completed",
            user: "John Manager",
            time: "15 mins ago",
            branch: "Westlands",
          },
          {
            id: 3,
            action: "New branch created",
            user: "Admin User",
            time: "1 hour ago",
            branch: "Kitengela",
          },
          {
            id: 4,
            action: "System backup completed",
            user: "System",
            time: "2 hours ago",
            branch: "All",
          },
          {
            id: 5,
            action: "Low stock alert",
            user: "Inventory System",
            time: "3 hours ago",
            branch: "Mombasa",
          },
        ],
      });
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Icons.spinner className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-lg font-medium text-slate-900 dark:text-white">
            Loading Dashboard
          </p>
          <p className="text-sm text-muted-foreground">
            Fetching data from database...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md mx-auto">
          <Icons.warning className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">
            Error Loading Dashboard
          </h1>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Button
            onClick={fetchDashboardData}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Icons.refresh className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Icons.warning className="h-16 w-16 text-amber-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">
            No Data Available
          </h1>
          <p className="text-muted-foreground mb-6">
            Unable to load dashboard data.
          </p>
          <Button
            onClick={fetchDashboardData}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Icons.refresh className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const {
    stats,
    branches,
    users,
    branchPerformance,
    salesTrend,
    recentActivities,
  } = dashboardData;

  // Calculate user distribution for charts
  const userDistribution = [
    {
      name: "Cashiers",
      value: users.filter((u) => u.role === "CASHIER").length,
    },
    {
      name: "Managers",
      value: users.filter((u) => u.role === "BRANCH_MANAGER").length,
    },
    {
      name: "Accountants",
      value: users.filter((u) => u.role === "ACCOUNTANT").length,
    },
    { name: "HR", value: users.filter((u) => u.role === "HR").length },
    { name: "Admins", value: users.filter((u) => u.role === "ADMIN").length },
    {
      name: "Directors",
      value: users.filter((u) => u.role === "MANAGING_DIRECTOR").length,
    },
  ].filter((item) => item.value > 0);

  const activeUsers = users.length; // All users are considered active in your schema
  const usersByBranch = branches.map((branch) => ({
    branch: branch.name,
    count: users.filter((u) => u.branch?.name === branch.name).length,
  }));

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
            Super Admin Dashboard
          </h1>
          <p className="text-muted-foreground">
            Comprehensive overview of all branches and system performance
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={timeRange === "week" ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeRange("week")}
          >
            Week
          </Button>
          <Button
            variant={timeRange === "month" ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeRange("month")}
          >
            Month
          </Button>
          <Button
            variant={timeRange === "quarter" ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeRange("quarter")}
          >
            Quarter
          </Button>
          <Button onClick={handleLogout} variant="destructive" size="sm">
            <Icons.logout className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/20 dark:to-slate-900 border-blue-100 dark:border-blue-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900 dark:text-blue-100">
              Total Revenue
            </CardTitle>
            <Icons.receipt className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900 dark:text-white">
              {formatCurrency(stats.todaySales)}
            </div>
            <p className="text-xs text-blue-700 dark:text-blue-300">
              Today's sales across all branches
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-white dark:from-green-950/20 dark:to-slate-900 border-green-100 dark:border-green-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-900 dark:text-green-100">
              Active Branches
            </CardTitle>
            <Icons.building className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900 dark:text-white">
              {stats.activeBranches}
              <span className="text-sm font-normal text-green-700 dark:text-green-300 ml-1">
                / {stats.totalBranches}
              </span>
            </div>
            <p className="text-xs text-green-700 dark:text-green-300">
              {stats.totalBranches - stats.activeBranches} inactive branches
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-white dark:from-purple-950/20 dark:to-slate-900 border-purple-100 dark:border-purple-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-900 dark:text-purple-100">
              System Users
            </CardTitle>
            <Icons.users className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900 dark:text-white">
              {stats.totalUsers}
            </div>
            <p className="text-xs text-purple-700 dark:text-purple-300">
              {usersByBranch.reduce((sum, item) => sum + item.count, 0)} active
              users
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-white dark:from-red-950/20 dark:to-slate-900 border-red-100 dark:border-red-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-900 dark:text-red-100">
              System Alerts
            </CardTitle>
            <Icons.bell className="h-4 w-4 text-red-600 dark:text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-900 dark:text-white">
              {stats.lowStockItems + stats.pendingTransfers}
            </div>
            <p className="text-xs text-red-700 dark:text-red-300">
              {stats.lowStockItems} low stock, {stats.pendingTransfers} pending
              transfers
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Trend Chart */}
        <Card className="lg:col-span-2 shadow-lg border-slate-200 dark:border-slate-700">
          <CardHeader className="bg-slate-50 dark:bg-slate-800/50 border-b">
            <CardTitle className="flex items-center gap-2">
              <Icons.trendingUp className="h-5 w-5 text-green-600" />
              Sales Performance Trend
            </CardTitle>
            <CardDescription>
              Monthly sales vs targets across all branches for {timeRange}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis
                  tickFormatter={(value) => `KES ${value / 1000}k`}
                  stroke="#64748b"
                  fontSize={12}
                />
                <Tooltip content={<SalesTooltip />} />
                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#0088FE"
                  strokeWidth={3}
                  name="Actual Sales"
                  dot={{ fill: "#0088FE", strokeWidth: 2, r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  stroke="#FF8042"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name="Target"
                  dot={{ fill: "#FF8042", strokeWidth: 2, r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Branch Performance */}
        <Card className="shadow-lg border-slate-200 dark:border-slate-700">
          <CardHeader className="bg-slate-50 dark:bg-slate-800/50 border-b">
            <CardTitle className="flex items-center gap-2">
              <Icons.barChart3 className="h-5 w-5 text-blue-600" />
              Branch Performance
            </CardTitle>
            <CardDescription>
              Sales distribution across branches
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={branchPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  stroke="#64748b"
                  fontSize={11}
                />
                <YAxis
                  tickFormatter={(value) => `KES ${value / 1000}k`}
                  stroke="#64748b"
                  fontSize={12}
                />
                <Tooltip
                  formatter={(value) => [
                    formatCurrency(Number(value)),
                    "Sales",
                  ]}
                />
                <Bar
                  dataKey="sales"
                  fill="#0088FE"
                  radius={[4, 4, 0, 0]}
                  name="Sales"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* User Distribution */}
        <Card className="shadow-lg border-slate-200 dark:border-slate-700">
          <CardHeader className="bg-slate-50 dark:bg-slate-800/50 border-b">
            <CardTitle className="flex items-center gap-2">
              <Icons.users className="h-5 w-5 text-purple-600" />
              User Distribution
            </CardTitle>
            <CardDescription>System users by role type</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {userDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={userDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => {
                      if (
                        typeof name === "string" &&
                        typeof percent === "number"
                      ) {
                        return `${name} ${(percent * 100).toFixed(0)}%`;
                      }
                      return "";
                    }}
                    outerRadius={100}
                    innerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                    paddingAngle={2}
                  >
                    {userDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                        stroke="#fff"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, name]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                <Icons.users className="h-12 w-12 mb-2 opacity-50" />
                <p>No user data available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities */}
        <Card className="lg:col-span-2 shadow-lg border-slate-200 dark:border-slate-700">
          <CardHeader className="bg-slate-50 dark:bg-slate-800/50 border-b">
            <CardTitle className="flex items-center gap-2">
              <Icons.activity className="h-5 w-5 text-orange-600" />
              Recent System Activities
            </CardTitle>
            <CardDescription>
              Latest actions across all branches
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start space-x-4 p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                      <Icons.bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">
                      {activity.action}
                    </p>
                    <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Icons.user className="h-3 w-3" />
                        {activity.user}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Icons.building className="h-3 w-3" />
                        {activity.branch}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Icons.clock className="h-3 w-3" />
                        {activity.time}
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-xs bg-slate-100 dark:bg-slate-800"
                  >
                    View
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions & System Status */}
        <div className="space-y-6">
          <Card className="shadow-lg border-slate-200 dark:border-slate-700">
            <CardHeader className="bg-slate-50 dark:bg-slate-800/50 border-b">
              <CardTitle className="flex items-center gap-2">
                <Icons.zap className="h-5 w-5 text-yellow-600" />
                Quick Actions
              </CardTitle>
              <CardDescription>Manage system operations</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center gap-2 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/50"
                >
                  <Icons.user className="h-6 w-6" />
                  <span className="text-xs font-medium">Add User</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center gap-2 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/50"
                >
                  <Icons.building className="h-6 w-6" />
                  <span className="text-xs font-medium">New Branch</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center gap-2 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/50"
                >
                  <Icons.settings className="h-6 w-6" />
                  <span className="text-xs font-medium">System Settings</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center gap-2 border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/50"
                >
                  <Icons.barChart3 className="h-6 w-6" />
                  <span className="text-xs font-medium">Generate Report</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* System Status */}
          <Card className="shadow-lg border-slate-200 dark:border-slate-700">
            <CardHeader className="bg-slate-50 dark:bg-slate-800/50 border-b">
              <CardTitle className="flex items-center gap-2">
                <Icons.server className="h-5 w-5 text-green-600" />
                System Status
              </CardTitle>
              <CardDescription>
                Current system health and status
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Database
                  </span>
                  <Badge
                    variant="default"
                    className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 border-green-200 dark:border-green-700"
                  >
                    <Icons.check className="h-3 w-3 mr-1" />
                    Online
                  </Badge>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    API Services
                  </span>
                  <Badge
                    variant="default"
                    className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 border-green-200 dark:border-green-700"
                  >
                    <Icons.check className="h-3 w-3 mr-1" />
                    Stable
                  </Badge>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Backup System
                  </span>
                  <Badge
                    variant="default"
                    className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 border-blue-200 dark:border-blue-700"
                  >
                    <Icons.clock className="h-3 w-3 mr-1" />
                    Scheduled
                  </Badge>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Security
                  </span>
                  <Badge
                    variant="default"
                    className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 border-green-200 dark:border-green-700"
                  >
                    <Icons.shield className="h-3 w-3 mr-1" />
                    Active
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Branch Quick Overview */}
      <Card className="shadow-lg border-slate-200 dark:border-slate-700">
        <CardHeader className="bg-slate-50 dark:bg-slate-800/50 border-b">
          <CardTitle className="flex items-center gap-2">
            <Icons.building className="h-5 w-5 text-slate-600 dark:text-slate-400" />
            Branch Overview
          </CardTitle>
          <CardDescription>
            Quick status of all {branches.length} branches in the system
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {branches.map((branch) => {
              const branchUsers = users.filter(
                (u) => u.branch?.name === branch.name
              ).length;
              return (
                <div
                  key={branch.id}
                  className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-3 hover:shadow-md transition-shadow bg-white dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-slate-900 dark:text-white truncate">
                      {branch.name}
                    </h4>
                    <Badge
                      variant={branchUsers > 0 ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {branchUsers > 0 ? "Active" : "No Users"}
                    </Badge>
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                    {branch.location}
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="truncate">{branch.phone}</span>
                    <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                      <Icons.user className="h-3 w-3" />
                      {branchUsers}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
