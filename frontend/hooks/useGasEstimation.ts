/**
 * useGasEstimation Hook
 * ----------------------
 * Estimates gas costs for token transfer transactions.
 * Provides estimated gas units and cost in ETH.
 * Uses debouncing to avoid excessive RPC calls.
 */

"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ethers } from "ethers";
import { getSignerContract } from "@/lib/contract";
import { GAS_ESTIMATE_DEBOUNCE } from "@/lib/constants";
import { isValidAddress, isValidAmount } from "@/lib/utils";

// =============================================================================
// Types
// =============================================================================

export interface GasEstimationState {
  /** Estimated gas units for the transaction */
  gasEstimate: bigint | null;
  /** Current gas price in wei */
  gasPrice: bigint | null;
  /** Estimated total cost in wei (gasEstimate * gasPrice) */
  estimatedCost: bigint | null;
  /** Whether estimation is in progress */
  isEstimating: boolean;
  /** Error message if estimation fails */
  error: string | null;
}

export interface UseGasEstimationReturn extends GasEstimationState {
  /** Manually trigger gas estimation */
  estimateGas: (to: string, amount: string) => Promise<void>;
}

// =============================================================================
// Hook
// =============================================================================

export function useGasEstimation(
  signer: ethers.JsonRpcSigner | null,
  recipientAddress: string,
  amount: string
): UseGasEstimationReturn {
  const [state, setState] = useState<GasEstimationState>({
    gasEstimate: null,
    gasPrice: null,
    estimatedCost: null,
    isEstimating: false,
    error: null,
  });

  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const mountedRef = useRef(true);

  // ---------------------------------------------------------------------------
  // Estimate Gas
  // ---------------------------------------------------------------------------

  const estimateGas = useCallback(
    async (to: string, amt: string) => {
      if (!signer) {
        setState((prev) => ({ ...prev, error: "Wallet not connected" }));
        return;
      }

      if (!isValidAddress(to) || !isValidAmount(amt)) {
        setState({
          gasEstimate: null,
          gasPrice: null,
          estimatedCost: null,
          isEstimating: false,
          error: null,
        });
        return;
      }

      setState((prev) => ({ ...prev, isEstimating: true, error: null }));

      try {
        const contract = getSignerContract(signer);
        const amountWei = ethers.parseEther(amt);

        // Estimate gas and get gas price in parallel
        const [gasEstimate, feeData] = await Promise.all([
          contract.transfer.estimateGas(to, amountWei),
          signer.provider.getFeeData(),
        ]);

        const gasPrice = feeData.gasPrice || 0n;
        const estimatedCost = gasEstimate * gasPrice;

        if (mountedRef.current) {
          setState({
            gasEstimate,
            gasPrice,
            estimatedCost,
            isEstimating: false,
            error: null,
          });
        }
      } catch (err) {
        console.error("Gas estimation failed:", err);
        if (mountedRef.current) {
          setState({
            gasEstimate: null,
            gasPrice: null,
            estimatedCost: null,
            isEstimating: false,
            error: "Unable to estimate gas. Check inputs and balance.",
          });
        }
      }
    },
    [signer]
  );

  // ---------------------------------------------------------------------------
  // Debounced Auto-estimation
  // ---------------------------------------------------------------------------

  useEffect(() => {
    mountedRef.current = true;

    // Clear previous debounce
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Only estimate if we have valid inputs
    if (
      signer &&
      isValidAddress(recipientAddress) &&
      isValidAmount(amount)
    ) {
      debounceRef.current = setTimeout(() => {
        estimateGas(recipientAddress, amount);
      }, GAS_ESTIMATE_DEBOUNCE);
    } else {
      // Reset estimation when inputs are invalid
      setState({
        gasEstimate: null,
        gasPrice: null,
        estimatedCost: null,
        isEstimating: false,
        error: null,
      });
    }

    return () => {
      mountedRef.current = false;
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [signer, recipientAddress, amount, estimateGas]);

  return {
    ...state,
    estimateGas,
  };
}
