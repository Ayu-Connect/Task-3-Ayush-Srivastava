/**
 * GasEstimator Component
 * -----------------------
 * Displays estimated gas cost for a token transfer.
 * Shows gas units and cost in ETH with loading skeleton.
 */

"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Fuel, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatEthValue } from "@/lib/utils";

// =============================================================================
// Types
// =============================================================================

interface GasEstimatorProps {
  gasEstimate: bigint | null;
  gasPrice: bigint | null;
  estimatedCost: bigint | null;
  isEstimating: boolean;
  error: string | null;
  show: boolean;
}

// =============================================================================
// Component
// =============================================================================

export function GasEstimator({
  gasEstimate,
  gasPrice,
  estimatedCost,
  isEstimating,
  error,
  show,
}: GasEstimatorProps) {
  if (!show) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        className="overflow-hidden"
      >
        <div className="p-3 rounded-xl bg-dark-900/50 border border-dark-700/30 space-y-2">
          {/* Header */}
          <div className="flex items-center gap-2">
            <Fuel className="h-4 w-4 text-dark-400" />
            <span className="text-xs font-medium text-dark-400 uppercase tracking-wide">
              Gas Estimate
            </span>
          </div>

          {/* Loading State */}
          {isEstimating && (
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-32" />
            </div>
          )}

          {/* Error State */}
          {error && !isEstimating && (
            <div className="flex items-center gap-2 text-xs text-danger-400">
              <AlertCircle className="h-3.5 w-3.5" />
              {error}
            </div>
          )}

          {/* Success State */}
          {!isEstimating && !error && gasEstimate && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-dark-500">Estimated Gas</span>
                <span className="text-dark-300 font-mono">
                  {gasEstimate.toString()} units
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-dark-500">Gas Price</span>
                <span className="text-dark-300 font-mono">
                  {gasPrice
                    ? `${(Number(gasPrice) / 1e9).toFixed(2)} Gwei`
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between text-xs pt-1 border-t border-dark-700/30">
                <span className="text-dark-400 font-medium">
                  Estimated Cost
                </span>
                <span className="text-primary-400 font-mono font-medium">
                  {estimatedCost
                    ? `${formatEthValue(estimatedCost)} ETH`
                    : "—"}
                </span>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
