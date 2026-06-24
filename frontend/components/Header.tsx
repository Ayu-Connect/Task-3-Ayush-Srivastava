/**
 * Header Component
 * -----------------
 * Application header with logo, network status badge,
 * connected address with copy button, and wallet connect/disconnect.
 */

"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Wallet, Copy, Check, LogOut, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Tooltip } from "@/components/ui/Tooltip";
import { formatAddress, copyToClipboard } from "@/lib/utils";
import { CHAIN_CONFIG, TOKEN_CONFIG } from "@/lib/constants";

// =============================================================================
// Types
// =============================================================================

interface HeaderProps {
  address: string | null;
  chainId: number | null;
  isConnected: boolean;
  isConnecting: boolean;
  isCorrectNetwork: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  onSwitchNetwork: () => void;
}

// =============================================================================
// Component
// =============================================================================

export function Header({
  address,
  chainId,
  isConnected,
  isConnecting,
  isCorrectNetwork,
  onConnect,
  onDisconnect,
  onSwitchNetwork,
}: HeaderProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    if (!address) return;
    const success = await copyToClipboard(address);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const networkInfo = chainId ? CHAIN_CONFIG[chainId] : null;

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-40 w-full border-b border-dark-700/50 bg-dark-950/80 backdrop-blur-xl"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 text-lg">
              {TOKEN_CONFIG.logo}
            </div>
            <div>
              <h1 className="text-lg font-bold text-dark-100 font-display">
                {TOKEN_CONFIG.name}
              </h1>
              <p className="text-xs text-dark-500 hidden sm:block">
                ERC-20 Token Wallet
              </p>
            </div>
          </div>

          {/* Right side: Network + Wallet */}
          <div className="flex items-center gap-3">
            {/* Network Badge */}
            {isConnected && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                {isCorrectNetwork ? (
                  <Badge variant="success" dot>
                    {networkInfo?.shortName || `Chain ${chainId}`}
                  </Badge>
                ) : (
                  <button onClick={onSwitchNetwork}>
                    <Badge variant="warning" dot>
                      <AlertTriangle className="h-3 w-3 mr-0.5" />
                      Wrong Network
                    </Badge>
                  </button>
                )}
              </motion.div>
            )}

            {/* Connected Address */}
            {isConnected && address && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-dark-800/80 border border-dark-700/50"
              >
                <div className="w-2 h-2 rounded-full bg-success-400 animate-pulse" />
                <span className="text-sm text-dark-300 font-mono">
                  {formatAddress(address)}
                </span>
                <Tooltip content={copied ? "Copied!" : "Copy address"}>
                  <button
                    onClick={handleCopyAddress}
                    className="p-1 rounded-md hover:bg-dark-700 transition-colors text-dark-400 hover:text-dark-200"
                    aria-label="Copy wallet address"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-success-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </Tooltip>
              </motion.div>
            )}

            {/* Connect / Disconnect Button */}
            {isConnected ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={onDisconnect}
                leftIcon={<LogOut className="h-4 w-4" />}
              >
                <span className="hidden sm:inline">Disconnect</span>
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={onConnect}
                isLoading={isConnecting}
                loadingText="Connecting..."
                leftIcon={<Wallet className="h-4 w-4" />}
              >
                Connect Wallet
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
