/**
 * TransferPanel Component
 * ------------------------
 * Token transfer form with recipient input, amount input
 * with max button, inline gas estimation, validation feedback,
 * and transaction status tracking.
 */

"use client";

import React, { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, ArrowDownUp, Wallet } from "lucide-react";
import { ethers } from "ethers";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { GasEstimator } from "@/components/GasEstimator";
import { TransactionStatus } from "@/components/TransactionStatus";
import { useTokenTransfer } from "@/hooks/useTokenTransfer";
import { useGasEstimation } from "@/hooks/useGasEstimation";
import { formatTokenAmount } from "@/lib/utils";
import { TOKEN_CONFIG } from "@/lib/constants";
import toast from "react-hot-toast";

// =============================================================================
// Types
// =============================================================================

interface TransferPanelProps {
  signer: ethers.JsonRpcSigner | null;
  tokenBalance: bigint;
  chainId: number | null;
  isConnected: boolean;
  onTransferComplete: () => void;
}

// =============================================================================
// Component
// =============================================================================

export function TransferPanel({
  signer,
  tokenBalance,
  chainId,
  isConnected,
  onTransferComplete,
}: TransferPanelProps) {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  // Hooks
  const {
    status,
    txHash,
    error: transferError,
    isTransferring,
    transfer,
    reset,
    validateInputs,
  } = useTokenTransfer(signer);

  const {
    gasEstimate,
    gasPrice,
    estimatedCost,
    isEstimating,
    error: gasError,
  } = useGasEstimation(signer, recipient, amount);

  // ---------------------------------------------------------------------------
  // Validation
  // ---------------------------------------------------------------------------

  const handleRecipientChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setRecipient(value);
      setValidationError(null);
    },
    []
  );

  const handleAmountChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      // Allow only valid number input
      if (value === "" || /^\d*\.?\d*$/.test(value)) {
        setAmount(value);
        setValidationError(null);
      }
    },
    []
  );

  const handleMaxAmount = useCallback(() => {
    const maxAmount = formatTokenAmount(tokenBalance, 18, 18);
    setAmount(maxAmount);
    setValidationError(null);
  }, [tokenBalance]);

  // ---------------------------------------------------------------------------
  // Submit Transfer
  // ---------------------------------------------------------------------------

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      // Validate inputs
      const error = validateInputs(recipient, amount, tokenBalance);
      if (error) {
        setValidationError(error);
        return;
      }

      // Execute transfer
      await transfer(recipient, amount);
    },
    [recipient, amount, tokenBalance, validateInputs, transfer]
  );

  // ---------------------------------------------------------------------------
  // Post-transfer Effects
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (status === "confirmed") {
      toast.success("Transfer confirmed! 🎉");
      setRecipient("");
      setAmount("");
      setValidationError(null);
      onTransferComplete();
    } else if (status === "failed" && transferError) {
      toast.error(transferError);
    }
  }, [status, transferError, onTransferComplete]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  if (!isConnected) return null;

  const showGas = recipient.length > 0 && amount.length > 0;
  const displayError = validationError || (status === "idle" ? null : null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card variant="glass" glow>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ArrowDownUp className="h-5 w-5 text-primary-400" />
            <h2 className="text-lg font-semibold text-dark-100 font-display">
              Transfer Tokens
            </h2>
          </div>
          <p className="text-sm text-dark-400 mt-1">
            Send {TOKEN_CONFIG.symbol} tokens to any Ethereum address
          </p>
        </CardHeader>

        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Recipient Address */}
            <Input
              label="Recipient Address"
              placeholder="0x..."
              value={recipient}
              onChange={handleRecipientChange}
              leftIcon={<Wallet className="h-4 w-4" />}
              error={
                validationError?.includes("address")
                  ? validationError
                  : undefined
              }
              disabled={isTransferring}
              autoComplete="off"
              spellCheck={false}
            />

            {/* Amount */}
            <Input
              label={`Amount (${TOKEN_CONFIG.symbol})`}
              placeholder="0.00"
              value={amount}
              onChange={handleAmountChange}
              type="text"
              inputMode="decimal"
              error={
                validationError && !validationError.includes("address")
                  ? validationError
                  : undefined
              }
              hint={`Balance: ${formatTokenAmount(tokenBalance)} ${TOKEN_CONFIG.symbol}`}
              disabled={isTransferring}
              suffix={
                <button
                  type="button"
                  onClick={handleMaxAmount}
                  className="px-2 py-1 text-xs font-medium text-primary-400 hover:text-primary-300 bg-primary-500/10 hover:bg-primary-500/20 rounded-lg transition-colors"
                  disabled={isTransferring}
                >
                  MAX
                </button>
              }
            />

            {/* Gas Estimation */}
            <GasEstimator
              gasEstimate={gasEstimate}
              gasPrice={gasPrice}
              estimatedCost={estimatedCost}
              isEstimating={isEstimating}
              error={gasError}
              show={showGas}
            />

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isTransferring}
              loadingText="Processing Transfer..."
              leftIcon={<Send className="h-4 w-4" />}
              disabled={!recipient || !amount || isTransferring}
            >
              Transfer {TOKEN_CONFIG.symbol}
            </Button>
          </form>

          {/* Transaction Status */}
          <TransactionStatus
            status={status}
            txHash={txHash}
            error={transferError}
            chainId={chainId}
            onReset={reset}
          />
        </CardBody>
      </Card>
    </motion.div>
  );
}
