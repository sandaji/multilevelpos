"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

export interface DashboardCardProps {
  title: string;
  value?: string;
  icon: React.ReactNode;
  trend?: {
    value: string;
    positive: boolean;
  };
  loading?: boolean;
  href?: string; // make it clickable if provided
  className?: string;
  children?: React.ReactNode;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  value,
  icon,
  trend,
  loading = false,
  href,
  className,
  children,
}) => {
  const content = (
    <div
      className={cn(
        "rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-4 shadow-sm transition-all hover:shadow-md hover:scale-[1.01] cursor-pointer",
        className,
        href ? "hover:bg-slate-200 dark:hover:bg-slate-700" : "cursor-default"
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          {icon}
          <span className="font-medium">{title}</span>
        </div>
        {trend && (
          <span
            className={cn(
              "text-sm font-semibold flex items-center",
              trend.positive ? "text-green-500" : "text-red-500"
            )}
          >
            {trend.value}
          </span>
        )}
      </div>

      {loading ? (
        <Skeleton className="h-6 w-24 rounded-md bg-slate-300 dark:bg-slate-700" />
      ) : value ? (
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {value}
        </p>
      ) : null}
      {children}
    </div>
  );

  return href ? (
    <Link href={href} className="block">
      {content}
    </Link>
  ) : (
    content
  );
};
