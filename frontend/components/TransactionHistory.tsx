/**
 * TransactionHistory Component
 * -----------------------------
 * Displays a list of past token transfers as cards.
 * Shows recipient, amount, tx hash, timestamp, status.
 * Uses Framer Motion for staggered list animations.
 */

"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  History,
  ArrowUpRight,
  ArrowDownLeft,
  ExternalLink,
  RefreshCw,
  Inbox,
} from "lucide-react";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  formatAddress,
  formatTokenAmount,
  timeAgo,
  formatTxHash,
} from "@/lib/utils";
import { getExplorerTxUrl, TOKEN_CONFIG } from "@/lib/constants";
import type { TransactionRecord } from "@/hooks/useTransactionHistory";

// =============================================================================
// Types
// =============================================================================

interface TransactionHistoryProps {
  transactions: TransactionRecord[];
  isLoading: boolean;
  error: string | null;
  userAddress: string | null;
  chainId: number | null;
  onRefresh: () => void;
  isConnected: boolean;
}

// =============================================================================
// Transaction Row Sub-component
// =============================================================================

interface TxRowProps {
  tx: TransactionRecord;
  userAddress: string;
  chainId: number | null;
  index: number;
}

function TxRow({ tx, userAddress, chainId, index }: TxRowProps) {
  const isSent =
    tx.from.toLowerCase() === userAddress.toLowerCase();
  const explorerUrl = chainId ? getExplorerTxUrl(tx.txHash, chainId) : "";

  const statusVariant =
    tx.status === "confirmed"
      ? "success"
      : tx.status === "pending"
        ? "warning"
        : "error";

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="flex items-center gap-4 p-4 rounded-xl bg-dark-900/30 border border-dark-700/30 hover:border-dark-600/50 transition-all group"
    >
      {/* Direction Icon */}
      <div
        className={`p-2 rounded-lg ${
          isSent
            ? "bg-danger-500/10 border border-danger-500/20"
            : "bg-success-500/10 border border-success-500/20"
        }`}
      >
        {isSent ? (
          <ArrowUpRight className="h-4 w-4 text-danger-400" />
        ) : (
          <ArrowDownLeft className="h-4 w-4 text-success-400" />
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-dark-200">
            {isSent ? "Sent" : "Received"}
          </p>
          <Badge variant={statusVariant} size="sm">
            {tx.status}
          </Badge>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <p className="text-xs text-dark-500 font-mono truncate">
            {isSent ? `To: ${formatAddress(tx.to)}` : `From: ${formatAddress(tx.from)}`}
          </p>
          <span className="text-dark-700">·</span>
          <p className="text-xs text-dark-600">{timeAgo(tx.timestamp)}</p>
        </div>
      </div>

      {/* Amount */}
      <div className="text-right flex-shrink-0">
        <p
          className={`text-sm font-semibold font-mono ${
            isSent ? "text-danger-400" : "text-success-400"
          }`}
        >
          {isSent ? "-" : "+"}
          {formatTokenAmount(tx.amount)}{" "}
          <span className="text-xs text-dark-500">{TOKEN_CONFIG.symbol}</span>
        </p>
        <div className="flex items-center justify-end gap-1 mt-1">
          <p className="text-xs text-dark-600 font-mono">
            {formatTxHash(tx.txHash)}
          </p>
          {explorerUrl && (
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-dark-600 hover:text-primary-400 transition-colors opacity-0 group-hover:opacity-100"
              aria-label="View on explorer"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// =============================================================================
// TransactionHistory Component
// =============================================================================

export function TransactionHistory({
  transactions,
  isLoading,
  error,
  userAddress,
  chainId,
  onRefresh,
  isConnected,
}: TransactionHistoryProps) {
  if (!isConnected) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <Card variant="glass">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-accent-400" />
              <h2 className="text-lg font-semibold text-dark-100 font-display">
                Transaction History
              </h2>
              {transactions.length > 0 && (
                <Badge variant="neutral" size="sm">
                  {transactions.length}
                </Badge>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onRefresh}
              isLoading={isLoading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Refresh
            </Button>
          </div>
        </CardHeader>

        <CardBody className="space-y-3">
          {/* Loading State */}
          {isLoading && transactions.length === 0 && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 rounded-xl bg-dark-900/30"
                >
                  <Skeleton className="h-9 w-9" variant="rounded" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="text-center py-8">
              <p className="text-sm text-danger-400">{error}</p>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && transactions.length === 0 && (
            <div className="text-center py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-dark-800 border border-dark-700 mx-auto mb-4">
                <Inbox className="h-8 w-8 text-dark-600" />
              </div>
              <p className="text-sm text-dark-400 font-medium">
                No transactions yet
              </p>
              <p className="text-xs text-dark-600 mt-1">
                Your token transfers will appear here
              </p>
            </div>
          )}

          {/* Transaction List */}
          <AnimatePresence>
            {transactions.map((tx, index) => (
              <TxRow
                key={tx.txHash}
                tx={tx}
                userAddress={userAddress || ""}
                chainId={chainId}
                index={index}
              />
            ))}
          </AnimatePresence>
        </CardBody>
      </Card>
    </motion.div>
  );
}
