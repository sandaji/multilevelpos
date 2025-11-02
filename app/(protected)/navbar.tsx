// app/(protected)/navbar.tsx
"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";

interface NavbarProps {
  onToggleSidebar?: () => void;
  sidebarCollapsed?: boolean;
}

const ROLE_CONFIG = {
  MANAGING_DIRECTOR: { 
    variant: "default" as const, 
    color: "from-purple-500 to-purple-600",
  },
  BRANCH_MANAGER: { 
    variant: "secondary" as const, 
    color: "from-blue-500 to-blue-600",
  },
  ADMIN: { 
    variant: "destructive" as const, 
    color: "from-red-500 to-red-600",
  },
  ACCOUNTANT: { 
    variant: "outline" as const, 
    color: "from-green-500 to-green-600",
  },
  CASHIER: { 
    variant: "secondary" as const, 
    color: "from-orange-500 to-orange-600",
  },
  HR: { 
    variant: "default" as const, 
    color: "from-pink-500 to-pink-600",
  },
} as const;

export default function Navbar({ onToggleSidebar, sidebarCollapsed }: NavbarProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [user, setUser] = useState<any>(null);

  // Safe user data with fallbacks
  const userDisplayName = user?.name || 'User';
  const userInitial = user?.name?.charAt(0)?.toUpperCase() || 'U';
  const userRole = user?.role || 'CASHIER';
  const roleConfig = ROLE_CONFIG[userRole as keyof typeof ROLE_CONFIG] || ROLE_CONFIG.CASHIER;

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

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    } catch (error) {
      console.error("Failed to logout:", error);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
  };

  const formatRoleName = (role: string) => {
    return role?.replace(/_/g, " ").toLowerCase() || 'user';
  };

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  if (!mounted || !user) {
    return (
      <header className="sticky top-0 z-40 w-full border-b bg-white dark:bg-slate-900">
        <div className="flex h-16 items-center px-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
            <div className="flex flex-col space-y-1">
              <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
              <div className="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white dark:bg-slate-900 shadow-sm">
      <div className="flex h-16 items-center px-4 gap-4">
        {/* Hamburger Menu - Far Left */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          className="h-10 w-10 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Toggle sidebar"
        >
          <Icons.menu className="h-5 w-5" />
        </Button>

        {/* Branch Info */}
        {user.branch && (
          <div className="hidden md:flex items-center space-x-2 pl-4 border-l border-slate-200 dark:border-slate-800">
            <Icons.building className="h-4 w-4 text-slate-600 dark:text-slate-400" />
            <span className="text-sm font-medium text-slate-900 dark:text-white">
              {user.branch.name}
            </span>
          </div>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right Section */}
        <div className="flex items-center space-x-2">
          {/* Time - Hidden on mobile */}
          <div className="hidden lg:flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400 px-3">
            <Icons.clock className="h-4 w-4" />
            <span suppressHydrationWarning>
              {mounted
                ? currentTime.toLocaleTimeString("en-KE", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                  })
                : "--:--"}
            </span>
          </div>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="h-10 w-10 rounded-lg"
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            <Icons.sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Icons.moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative h-10 w-10 rounded-lg"
              >
                <Icons.bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white">
                  3
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80" align="end">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Notifications</span>
                <Badge variant="secondary">3 New</Badge>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="max-h-64 overflow-y-auto">
                <DropdownMenuItem className="flex flex-col items-start p-3 cursor-pointer">
                  <div className="flex items-center space-x-2 w-full">
                    <Icons.shoppingCart className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium flex-1">New sale completed</span>
                    <span className="text-xs text-slate-500">2m ago</span>
                  </div>
                  <span className="text-xs text-slate-500 mt-1">
                    Invoice INV-001 for KES 15,000
                  </span>
                </DropdownMenuItem>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="justify-center text-blue-600 cursor-pointer"
                onClick={() => router.push('/notifications')}
              >
                View all notifications
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-10 px-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <div className="flex items-center space-x-3">
                  <div className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-full text-white font-medium text-sm shadow-sm",
                    `bg-gradient-to-br ${roleConfig.color}`
                  )}>
                    {userInitial}
                  </div>
                  <div className="hidden sm:flex flex-col items-start">
                    <span className="text-sm font-medium text-slate-900 dark:text-white">
                      {userDisplayName}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                      {formatRoleName(userRole)}
                    </span>
                  </div>
                  <Icons.chevronDown className="h-4 w-4 text-slate-500" />
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64" align="end" forceMount>
              <DropdownMenuLabel className="p-4">
                <div className="flex items-center space-x-3">
                  <div className={cn(
                    "flex items-center justify-center w-12 h-12 rounded-full text-white font-medium text-lg",
                    `bg-gradient-to-br ${roleConfig.color}`
                  )}>
                    {userInitial}
                  </div>
                  <div className="flex flex-col space-y-1 flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {user.email}
                    </p>
                    <Badge
                      variant={roleConfig.variant}
                      className="text-xs capitalize w-fit"
                    >
                      {formatRoleName(userRole)}
                    </Badge>
                  </div>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              <DropdownMenuGroup className="p-1">
                <DropdownMenuItem 
                  className="flex items-center space-x-2 rounded-lg px-3 py-2 cursor-pointer"
                  onClick={() => router.push('/profile')}
                >
                  <Icons.user className="h-4 w-4 text-slate-500" />
                  <span className="text-sm">Profile & Account</span>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="flex items-center space-x-2 rounded-lg px-3 py-2 cursor-pointer"
                  onClick={() => router.push('/settings')}
                >
                  <Icons.settings className="h-4 w-4 text-slate-500" />
                  <span className="text-sm">Settings</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuGroup className="p-1">
                <DropdownMenuItem 
                  className="flex items-center space-x-2 rounded-lg px-3 py-2 cursor-pointer"
                  onClick={() => router.push('/help')}
                >
                  <Icons.help className="h-4 w-4 text-slate-500" />
                  <span className="text-sm">Help & Support</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="flex items-center space-x-2 rounded-lg px-3 py-2 cursor-pointer text-red-600 focus:bg-red-50 dark:focus:bg-red-950/50 focus:text-red-600"
                onSelect={handleLogout}
              >
                <Icons.logout className="h-4 w-4" />
                <span className="text-sm font-medium">Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Mobile Branch Info */}
      {user.branch && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 px-4 py-2">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <Icons.building className="h-3 w-3 text-slate-500" />
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {user.branch.name}
              </span>
            </div>
            <Badge variant={roleConfig.variant} className="capitalize text-xs">
              {formatRoleName(userRole)}
            </Badge>
          </div>
        </div>
      )}
    </header>
  );
}
