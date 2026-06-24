/**
 * Contract Integration Layer
 * --------------------------
 * Provides contract ABI, address, and helper functions to
 * create ethers.js contract instances for DecodeToken.
 */

import { ethers } from "ethers";
import { CHAIN_CONFIG } from "./constants";

// =============================================================================
// Contract ABI (ERC-20 + Custom Functions)
// =============================================================================

/**
 * DecodeToken contract ABI.
 * Contains standard ERC-20 functions plus custom mint/burn and events.
 */
export const DECODE_TOKEN_ABI = [
  // ----- Read Functions -----
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function owner() view returns (address)",
  "function INITIAL_SUPPLY() view returns (uint256)",
  "function MAX_SUPPLY() view returns (uint256)",

  // ----- Write Functions -----
  "function transfer(address to, uint256 value) returns (bool)",
  "function approve(address spender, uint256 value) returns (bool)",
  "function transferFrom(address from, address to, uint256 value) returns (bool)",
  "function mint(address to, uint256 amount)",
  "function burn(uint256 value)",
  "function burnFrom(address account, uint256 value)",
  "function transferOwnership(address newOwner)",
  "function renounceOwnership()",

  // ----- Events -----
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Approval(address indexed owner, address indexed spender, uint256 value)",
  "event TokensMinted(address indexed to, uint256 amount)",
  "event TokensBurned(address indexed from, uint256 amount)",
  "event OwnershipTransferred(address indexed previousOwner, address indexed newOwner)",
] as const;

// =============================================================================
// Contract Address
// =============================================================================

/**
 * Returns the deployed DecodeToken contract address.
 * Reads from NEXT_PUBLIC_CONTRACT_ADDRESS environment variable.
 */
export function getContractAddress(): string {
  const address = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
  if (!address) {
    throw new Error(
      "NEXT_PUBLIC_CONTRACT_ADDRESS is not set. Please check your .env.local file."
    );
  }
  return address;
}

// =============================================================================
// Contract Instance Factories
// =============================================================================

/**
 * Creates a read-only contract instance using a JSON-RPC provider.
 * Used for fetching data without requiring a wallet connection.
 *
 * @param provider - An ethers.js provider
 * @returns A read-only DecodeToken contract instance
 */
export function getReadOnlyContract(
  provider: ethers.Provider
): ethers.Contract {
  return new ethers.Contract(getContractAddress(), DECODE_TOKEN_ABI, provider);
}

/**
 * Creates a signer-connected contract instance for write operations.
 * Used for transactions that modify blockchain state.
 *
 * @param signer - An ethers.js signer (from MetaMask)
 * @returns A signer-connected DecodeToken contract instance
 */
export function getSignerContract(signer: ethers.Signer): ethers.Contract {
  return new ethers.Contract(getContractAddress(), DECODE_TOKEN_ABI, signer);
}

/**
 * Creates a default JSON-RPC provider for the configured chain.
 * Falls back to localhost if no RPC URL is configured.
 *
 * @returns An ethers.js provider
 */
export function getDefaultProvider(): ethers.JsonRpcProvider {
  const chainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID || "31337");
  const config = CHAIN_CONFIG[chainId];

  if (config?.rpcUrl) {
    return new ethers.JsonRpcProvider(config.rpcUrl);
  }

  return new ethers.JsonRpcProvider("http://127.0.0.1:8545");
}
