/**
 * Skeleton Component
 * -------------------
 * Loading placeholder with shimmer animation.
 */

"use client";

import React from "react";
import { cn } from "@/lib/utils";

// =============================================================================
// Types
// =============================================================================

interface SkeletonProps {
  className?: string;
  /** Width in pixels or CSS value */
  width?: string | number;
  /** Height in pixels or CSS value */
  height?: string | number;
  /** Shape variant */
  variant?: "text" | "circular" | "rectangular" | "rounded";
}

// =============================================================================
// Component
// =============================================================================

export function Skeleton({
  className,
  width,
  height,
  variant = "rounded",
}: SkeletonProps) {
  const variants = {
    text: "rounded",
    circular: "rounded-full",
    rectangular: "rounded-none",
    rounded: "rounded-xl",
  };

  return (
    <div
      className={cn(
        "bg-dark-700/50 animate-pulse",
        variants[variant],
        className
      )}
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
      }}
    />
  );
}

/**
 * SkeletonText - Multiple skeleton lines for text loading states
 */
export function SkeletonText({
  lines = 3,
  className,
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className="h-4"
          width={i === lines - 1 ? "60%" : "100%"}
        />
      ))}
    </div>
  );
}
