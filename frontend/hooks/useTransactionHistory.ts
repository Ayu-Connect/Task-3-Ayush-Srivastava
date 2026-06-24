/**
 * useTransactionHistory Hook
 * ----------------------------
 * Fetches and manages token transfer history by:
 * 1. Reading Transfer events from the contract
 * 2. Merging with locally stored transactions (localStorage)
 * 3. Providing a sorted, deduplicated history list
 */

"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ethers } from "ethers";
import { getReadOnlyContract, getContractAddress } from "@/lib/contract";
import { DECODE_TOKEN_ABI } from "@/lib/contract";
import { MAX_HISTORY_ENTRIES } from "@/lib/constants";

// =============================================================================
// Types
// =============================================================================

export interface TransactionRecord {
  /** Transaction hash */
  txHash: string;
  /** Sender address */
  from: string;
  /** Recipient address */
  to: string;
  /** Amount in wei */
  amount: string;
  /** UNIX timestamp in seconds */
  timestamp: number;
  /** Transaction status */
  status: "confirmed" | "pending" | "failed";
  /** Block number */
  blockNumber: number;
}

export interface UseTransactionHistoryReturn {
  /** List of transaction records sorted by timestamp desc */
  transactions: TransactionRecord[];
  /** Whether history is loading */
  isLoading: boolean;
  /** Error message */
  error: string | null;
  /** Refresh transaction history */
  refreshHistory: () => Promise<void>;
  /** Add a local transaction record (for optimistic updates) */
  addLocalTransaction: (tx: TransactionRecord) => void;
}

// =============================================================================
// Local Storage Key
// =============================================================================

const STORAGE_KEY = "dct_tx_history";

// =============================================================================
// Helpers
// =============================================================================

function getLocalTransactions(address: string): TransactionRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(`${STORAGE_KEY}_${address.toLowerCase()}`);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function setLocalTransactions(address: string, txs: TransactionRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    const limited = txs.slice(0, MAX_HISTORY_ENTRIES);
    localStorage.setItem(
      `${STORAGE_KEY}_${address.toLowerCase()}`,
      JSON.stringify(limited)
    );
  } catch {
    console.error("Failed to save transaction history to localStorage");
  }
}

// =============================================================================
// Hook
// =============================================================================

export function useTransactionHistory(
  provider: ethers.BrowserProvider | null,
  address: string | null
): UseTransactionHistoryReturn {
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  // ---------------------------------------------------------------------------
  // Fetch On-chain Transfer Events
  // ---------------------------------------------------------------------------

  const fetchOnChainHistory = useCallback(async (): Promise<TransactionRecord[]> => {
    if (!provider || !address) return [];

    try {
      const contract = getReadOnlyContract(provider);
      const contractAddress = getContractAddress();

      // Create interface for event parsing
      const iface = new ethers.Interface(DECODE_TOKEN_ABI);

      // Query Transfer events where user is sender or recipient
      // Look back ~5000 blocks (adjust for network)
      const currentBlock = await provider.getBlockNumber();
      const fromBlock = Math.max(0, currentBlock - 5000);

      const filterSent = contract.filters.Transfer(address, null);
      const filterReceived = contract.filters.Transfer(null, address);

      const [sentEvents, receivedEvents] = await Promise.all([
        contract.queryFilter(filterSent, fromBlock, currentBlock),
        contract.queryFilter(filterReceived, fromBlock, currentBlock),
      ]);

      // Combine and deduplicate
      const allEvents = [...sentEvents, ...receivedEvents];
      const uniqueEvents = new Map<string, ethers.Log | ethers.EventLog>();
      for (const event of allEvents) {
        uniqueEvents.set(event.transactionHash, event);
      }

      // Convert events to TransactionRecord
      const records: TransactionRecord[] = [];
      for (const event of uniqueEvents.values()) {
        try {
          const block = await event.getBlock();
          let from = "";
          let to = "";
          let amount = "0";

          if ("args" in event && event.args) {
            from = event.args[0] as string;
            to = event.args[1] as string;
            amount = (event.args[2] as bigint).toString();
          } else {
            // Parse from raw log
            const parsed = iface.parseLog({
              topics: event.topics as string[],
              data: event.data,
            });
            if (parsed) {
              from = parsed.args[0] as string;
              to = parsed.args[1] as string;
              amount = (parsed.args[2] as bigint).toString();
            }
          }

          // Skip mint/burn events (from/to zero address)
          if (from === ethers.ZeroAddress || to === ethers.ZeroAddress) continue;

          records.push({
            txHash: event.transactionHash,
            from,
            to,
            amount,
            timestamp: block?.timestamp || 0,
            status: "confirmed",
            blockNumber: event.blockNumber,
          });
        } catch (parseErr) {
          console.warn("Failed to parse event:", parseErr);
        }
      }

      return records;
    } catch (err) {
      console.error("Failed to fetch on-chain history:", err);
      return [];
    }
  }, [provider, address]);

  // ---------------------------------------------------------------------------
  // Refresh History
  // ---------------------------------------------------------------------------

  const refreshHistory = useCallback(async () => {
    if (!address) {
      setTransactions([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const [onChainTxs, localTxs] = await Promise.all([
        fetchOnChainHistory(),
        Promise.resolve(getLocalTransactions(address)),
      ]);

      // Merge: on-chain data takes priority, then local
      const txMap = new Map<string, TransactionRecord>();

      // Add local first (lower priority)
      for (const tx of localTxs) {
        txMap.set(tx.txHash, tx);
      }

      // Override with on-chain data (higher priority, confirmed status)
      for (const tx of onChainTxs) {
        txMap.set(tx.txHash, tx);
      }

      // Sort by timestamp descending
      const merged = Array.from(txMap.values()).sort(
        (a, b) => b.timestamp - a.timestamp
      );

      const limited = merged.slice(0, MAX_HISTORY_ENTRIES);

      if (mountedRef.current) {
        setTransactions(limited);
        setLocalTransactions(address, limited);
      }
    } catch (err) {
      console.error("Failed to refresh history:", err);
      if (mountedRef.current) {
        setError("Failed to load transaction history");
      }
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [address, fetchOnChainHistory]);

  // ---------------------------------------------------------------------------
  // Add Local Transaction (Optimistic Update)
  // ---------------------------------------------------------------------------

  const addLocalTransaction = useCallback(
    (tx: TransactionRecord) => {
      setTransactions((prev) => {
        const updated = [tx, ...prev.filter((t) => t.txHash !== tx.txHash)];
        const limited = updated.slice(0, MAX_HISTORY_ENTRIES);
        if (address) {
          setLocalTransactions(address, limited);
        }
        return limited;
      });
    },
    [address]
  );

  // ---------------------------------------------------------------------------
  // Initial Load
  // ---------------------------------------------------------------------------

  useEffect(() => {
    mountedRef.current = true;
    refreshHistory();

    return () => {
      mountedRef.current = false;
    };
  }, [refreshHistory]);

  return {
    transactions,
    isLoading,
    error,
    refreshHistory,
    addLocalTransaction,
  };
}
