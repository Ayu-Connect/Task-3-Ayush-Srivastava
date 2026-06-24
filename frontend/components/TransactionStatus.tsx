/**
 * TransactionStatus Component
 * ----------------------------
 * Displays real-time transaction status with animated transitions.
 * Shows Pending → Confirmed or Failed with explorer link.
 */

"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  CheckCircle2,
  XCircle,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatTxHash } from "@/lib/utils";
import { getExplorerTxUrl } from "@/lib/constants";
import type { TransferStatus } from "@/hooks/useTokenTransfer";

// =============================================================================
// Types
// =============================================================================

interface TransactionStatusProps {
  status: TransferStatus;
  txHash: string | null;
  error: string | null;
  chainId: number | null;
  onReset?: () => void;
}

// =============================================================================
// Component
// =============================================================================

export function TransactionStatus({
  status,
  txHash,
  error,
  chainId,
  onReset,
}: TransactionStatusProps) {
  if (status === "idle") return null;

  const explorerUrl = txHash && chainId ? getExplorerTxUrl(txHash, chainId) : "";

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={status}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
        className="mt-4"
      >
        {/* Pending */}
        {(status === "pending" || status === "validating") && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-primary-500/10 border border-primary-500/20">
            <Loader2 className="h-5 w-5 text-primary-400 animate-spin" />
            <div className="flex-1">
              <p className="text-sm font-medium text-primary-300">
                {status === "validating"
                  ? "Validating transaction..."
                  : "Transaction pending..."}
              </p>
              {txHash && (
                <p className="text-xs text-dark-400 font-mono mt-1">
                  {formatTxHash(txHash)}
                </p>
              )}
            </div>
            <Badge variant="info" dot>
              Pending
            </Badge>
          </div>
        )}

        {/* Confirmed */}
        {status === "confirmed" && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-success-500/10 border border-success-500/20">
            <CheckCircle2 className="h-5 w-5 text-success-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-success-300">
                Transaction confirmed!
              </p>
              {txHash && (
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-dark-400 font-mono">
                    {formatTxHash(txHash)}
                  </p>
                  {explorerUrl && (
                    <a
                      href={explorerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 transition-colors"
                    >
                      View
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="success" dot>
                Confirmed
              </Badge>
              {onReset && (
                <button
                  onClick={onReset}
                  className="text-xs text-dark-500 hover:text-dark-300 transition-colors"
                >
                  Dismiss
                </button>
              )}
            </div>
          </div>
        )}

        {/* Failed */}
        {status === "failed" && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-danger-500/10 border border-danger-500/20">
            <XCircle className="h-5 w-5 text-danger-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-danger-300">
                Transaction failed
              </p>
              {error && (
                <p className="text-xs text-dark-400 mt-1">{error}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="error" dot>
                Failed
              </Badge>
              {onReset && (
                <button
                  onClick={onReset}
                  className="text-xs text-dark-500 hover:text-dark-300 transition-colors"
                >
                  Dismiss
                </button>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
