/**
 * Main Page
 * ----------
 * Composes all dashboard sections: Header, Dashboard stats,
 * TransferPanel, and TransactionHistory.
 * Wires up all hooks and manages application state.
 */

"use client";

import React, { useState, useCallback } from "react";
import { Header } from "@/components/Header";
import { WalletModal } from "@/components/WalletModal";
import { Dashboard } from "@/components/Dashboard";
import { TransferPanel } from "@/components/TransferPanel";
import { TransactionHistory } from "@/components/TransactionHistory";
import { useWallet } from "@/hooks/useWallet";
import { useTokenBalance } from "@/hooks/useTokenBalance";
import { useTransactionHistory } from "@/hooks/useTransactionHistory";

// =============================================================================
// Page Component
// =============================================================================

export default function HomePage() {
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);

  // ---------------------------------------------------------------------------
  // Hooks
  // ---------------------------------------------------------------------------

  const wallet = useWallet();
  const {
    tokenBalance,
    ethBalance,
    isLoading: isBalanceLoading,
    refreshBalances,
  } = useTokenBalance(wallet.provider, wallet.address);

  const {
    transactions,
    isLoading: isHistoryLoading,
    error: historyError,
    refreshHistory,
    addLocalTransaction,
  } = useTransactionHistory(wallet.provider, wallet.address);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleConnect = useCallback(() => {
    setIsWalletModalOpen(true);
    wallet.connect();
  }, [wallet]);

  const handleConnectFromModal = useCallback(async () => {
    await wallet.connect();
    if (wallet.isConnected) {
      setIsWalletModalOpen(false);
    }
  }, [wallet]);

  const handleDisconnect = useCallback(() => {
    wallet.disconnect();
  }, [wallet]);

  const handleTransferComplete = useCallback(() => {
    // Refresh both balances and history after a successful transfer
    refreshBalances();
    refreshHistory();
  }, [refreshBalances, refreshHistory]);

  // Close modal when connected
  React.useEffect(() => {
    if (wallet.isConnected) {
      setIsWalletModalOpen(false);
    }
  }, [wallet.isConnected]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <Header
        address={wallet.address}
        chainId={wallet.chainId}
        isConnected={wallet.isConnected}
        isConnecting={wallet.isConnecting}
        isCorrectNetwork={wallet.isCorrectNetwork}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
        onSwitchNetwork={wallet.switchNetwork}
      />

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Dashboard Stats */}
        <Dashboard
          address={wallet.address}
          chainId={wallet.chainId}
          tokenBalance={tokenBalance}
          ethBalance={ethBalance}
          isLoading={isBalanceLoading}
          isConnected={wallet.isConnected}
        />

        {/* Transfer & History Grid */}
        {wallet.isConnected && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Transfer Panel */}
            <TransferPanel
              signer={wallet.signer}
              tokenBalance={tokenBalance}
              chainId={wallet.chainId}
              isConnected={wallet.isConnected}
              onTransferComplete={handleTransferComplete}
            />

            {/* Transaction History */}
            <TransactionHistory
              transactions={transactions}
              isLoading={isHistoryLoading}
              error={historyError}
              userAddress={wallet.address}
              chainId={wallet.chainId}
              onRefresh={refreshHistory}
              isConnected={wallet.isConnected}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-dark-800 py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs text-dark-600">
            DecodeToken (DCT) — ERC-20 Token Wallet &amp; Value Transfer DApp
            &nbsp;·&nbsp; Built with Solidity, Hardhat, Next.js &amp; Ethers.js
          </p>
        </div>
      </footer>

      {/* Wallet Connection Modal */}
      <WalletModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        onConnect={handleConnectFromModal}
        isConnecting={wallet.isConnecting}
        error={wallet.error}
      />
    </div>
  );
}
