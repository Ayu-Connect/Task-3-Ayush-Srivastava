/**
 * Dashboard Component
 * --------------------
 * Stat cards grid displaying wallet address, network,
 * DCT token balance, and native ETH balance with
 * animated counters and loading skeletons.
 */

"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Wallet,
  Globe,
  Coins,
  Fuel,
  Copy,
  Check,
} from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatAddress, formatTokenAmount, formatEthValue, copyToClipboard } from "@/lib/utils";
import { CHAIN_CONFIG, TOKEN_CONFIG } from "@/lib/constants";
import { useState } from "react";

// =============================================================================
// Types
// =============================================================================

interface DashboardProps {
  address: string | null;
  chainId: number | null;
  tokenBalance: bigint;
  ethBalance: bigint;
  isLoading: boolean;
  isConnected: boolean;
}

// =============================================================================
// Stat Card Sub-component
// =============================================================================

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | React.ReactNode;
  subValue?: string;
  iconColor: string;
  delay: number;
  isLoading?: boolean;
  action?: React.ReactNode;
}

function StatCard({
  icon,
  label,
  value,
  subValue,
  iconColor,
  delay,
  isLoading,
  action,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <Card variant="glass" glow>
        <CardBody>
          <div className="flex items-start justify-between">
            <div className={`p-2.5 rounded-xl ${iconColor}`}>{icon}</div>
            {action}
          </div>
          <div className="mt-4">
            <p className="text-sm text-dark-400 font-medium">{label}</p>
            {isLoading ? (
              <Skeleton className="h-8 w-32 mt-1" />
            ) : (
              <p className="text-2xl font-bold text-dark-100 mt-1 font-display truncate">
                {value}
              </p>
            )}
            {subValue && !isLoading && (
              <p className="text-xs text-dark-500 mt-1">{subValue}</p>
            )}
          </div>
        </CardBody>
      </Card>
    </motion.div>
  );
}

// =============================================================================
// Dashboard Component
// =============================================================================

export function Dashboard({
  address,
  chainId,
  tokenBalance,
  ethBalance,
  isLoading,
  isConnected,
}: DashboardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!address) return;
    const success = await copyToClipboard(address);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const networkInfo = chainId ? CHAIN_CONFIG[chainId] : null;

  if (!isConnected) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-16"
      >
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 border border-primary-500/20 mx-auto mb-6">
          <Wallet className="h-10 w-10 text-primary-400" />
        </div>
        <h2 className="text-2xl font-bold text-dark-100 font-display mb-2">
          Welcome to DecodeToken
        </h2>
        <p className="text-dark-400 max-w-md mx-auto">
          Connect your MetaMask wallet to view your DCT balance, transfer
          tokens, and track your transaction history.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Wallet Address Card */}
      <StatCard
        icon={<Wallet className="h-5 w-5 text-primary-400" />}
        iconColor="bg-primary-500/10 border border-primary-500/20"
        label="Wallet Address"
        value={formatAddress(address || "", 6, 4)}
        subValue={address || ""}
        delay={0}
        action={
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg text-dark-400 hover:text-dark-200 hover:bg-dark-700 transition-colors"
            aria-label="Copy address"
          >
            {copied ? (
              <Check className="h-4 w-4 text-success-400" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>
        }
      />

      {/* Network Card */}
      <StatCard
        icon={<Globe className="h-5 w-5 text-accent-400" />}
        iconColor="bg-accent-500/10 border border-accent-500/20"
        label="Network"
        value={networkInfo?.shortName || `Chain ${chainId}`}
        subValue={`Chain ID: ${chainId}`}
        delay={0.05}
      />

      {/* DCT Balance Card */}
      <StatCard
        icon={<Coins className="h-5 w-5 text-success-400" />}
        iconColor="bg-success-500/10 border border-success-500/20"
        label={`${TOKEN_CONFIG.symbol} Balance`}
        value={`${formatTokenAmount(tokenBalance)} ${TOKEN_CONFIG.symbol}`}
        delay={0.1}
        isLoading={isLoading}
      />

      {/* ETH Balance Card */}
      <StatCard
        icon={<Fuel className="h-5 w-5 text-warning-400" />}
        iconColor="bg-warning-500/10 border border-warning-500/20"
        label="ETH Balance"
        value={`${formatEthValue(ethBalance)} ETH`}
        delay={0.15}
        isLoading={isLoading}
      />
    </div>
  );
}
