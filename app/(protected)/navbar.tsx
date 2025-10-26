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
import { useAuth } from "@/contexts/auth-context";

export default function Navbar() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { user, logout } = useAuth();

  // Ensure theme toggle works only after component mounts
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      logout();
    } catch (error) {
      console.error("Failed to logout:", error);
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "MANAGING_DIRECTOR":
        return "default";
      case "BRANCH_MANAGER":
        return "secondary";
      case "ADMIN":
        return "destructive";
      case "ACCOUNTANT":
        return "outline";
      case "CASHIER":
        return "secondary";
      case "HR":
        return "default";
      default:
        return "outline";
    }
  };

  const formatRoleName = (role: string) => {
    return role.replace(/_/g, " ").toLowerCase();
  };

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  if (!user) return null;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
      <div className="container flex h-16 items-center">
        {/* Logo Section */}
        <div className="flex items-center space-x-4">
          <a className="flex items-center space-x-3 group" href="/dashboard">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg shadow-md group-hover:shadow-lg transition-all duration-200">
              <Icons.logo className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                LUNATECH POS
              </span>
              <span className="text-xs text-muted-foreground -mt-1">
                Multi-Branch System
              </span>
            </div>
          </a>

          {/* Branch & Role Info - Desktop */}
          <div className="hidden md:flex items-center space-x-3 pl-4 border-l border-slate-200 dark:border-slate-700">
            {user.branch && (
              <div className="flex items-center space-x-2">
                <Icons.building className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">
                  {user.branch.name}
                </span>
                <Badge variant="outline" className="text-xs font-mono">
                  {user.branch.code}
                </Badge>
              </div>
            )}
            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700" />
            <Badge
              variant={getRoleBadgeVariant(user.role)}
              className="capitalize text-xs"
            >
              {formatRoleName(user.role)}
            </Badge>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex flex-1 items-center justify-end space-x-3">
          {/* Quick Stats - Desktop */}
          <div className="hidden lg:flex items-center space-x-6 text-sm">
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Icons.clock className="h-4 w-4" />
              <span suppressHydrationWarning>
                {mounted
                  ? new Date().toLocaleTimeString("en-KE", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })
                  : "--:--"}
              </span>
            </div>
            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700" />
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-green-600 dark:text-green-400 font-medium">
                System Online
              </span>
            </div>
          </div>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="relative h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            <Icons.sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Icons.moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          {/* Notifications */}
          <Button
            variant="ghost"
            size="icon"
            className="relative h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Icons.bell className="h-4 w-4" />
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white">
              3
            </span>
            <span className="sr-only">Notifications</span>
          </Button>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white font-medium text-sm shadow-sm">
                    {user.firstName[0].toUpperCase()}
                  </div>
                  <div className="hidden sm:flex flex-col items-start">
                    <span className="text-sm font-medium text-foreground">
                      {user.firstName} {user.lastName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {user.branch?.name || "Main Branch"}
                    </span>
                  </div>
                  <Icons.chevronDown className="h-4 w-4 text-muted-foreground" />
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-64 rounded-xl shadow-lg border-slate-200 dark:border-slate-700"
              align="end"
              forceMount
            >
              <DropdownMenuLabel className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white font-medium">
                    {user.firstName[0].toUpperCase()}
                  </div>
                  <div className="flex flex-col space-y-1 flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.email}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge
                        variant={getRoleBadgeVariant(user.role)}
                        className="text-xs capitalize"
                      >
                        {formatRoleName(user.role)}
                      </Badge>
                      {user.branch && (
                        <Badge variant="outline" className="text-xs">
                          {user.branch.code}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-700" />

              <DropdownMenuGroup className="p-1">
                <DropdownMenuItem className="flex items-center space-x-2 rounded-lg px-3 py-2 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <Icons.user className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Profile & Account</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="flex items-center space-x-2 rounded-lg px-3 py-2 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <Icons.settings className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="flex items-center space-x-2 rounded-lg px-3 py-2 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <Icons.bell className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Notifications</span>
                  <Badge variant="destructive" className="ml-auto text-xs">
                    3
                  </Badge>
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-700" />

              <DropdownMenuGroup className="p-1">
                <DropdownMenuItem className="flex items-center space-x-2 rounded-lg px-3 py-2 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <Icons.help className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Help & Support</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="flex items-center space-x-2 rounded-lg px-3 py-2 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <Icons.fileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Documentation</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-700" />

              <DropdownMenuItem
                className="flex items-center space-x-2 rounded-lg px-3 py-2 cursor-pointer text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-700 dark:hover:text-red-400 transition-colors focus:text-red-600"
                onSelect={handleLogout}
              >
                <Icons.logout className="h-4 w-4" />
                <span className="text-sm font-medium">Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Mobile Branch & Role Info */}
      <div className="md:hidden border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
        <div className="container py-2">
          <div className="flex items-center justify-between text-xs">
            {user.branch && (
              <div className="flex items-center space-x-2">
                <Icons.building className="h-3 w-3 text-muted-foreground" />
                <span className="font-medium">{user.branch.name}</span>
              </div>
            )}
            <Badge
              variant={getRoleBadgeVariant(user.role)}
              className="capitalize text-xs"
            >
              {formatRoleName(user.role)}
            </Badge>
          </div>
        </div>
      </div>
    </header>
  );
}