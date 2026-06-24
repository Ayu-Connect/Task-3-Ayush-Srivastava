/**
 * WalletModal Component
 * ----------------------
 * Modal dialog for wallet connection with MetaMask option,
 * loading state, and error display.
 */

"use client";

import React from "react";
import { motion } from "framer-motion";
import { Wallet, AlertCircle, ExternalLink } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

// =============================================================================
// Types
// =============================================================================

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: () => void;
  isConnecting: boolean;
  error: string | null;
}

// =============================================================================
// Component
// =============================================================================

export function WalletModal({
  isOpen,
  onClose,
  onConnect,
  isConnecting,
  error,
}: WalletModalProps) {
  const isMetaMaskInstalled =
    typeof window !== "undefined" && !!window.ethereum;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Connect Wallet">
      <div className="space-y-4">
        {/* Description */}
        <p className="text-sm text-dark-400">
          Connect your wallet to access the DecodeToken dashboard, transfer
          tokens, and view your transaction history.
        </p>

        {/* MetaMask Option */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={onConnect}
          disabled={isConnecting || !isMetaMaskInstalled}
          className="w-full flex items-center gap-4 p-4 rounded-xl border border-dark-600 bg-dark-800/50 hover:bg-dark-700/50 hover:border-dark-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {/* MetaMask Icon */}
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-600/20 border border-orange-500/20">
            <Wallet className="h-6 w-6 text-orange-400" />
          </div>

          <div className="flex-1 text-left">
            <p className="font-medium text-dark-100">MetaMask</p>
            <p className="text-xs text-dark-500">
              {isConnecting
                ? "Waiting for approval..."
                : isMetaMaskInstalled
                  ? "Connect using browser extension"
                  : "Not installed"}
            </p>
          </div>

          {isConnecting && (
            <div className="h-5 w-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          )}
        </motion.button>

        {/* Install MetaMask Notice */}
        {!isMetaMaskInstalled && (
          <div className="flex items-start gap-3 p-3 rounded-xl bg-warning-500/10 border border-warning-500/20">
            <AlertCircle className="h-5 w-5 text-warning-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-warning-400 font-medium">
                MetaMask not detected
              </p>
              <p className="text-xs text-dark-400 mt-1">
                Please install the MetaMask browser extension to continue.
              </p>
              <a
                href="https://metamask.io/download/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 mt-2 transition-colors"
              >
                Install MetaMask
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-3 p-3 rounded-xl bg-danger-500/10 border border-danger-500/20"
          >
            <AlertCircle className="h-5 w-5 text-danger-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-danger-400">{error}</p>
          </motion.div>
        )}

        {/* Footer */}
        <p className="text-xs text-dark-600 text-center">
          By connecting, you agree to allow this DApp to view your wallet
          address and request transaction approvals.
        </p>
      </div>
    </Modal>
  );
}
