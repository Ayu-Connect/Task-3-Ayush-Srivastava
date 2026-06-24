/**
 * useTokenBalance Hook
 * ---------------------
 * Fetches and tracks the connected wallet's DCT token balance
 * and native ETH balance. Auto-refreshes on interval and
 * after transactions.
 */

"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ethers } from "ethers";
import { getReadOnlyContract } from "@/lib/contract";
import { BALANCE_REFRESH_INTERVAL } from "@/lib/constants";

// =============================================================================
// Types
// =============================================================================

export interface TokenBalanceState {
  /** DCT token balance in wei */
  tokenBalance: bigint;
  /** Native ETH balance in wei */
  ethBalance: bigint;
  /** Whether balances are being loaded */
  isLoading: boolean;
  /** Error message if fetch fails */
  error: string | null;
}

export interface UseTokenBalanceReturn extends TokenBalanceState {
  /** Manually refresh balances */
  refreshBalances: () => Promise<void>;
}

// =============================================================================
// Hook
// =============================================================================

export function useTokenBalance(
  provider: ethers.BrowserProvider | null,
  address: string | null
): UseTokenBalanceReturn {
  const [state, setState] = useState<TokenBalanceState>({
    tokenBalance: 0n,
    ethBalance: 0n,
    isLoading: false,
    error: null,
  });

  const mountedRef = useRef(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // ---------------------------------------------------------------------------
  // Fetch Balances
  // ---------------------------------------------------------------------------

  const refreshBalances = useCallback(async () => {
    if (!provider || !address) {
      setState({
        tokenBalance: 0n,
        ethBalance: 0n,
        isLoading: false,
        error: null,
      });
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      // Fetch token and ETH balances in parallel
      const contract = getReadOnlyContract(provider);
      const [tokenBalance, ethBalance] = await Promise.all([
        contract.balanceOf(address) as Promise<bigint>,
        provider.getBalance(address),
      ]);

      if (mountedRef.current) {
        setState({
          tokenBalance,
          ethBalance,
          isLoading: false,
          error: null,
        });
      }
    } catch (err) {
      console.error("Failed to fetch balances:", err);
      if (mountedRef.current) {
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: "Failed to fetch balances. Is the contract deployed?",
        }));
      }
    }
  }, [provider, address]);

  // ---------------------------------------------------------------------------
  // Auto-refresh on interval
  // ---------------------------------------------------------------------------

  useEffect(() => {
    mountedRef.current = true;

    // Initial fetch
    refreshBalances();

    // Set up interval refresh
    if (provider && address) {
      intervalRef.current = setInterval(() => {
        refreshBalances();
      }, BALANCE_REFRESH_INTERVAL);
    }

    return () => {
      mountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [provider, address, refreshBalances]);

  return {
    ...state,
    refreshBalances,
  };
}
