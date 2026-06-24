/**
 * Card Component
 * ---------------
 * Reusable glassmorphism card with multiple variants.
 * Supports header, body, and footer sections.
 */

"use client";

import React from "react";
import { cn } from "@/lib/utils";

// =============================================================================
// Types
// =============================================================================

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "glass" | "outline" | "gradient";
  /** Optional glow effect on hover */
  glow?: boolean;
}

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface CardBodyProps {
  children: React.ReactNode;
  className?: string;
}

// =============================================================================
// Components
// =============================================================================

export function Card({
  children,
  className,
  variant = "glass",
  glow = false,
}: CardProps) {
  const variants = {
    default: "bg-dark-800 border border-dark-700",
    glass:
      "bg-dark-800/50 backdrop-blur-xl border border-dark-700/50 shadow-glass",
    outline: "bg-transparent border border-dark-600",
    gradient:
      "bg-gradient-to-br from-dark-800/80 to-dark-900/80 backdrop-blur-xl border border-dark-700/50",
  };

  return (
    <div
      className={cn(
        "rounded-2xl transition-all duration-300",
        variants[variant],
        glow && "hover:shadow-glow hover:border-primary-500/30",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }: CardHeaderProps) {
  return (
    <div
      className={cn(
        "px-6 py-4 border-b border-dark-700/50",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardBody({ children, className }: CardBodyProps) {
  return <div className={cn("px-6 py-5", className)}>{children}</div>;
}
