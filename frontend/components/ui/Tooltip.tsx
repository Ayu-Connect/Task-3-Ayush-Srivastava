/**
 * Tooltip Component
 * ------------------
 * Simple hover tooltip for displaying additional information.
 */

"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// =============================================================================
// Types
// =============================================================================

interface TooltipProps {
  children: React.ReactNode;
  content: string;
  position?: "top" | "bottom" | "left" | "right";
  className?: string;
}

// =============================================================================
// Component
// =============================================================================

export function Tooltip({
  children,
  content,
  position = "top",
  className,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  const positions = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  };

  const origins = {
    top: { y: 5, opacity: 0 },
    bottom: { y: -5, opacity: 0 },
    left: { x: 5, opacity: 0 },
    right: { x: -5, opacity: 0 },
  };

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={origins[position]}
            animate={{ x: 0, y: 0, opacity: 1 }}
            exit={origins[position]}
            transition={{ duration: 0.15 }}
            className={cn(
              "absolute z-50 whitespace-nowrap",
              "px-3 py-1.5 text-xs font-medium",
              "bg-dark-700 text-dark-200 rounded-lg",
              "border border-dark-600 shadow-lg",
              "pointer-events-none",
              positions[position],
              className
            )}
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
