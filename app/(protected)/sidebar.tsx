// app/(protected)/sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";

// Define the valid icon keys from your Icons component
type IconKey = keyof typeof Icons;

interface SidebarNavItem {
  href: string;
  title: string;
  icon: IconKey;
  badge?: string;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline";
  roles?: string[];
}

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export default function Sidebar({ collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Failed to parse user:", error);
      }
    }
  }, []);

  const mainNavItems: SidebarNavItem[] = [
    {
      title: "Dashboard",
      href: user?.role === "MANAGING_DIRECTOR" || user?.role === "ADMIN" 
        ? "/management/admin/dashboard" 
        : user?.role === "BRANCH_MANAGER"
        ? "/management/manager/dashboard"
        : "/dashboard",
      icon: "barChart3",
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
      icon: "package",
    },
    {
      title: "Customers",
      href: "/customers",
      icon: "users",
    },
  ];

  const adminNavItems: SidebarNavItem[] = [
    {
      title: "Reports",
      href: "/reports",
      icon: "fileText",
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

  // Check if user has permission
  const hasPermission = (roles?: string[]) => {
    if (!roles || roles.length === 0) return true;
    return user && roles.includes(user.role);
  };

  const filteredAdminNav = hasPermission(["MANAGING_DIRECTOR", "ADMIN", "HR", "ACCOUNTANT"]) 
    ? adminNavItems 
    : [];

  if (!mounted) {
    return null;
  }

  return (
    <>
      {/* Overlay for mobile */}
      {!collapsed && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <nav
        className={cn(
          "fixed lg:sticky top-0 left-0 z-50 h-screen border-r bg-white dark:bg-slate-900 transition-all duration-300 ease-in-out flex flex-col",
          collapsed ? "w-16" : "w-64",
          // Mobile: slide in/out
          !collapsed ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo Section */}
        <div className={cn(
          "flex items-center border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all duration-300",
          collapsed ? "justify-center p-4" : "justify-between p-4"
        )}>
          {!collapsed && (
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-lg">
                <Icons.logo className="h-5 w-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                  LUNATECH
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-400 -mt-1 font-medium">
                  POS System
                </span>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-lg">
              <Icons.logo className="h-5 w-5 text-white" />
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="hidden lg:flex h-8 w-8"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <Icons.chevronRight className="h-4 w-4" />
            ) : (
              <Icons.chevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          {/* Main Navigation */}
          <div className="px-3">
            {!collapsed && (
              <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Main Menu
              </h3>
            )}
            <nav className="space-y-1">
              {mainNavItems.map((item, index) => {
                const Icon = getIcon(item.icon);
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                
                return (
                  <Link key={index} href={item.href}>
                    <div
                      className={cn(
                        "group flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer relative",
                        isActive
                          ? "bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                      )}
                      title={collapsed ? item.title : undefined}
                    >
                      {isActive && (
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-600 rounded-r-full" />
                      )}
                      <div className={cn(
                        "flex items-center justify-center rounded-lg transition-all duration-200 flex-shrink-0",
                        collapsed ? "w-8 h-8" : "w-8 h-8 mr-3",
                        isActive
                          ? "bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400"
                          : "text-slate-600 dark:text-slate-400"
                      )}>
                        <Icon className="h-4 w-4" />
                      </div>
                      {!collapsed && (
                        <>
                          <span className="font-medium flex-1">{item.title}</span>
                          {item.badge && (
                            <Badge 
                              variant={item.badgeVariant || "default"} 
                              className="text-xs px-2 py-0.5"
                            >
                              {item.badge}
                            </Badge>
                          )}
                        </>
                      )}
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Admin Navigation */}
          {filteredAdminNav.length > 0 && (
            <div className="px-3">
              {!collapsed && (
                <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Administration
                </h3>
              )}
              <nav className="space-y-1">
                {filteredAdminNav.map((item, index) => {
                  const Icon = getIcon(item.icon);
                  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                  
                  return (
                    <Link key={index} href={item.href}>
                      <div
                        className={cn(
                          "group flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer relative",
                          isActive
                            ? "bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300"
                            : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                        )}
                        title={collapsed ? item.title : undefined}
                      >
                        {isActive && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-purple-600 rounded-r-full" />
                        )}
                        <div className={cn(
                          "flex items-center justify-center rounded-lg transition-all duration-200 flex-shrink-0",
                          collapsed ? "w-8 h-8" : "w-8 h-8 mr-3",
                          isActive
                            ? "bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400"
                            : "text-slate-600 dark:text-slate-400"
                        )}>
                          <Icon className="h-4 w-4" />
                        </div>
                        {!collapsed && (
                          <span className="font-medium">{item.title}</span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </nav>
            </div>
          )}

          {/* Management Section */}
          <div className="px-3">
            {!collapsed && (
              <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Management
              </h3>
            )}
            <nav className="space-y-1">
              {managementItems.map((item, index) => {
                const Icon = getIcon(item.icon);
                const isActive = pathname === item.href;
                
                return (
                  <Link key={index} href={item.href}>
                    <div
                      className={cn(
                        "group flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer",
                        isActive
                          ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                      )}
                      title={collapsed ? item.title : undefined}
                    >
                      <div className={cn(
                        "flex items-center justify-center rounded-lg transition-all duration-200 flex-shrink-0",
                        collapsed ? "w-8 h-8" : "w-8 h-8 mr-3",
                        isActive
                          ? "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                          : "text-slate-600 dark:text-slate-400"
                      )}>
                        <Icon className="h-4 w-4" />
                      </div>
                      {!collapsed && (
                        <span className="font-medium">{item.title}</span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* User Info at Bottom */}
        {!collapsed && user && (
          <div className="border-t border-slate-200 dark:border-slate-800 p-4 bg-slate-50 dark:bg-slate-900/50">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white text-sm font-medium shadow-sm flex-shrink-0">
                {user.name?.[0]?.toUpperCase() || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {user.name}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 capitalize truncate">
                  {user.role?.replace(/_/g, " ").toLowerCase()}
                </p>
              </div>
            </div>
          </div>
        )}

        {collapsed && user && (
          <div className="border-t border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-900/50 flex justify-center">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white text-sm font-medium shadow-sm">
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
