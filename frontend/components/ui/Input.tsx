/**
 * Input Component
 * ----------------
 * Styled input with label, error message, icon, and suffix support.
 */

"use client";

import React from "react";
import { cn } from "@/lib/utils";

// =============================================================================
// Types
// =============================================================================

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  suffix?: React.ReactNode;
  containerClassName?: string;
}

// =============================================================================
// Component
// =============================================================================

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      suffix,
      containerClassName,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className={cn("space-y-1.5", containerClassName)}>
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-dark-300"
          >
            {label}
          </label>
        )}

        {/* Input wrapper */}
        <div className="relative">
          {/* Left icon */}
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400">
              {leftIcon}
            </div>
          )}

          {/* Input */}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "w-full bg-dark-900/50 border border-dark-600 rounded-xl",
              "px-4 py-3 text-sm text-dark-100 placeholder:text-dark-500",
              "transition-all duration-200",
              "focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50",
              "hover:border-dark-500",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              leftIcon && "pl-10",
              suffix && "pr-20",
              error && "border-danger-500/50 focus:ring-danger-500/50 focus:border-danger-500/50",
              className
            )}
            {...props}
          />

          {/* Suffix */}
          {suffix && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {suffix}
            </div>
          )}
        </div>

        {/* Error message */}
        {error && (
          <p className="text-sm text-danger-400 flex items-center gap-1">
            <span className="inline-block w-1 h-1 rounded-full bg-danger-400" />
            {error}
          </p>
        )}

        {/* Hint text */}
        {hint && !error && (
          <p className="text-xs text-dark-500">{hint}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
