// app/(protected)/sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/auth-context";
import { useTheme } from "next-themes";

// Define the valid icon keys from your Icons component
type IconKey = keyof typeof Icons;

interface SidebarNavItem {
  href: string;
  title: string;
  icon: IconKey;
  badge?: string;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline";
}

export default function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const { user, hasPermission } = useAuth();
  const { theme } = useTheme();

  const mainNavItems: SidebarNavItem[] = [
    {
      title: "Dashboard",
      href: "/management/branchmanager/dashboard",
      icon: "fileText",
      badge: "New",
      badgeVariant: "default",
    },
    {
      title: "Point of Sale",
      href: "/sales",
      icon: "shoppingCart",
      badge: "POS",
      badgeVariant: "secondary",
    },
    {
      title: "Inventory",
      href: "/inventory",
      icon: "package",
    },
    {
      title: "Transfers",
      href: "/transfers",
      icon: "building",
      badge: "3",
      badgeVariant: "destructive",
    },
    {
      title: "Customers",
      href: "/customers",
      icon: "user",
    },
    {
      title: "Reports",
      href: "/reports",
      icon: "barChart3",
    },
  ];

  const adminNavItems: SidebarNavItem[] = [
    {
      title: "Super Admin Dashboard",
      href: "/management/admin/dashboard",
      icon: "settings",
    },
    {
      title: "Employees",
      href: "/employees",
      icon: "users",
    },
    {
      title: "Branches",
      href: "/branches",
      icon: "building",
    },
  ];

  const managementItems: SidebarNavItem[] = [
    {
      title: "Settings",
      href: "/settings",
      icon: "settings",
    },
    {
      title: "Help & Support",
      href: "/help",
      icon: "help",
    },
  ];

  // Safe icon getter function
  const getIcon = (iconKey: IconKey) => {
    return Icons[iconKey] || Icons.file;
  };

  // Filter navigation based on user permissions
  const filteredMainNav = mainNavItems.filter(item => {
    if (item.href === "/management/admin/dashboard") {
      return hasPermission(["MANAGING_DIRECTOR", "ADMIN"]);
    }
    return true;
  });

  const filteredAdminNav = hasPermission(["MANAGING_DIRECTOR", "ADMIN", "HR"]) 
    ? adminNavItems 
    : [];

  return (
    <nav
      className={cn(
        "hidden border-r bg-gradient-to-b from-background to-slate-50/80 dark:from-slate-950 dark:to-slate-900/95 lg:block lg:w-64 relative backdrop-blur-sm",
        className
      )}
    >
      {/* Logo Section */}
      <div className="flex items-center space-x-3 p-6 border-b border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-lg shadow-blue-500/20">
          <Icons.logo className="h-5 w-5 text-white" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-lg bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 bg-clip-text text-transparent">
            LUNATECH
          </span>
          <span className="text-xs text-slate-600 dark:text-slate-400 -mt-1 font-medium">
            POS System
          </span>
        </div>
      </div>

      <div className="space-y-6 py-6">
        {/* Main Navigation */}
        <div className="px-4">
          <div className="space-y-1">
            <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Main Menu
            </h3>
            <nav className="grid gap-1">
              {filteredMainNav.map((item, index) => {
                const Icon = getIcon(item.icon);
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                
                return (
                  <Link key={index} href={item.href}>
                    <div
                      className={cn(
                        "group flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 cursor-pointer border border-transparent",
                        isActive
                          ? "bg-blue-500/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 shadow-sm shadow-blue-500/5"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-sm"
                      )}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={cn(
                          "flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200",
                          isActive
                            ? "bg-blue-500/20 text-blue-600 dark:text-blue-400"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 group-hover:bg-blue-500/10 group-hover:text-blue-600 dark:group-hover:text-blue-400"
                        )}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="font-medium">{item.title}</span>
                      </div>
                      {item.badge && (
                        <Badge 
                          variant={item.badgeVariant || "default"} 
                          className={cn(
                            "text-xs px-2 py-1 min-w-[20px] text-center transition-all",
                            isActive && item.badgeVariant === "default" 
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"
                              : isActive 
                                ? "bg-white/80 text-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                                : ""
                          )}
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Admin Navigation */}
        {filteredAdminNav.length > 0 && (
          <div className="px-4">
            <div className="space-y-1">
              <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Administration
              </h3>
              <nav className="grid gap-1">
                {filteredAdminNav.map((item, index) => {
                  const Icon = getIcon(item.icon);
                  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                  
                  return (
                    <Link key={index} href={item.href}>
                      <div
                        className={cn(
                          "group flex items-center rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 cursor-pointer border border-transparent",
                          isActive
                            ? "bg-purple-500/10 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800 shadow-sm shadow-purple-500/5"
                            : "text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-sm"
                        )}
                      >
                        <div className={cn(
                          "flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200 mr-3",
                          isActive
                            ? "bg-purple-500/20 text-purple-600 dark:text-purple-400"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 group-hover:bg-purple-500/10 group-hover:text-purple-600 dark:group-hover:text-purple-400"
                        )}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="font-medium">{item.title}</span>
                      </div>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Management Section */}
        <div className="px-4">
          <div className="space-y-1">
            <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Management
            </h3>
            <nav className="grid gap-1">
              {managementItems.map((item, index) => {
                const Icon = getIcon(item.icon);
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                
                return (
                  <Link key={index} href={item.href}>
                    <div
                      className={cn(
                        "group flex items-center rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 cursor-pointer border border-transparent",
                        isActive
                          ? "bg-slate-200/80 dark:bg-slate-700/80 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-600 shadow-sm"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-sm"
                      )}
                    >
                      <div className={cn(
                        "flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200 mr-3",
                        isActive
                          ? "bg-slate-600 text-white dark:bg-slate-500"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 group-hover:bg-slate-600 group-hover:text-white dark:group-hover:bg-slate-500"
                      )}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-medium">{item.title}</span>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Quick Stats Section */}
        <div className="px-4">
          <div className="rounded-xl bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-800/50 dark:to-slate-900/50 p-4 space-y-3 border border-slate-200/60 dark:border-slate-700/60 backdrop-blur-sm">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Quick Stats
            </h4>
            <div className="space-y-2.5">
              <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-white/50 dark:bg-slate-800/30">
                <span className="text-slate-700 dark:text-slate-300 font-medium">Today's Sales</span>
                <span className="font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded text-xs">
                  KES 24,580
                </span>
              </div>
              <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-white/50 dark:bg-slate-800/30">
                <span className="text-slate-700 dark:text-slate-300 font-medium">Pending Transfers</span>
                <Badge variant="destructive" className="text-xs">
                  3
                </Badge>
              </div>
              <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-white/50 dark:bg-slate-800/30">
                <span className="text-slate-700 dark:text-slate-300 font-medium">Low Stock</span>
                <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300 border-amber-200 dark:border-amber-700">
                  5 items
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* System Status */}
        <div className="px-4">
          <div className="flex items-center justify-between text-xs p-3 rounded-lg bg-white/50 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-700/60">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-lg shadow-green-500/25" />
              <span className="text-slate-700 dark:text-slate-300 font-medium">System Online</span>
            </div>
            <span className="text-slate-500 dark:text-slate-400 font-mono text-xs">v1.0.0</span>
          </div>
        </div>
      </div>

      {/* User Info at Bottom */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white text-sm font-medium shadow-sm">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {user?.name}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 capitalize truncate">
              {user?.role?.replace(/_/g, " ").toLowerCase()}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Gradient Overlay */}
      <div className="absolute bottom-16 left-0 right-0 h-8 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </nav>
  );
}