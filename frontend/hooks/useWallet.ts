/**
 * useWallet Hook
 * ---------------
 * Manages MetaMask wallet connection lifecycle including:
 * - Connect / Disconnect
 * - Account change detection
 * - Chain change detection
 * - Network validation
 * - Auto-reconnect on page load
 */

"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ethers } from "ethers";
import { EXPECTED_CHAIN_ID, CHAIN_CONFIG } from "@/lib/constants";

// =============================================================================
// Types
// =============================================================================

export interface WalletState {
  /** Connected wallet address (null if disconnected) */
  address: string | null;
  /** Current chain ID */
  chainId: number | null;
  /** Whether wallet is connected */
  isConnected: boolean;
  /** Whether a connection attempt is in progress */
  isConnecting: boolean;
  /** Whether the wallet is on the expected network */
  isCorrectNetwork: boolean;
  /** ethers.js BrowserProvider (null if disconnected) */
  provider: ethers.BrowserProvider | null;
  /** ethers.js Signer (null if disconnected) */
  signer: ethers.JsonRpcSigner | null;
  /** Connection error message */
  error: string | null;
}

export interface UseWalletReturn extends WalletState {
  /** Connect MetaMask wallet */
  connect: () => Promise<void>;
  /** Disconnect wallet (clears local state) */
  disconnect: () => void;
  /** Switch to the expected network */
  switchNetwork: () => Promise<void>;
}

// =============================================================================
// Hook
// =============================================================================

export function useWallet(): UseWalletReturn {
  const [state, setState] = useState<WalletState>({
    address: null,
    chainId: null,
    isConnected: false,
    isConnecting: false,
    isCorrectNetwork: false,
    provider: null,
    signer: null,
    error: null,
  });

  const mountedRef = useRef(true);

  // ---------------------------------------------------------------------------
  // Update wallet state from MetaMask
  // ---------------------------------------------------------------------------

  const updateWalletState = useCallback(async () => {
    if (typeof window === "undefined" || !window.ethereum) return;

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.listAccounts();

      if (accounts.length === 0) {
        if (mountedRef.current) {
          setState({
            address: null,
            chainId: null,
            isConnected: false,
            isConnecting: false,
            isCorrectNetwork: false,
            provider: null,
            signer: null,
            error: null,
          });
        }
        return;
      }

      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);
      const isCorrectNetwork = chainId === EXPECTED_CHAIN_ID;

      if (mountedRef.current) {
        setState({
          address,
          chainId,
          isConnected: true,
          isConnecting: false,
          isCorrectNetwork,
          provider,
          signer,
          error: isCorrectNetwork
            ? null
            : `Please switch to ${CHAIN_CONFIG[EXPECTED_CHAIN_ID]?.name || "the correct network"}`,
        });
      }
    } catch (err) {
      console.error("Failed to update wallet state:", err);
      if (mountedRef.current) {
        setState((prev) => ({
          ...prev,
          isConnecting: false,
          error: "Failed to read wallet state",
        }));
      }
    }
  }, []);

  // ---------------------------------------------------------------------------
  // Connect
  // ---------------------------------------------------------------------------

  const connect = useCallback(async () => {
    if (typeof window === "undefined" || !window.ethereum) {
      setState((prev) => ({
        ...prev,
        error: "MetaMask is not installed. Please install MetaMask to continue.",
      }));
      return;
    }

    setState((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      // Request account access
      await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      await updateWalletState();
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to connect wallet";

      // Handle user rejection (EIP-1193 error code 4001)
      const isRejected =
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code: number }).code === 4001;

      if (mountedRef.current) {
        setState((prev) => ({
          ...prev,
          isConnecting: false,
          error: isRejected
            ? "Connection rejected by user"
            : errorMessage,
        }));
      }
    }
  }, [updateWalletState]);

  // ---------------------------------------------------------------------------
  // Disconnect
  // ---------------------------------------------------------------------------

  const disconnect = useCallback(() => {
    setState({
      address: null,
      chainId: null,
      isConnected: false,
      isConnecting: false,
      isCorrectNetwork: false,
      provider: null,
      signer: null,
      error: null,
    });
  }, []);

  // ---------------------------------------------------------------------------
  // Switch Network
  // ---------------------------------------------------------------------------

  const switchNetwork = useCallback(async () => {
    if (typeof window === "undefined" || !window.ethereum) return;

    const chainIdHex = `0x${EXPECTED_CHAIN_ID.toString(16)}`;

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: chainIdHex }],
      });
    } catch (err: unknown) {
      // Chain not added to MetaMask (error code 4902)
      const isNotAdded =
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code: number }).code === 4902;

      if (isNotAdded) {
        const config = CHAIN_CONFIG[EXPECTED_CHAIN_ID];
        if (config) {
          try {
            await window.ethereum.request({
              method: "wallet_addEthereumChain",
              params: [
                {
                  chainId: chainIdHex,
                  chainName: config.name,
                  nativeCurrency: {
                    name: config.currency,
                    symbol: config.currency,
                    decimals: 18,
                  },
                  rpcUrls: [config.rpcUrl],
                  blockExplorerUrls: config.explorerUrl
                    ? [config.explorerUrl]
                    : undefined,
                },
              ],
            });
          } catch (addErr) {
            console.error("Failed to add network:", addErr);
          }
        }
      }
    }
  }, []);

  // ---------------------------------------------------------------------------
  // Event Listeners & Auto-reconnect
  // ---------------------------------------------------------------------------

  useEffect(() => {
    mountedRef.current = true;

    if (typeof window === "undefined" || !window.ethereum) return;

    // Auto-reconnect if previously connected
    updateWalletState();

    // Listen for account changes
    const handleAccountsChanged = () => {
      updateWalletState();
    };

    // Listen for chain changes
    const handleChainChanged = () => {
      updateWalletState();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      mountedRef.current = false;
      window.ethereum?.removeListener(
        "accountsChanged",
        handleAccountsChanged
      );
      window.ethereum?.removeListener("chainChanged", handleChainChanged);
    };
  }, [updateWalletState]);

  return {
    ...state,
    connect,
    disconnect,
    switchNetwork,
  };
}
