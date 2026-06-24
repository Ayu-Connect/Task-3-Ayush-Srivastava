/**
 * useTokenTransfer Hook
 * ----------------------
 * Handles ERC-20 token transfer transactions with full
 * input validation, transaction lifecycle tracking, and
 * error handling.
 */

"use client";

import { useState, useCallback } from "react";
import { ethers } from "ethers";
import { getSignerContract } from "@/lib/contract";
import { isValidAddress, isValidAmount } from "@/lib/utils";

// =============================================================================
// Types
// =============================================================================

export type TransferStatus = "idle" | "validating" | "pending" | "confirmed" | "failed";

export interface TransferState {
  /** Current transfer status */
  status: TransferStatus;
  /** Transaction hash (available after submission) */
  txHash: string | null;
  /** Error message if transfer fails */
  error: string | null;
  /** Whether a transfer is in progress */
  isTransferring: boolean;
}

export interface UseTokenTransferReturn extends TransferState {
  /** Execute a token transfer */
  transfer: (to: string, amount: string) => Promise<void>;
  /** Reset transfer state to idle */
  reset: () => void;
  /** Validate inputs before transfer */
  validateInputs: (to: string, amount: string, balance: bigint) => string | null;
}

// =============================================================================
// Hook
// =============================================================================

export function useTokenTransfer(
  signer: ethers.JsonRpcSigner | null
): UseTokenTransferReturn {
  const [state, setState] = useState<TransferState>({
    status: "idle",
    txHash: null,
    error: null,
    isTransferring: false,
  });

  // ---------------------------------------------------------------------------
  // Validate Inputs
  // ---------------------------------------------------------------------------

  const validateInputs = useCallback(
    (to: string, amount: string, balance: bigint): string | null => {
      // Check recipient address
      if (!to || to.trim() === "") {
        return "Recipient address is required";
      }
      if (!isValidAddress(to)) {
        return "Invalid Ethereum address format";
      }

      // Check amount
      if (!amount || amount.trim() === "") {
        return "Transfer amount is required";
      }
      if (!isValidAmount(amount)) {
        return "Amount must be a positive number";
      }

      // Check balance
      try {
        const amountWei = ethers.parseEther(amount);
        if (amountWei > balance) {
          return "Insufficient token balance";
        }
      } catch {
        return "Invalid amount format";
      }

      return null; // No validation errors
    },
    []
  );

  // ---------------------------------------------------------------------------
  // Execute Transfer
  // ---------------------------------------------------------------------------

  const transfer = useCallback(
    async (to: string, amount: string) => {
      if (!signer) {
        setState({
          status: "failed",
          txHash: null,
          error: "Wallet not connected",
          isTransferring: false,
        });
        return;
      }

      // Set validating state
      setState({
        status: "validating",
        txHash: null,
        error: null,
        isTransferring: true,
      });

      try {
        const contract = getSignerContract(signer);
        const amountWei = ethers.parseEther(amount);

        // Set pending state
        setState({
          status: "pending",
          txHash: null,
          error: null,
          isTransferring: true,
        });

        // Send transaction
        const tx = await contract.transfer(to, amountWei);

        setState({
          status: "pending",
          txHash: tx.hash,
          error: null,
          isTransferring: true,
        });

        // Wait for confirmation
        const receipt = await tx.wait();

        if (receipt.status === 1) {
          setState({
            status: "confirmed",
            txHash: tx.hash,
            error: null,
            isTransferring: false,
          });
        } else {
          setState({
            status: "failed",
            txHash: tx.hash,
            error: "Transaction reverted on-chain",
            isTransferring: false,
          });
        }
      } catch (err: unknown) {
        console.error("Transfer failed:", err);

        let errorMessage = "Transfer failed";

        if (typeof err === "object" && err !== null) {
          const error = err as { code?: string | number; reason?: string; message?: string };

          // User rejected transaction
          if (error.code === "ACTION_REJECTED" || error.code === 4001) {
            errorMessage = "Transaction rejected by user";
          }
          // Insufficient funds for gas
          else if (error.message?.includes("insufficient funds")) {
            errorMessage = "Insufficient ETH for gas fees";
          }
          // Contract revert
          else if (error.reason) {
            errorMessage = error.reason;
          }
          // Custom error
          else if (error.message?.includes("DecodeToken__TransferAmountZero")) {
            errorMessage = "Cannot transfer zero tokens";
          }
          // Generic error with message
          else if (error.message) {
            errorMessage = error.message.slice(0, 100);
          }
        }

        setState({
          status: "failed",
          txHash: null,
          error: errorMessage,
          isTransferring: false,
        });
      }
    },
    [signer]
  );

  // ---------------------------------------------------------------------------
  // Reset
  // ---------------------------------------------------------------------------

  const reset = useCallback(() => {
    setState({
      status: "idle",
      txHash: null,
      error: null,
      isTransferring: false,
    });
  }, []);

  return {
    ...state,
    transfer,
    reset,
    validateInputs,
  };
}
