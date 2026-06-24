/**
 * Application Constants
 * ---------------------
 * Centralized configuration for chain settings, token metadata,
 * and explorer URLs used throughout the application.
 */

// =============================================================================
// Chain Configuration
// =============================================================================

export interface ChainInfo {
  /** Chain ID as a number */
  chainId: number;
  /** Human-readable network name */
  name: string;
  /** Short name for display */
  shortName: string;
  /** Native currency symbol */
  currency: string;
  /** Block explorer base URL */
  explorerUrl: string;
  /** RPC URL for provider */
  rpcUrl: string;
  /** Whether this chain is a testnet */
  isTestnet: boolean;
}

/**
 * Supported chain configurations indexed by chain ID.
 */
export const CHAIN_CONFIG: Record<number, ChainInfo> = {
  31337: {
    chainId: 31337,
    name: "Hardhat Local",
    shortName: "Localhost",
    currency: "ETH",
    explorerUrl: "",
    rpcUrl: "http://127.0.0.1:8545",
    isTestnet: true,
  },
  11155111: {
    chainId: 11155111,
    name: "Sepolia Testnet",
    shortName: "Sepolia",
    currency: "SepoliaETH",
    explorerUrl: "https://sepolia.etherscan.io",
    rpcUrl: "https://rpc.sepolia.org",
    isTestnet: true,
  },
  1: {
    chainId: 1,
    name: "Ethereum Mainnet",
    shortName: "Mainnet",
    currency: "ETH",
    explorerUrl: "https://etherscan.io",
    rpcUrl: "https://eth.llamarpc.com",
    isTestnet: false,
  },
};

// =============================================================================
// Token Metadata
// =============================================================================

export const TOKEN_CONFIG = {
  name: "DecodeToken",
  symbol: "DCT",
  decimals: 18,
  initialSupply: "1000000",
  maxSupply: "10000000",
  logo: "🪙",
} as const;

// =============================================================================
// Explorer Helpers
// =============================================================================

/**
 * Generates a block explorer URL for a transaction hash.
 * @param txHash - The transaction hash
 * @param chainId - The chain ID (defaults to env variable)
 * @returns Full explorer URL or empty string for localhost
 */
export function getExplorerTxUrl(txHash: string, chainId?: number): string {
  const id = chainId || Number(process.env.NEXT_PUBLIC_CHAIN_ID || "31337");
  const config = CHAIN_CONFIG[id];
  if (!config?.explorerUrl) return "";
  return `${config.explorerUrl}/tx/${txHash}`;
}

/**
 * Generates a block explorer URL for an address.
 * @param address - The wallet or contract address
 * @param chainId - The chain ID (defaults to env variable)
 * @returns Full explorer URL or empty string for localhost
 */
export function getExplorerAddressUrl(
  address: string,
  chainId?: number
): string {
  const id = chainId || Number(process.env.NEXT_PUBLIC_CHAIN_ID || "31337");
  const config = CHAIN_CONFIG[id];
  if (!config?.explorerUrl) return "";
  return `${config.explorerUrl}/address/${address}`;
}

// =============================================================================
// UI Constants
// =============================================================================

/** Maximum transaction history entries to display */
export const MAX_HISTORY_ENTRIES = 50;

/** Gas estimation debounce delay (ms) */
export const GAS_ESTIMATE_DEBOUNCE = 500;

/** Balance refresh interval (ms) */
export const BALANCE_REFRESH_INTERVAL = 15000;

/** Expected chain ID from environment */
export const EXPECTED_CHAIN_ID = Number(
  process.env.NEXT_PUBLIC_CHAIN_ID || "31337"
);
