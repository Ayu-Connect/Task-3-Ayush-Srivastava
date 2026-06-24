/**
 * Badge Component
 * ----------------
 * Status badge with success/warning/error/info variants.
 */

"use client";

import React from "react";
import { cn } from "@/lib/utils";

// =============================================================================
// Types
// =============================================================================

interface BadgeProps {
  children: React.ReactNode;
  variant?: "success" | "warning" | "error" | "info" | "neutral";
  size?: "sm" | "md";
  /** Show a pulsing dot indicator */
  dot?: boolean;
  className?: string;
}

// =============================================================================
// Component
// =============================================================================

export function Badge({
  children,
  variant = "neutral",
  size = "sm",
  dot = false,
  className,
}: BadgeProps) {
  const variants = {
    success:
      "bg-success-500/10 text-success-400 border-success-500/20",
    warning:
      "bg-warning-500/10 text-warning-400 border-warning-500/20",
    error:
      "bg-danger-500/10 text-danger-400 border-danger-500/20",
    info:
      "bg-primary-500/10 text-primary-400 border-primary-500/20",
    neutral:
      "bg-dark-700/50 text-dark-400 border-dark-600/50",
  };

  const dotColors = {
    success: "bg-success-400",
    warning: "bg-warning-400",
    error: "bg-danger-400",
    info: "bg-primary-400",
    neutral: "bg-dark-400",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium rounded-full border",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full",
            dotColors[variant],
            variant === "warning" && "animate-pulse"
          )}
        />
      )}
      {children}
    </span>
  );
}
