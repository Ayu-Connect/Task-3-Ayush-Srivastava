/**
 * Utility Functions
 * -----------------
 * Shared helpers for string formatting, class merging,
 * and blockchain data presentation.
 */

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// =============================================================================
// Class Name Utility
// =============================================================================

/**
 * Merges Tailwind CSS classes with clsx for conditional class names.
 * Handles conflicts by letting later classes override earlier ones.
 *
 * @param inputs - Class values to merge
 * @returns Merged class string
 *
 * @example
 * cn("px-4 py-2", isActive && "bg-primary-500", "px-6")
 * // => "py-2 px-6 bg-primary-500" (px-6 overrides px-4)
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// =============================================================================
// Address Formatting
// =============================================================================

/**
 * Formats a blockchain address for display by truncating the middle.
 *
 * @param address - Full Ethereum address (0x...)
 * @param startChars - Characters to show at start (default: 6)
 * @param endChars - Characters to show at end (default: 4)
 * @returns Formatted address like "0x1234...abcd"
 */
export function formatAddress(
  address: string,
  startChars: number = 6,
  endChars: number = 4
): string {
  if (!address) return "";
  if (address.length <= startChars + endChars) return address;
  return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
}

// =============================================================================
// Token Amount Formatting
// =============================================================================

/**
 * Formats a token amount from wei to human-readable string.
 *
 * @param amount - Token amount in wei (BigInt or string)
 * @param decimals - Token decimals (default: 18)
 * @param displayDecimals - Decimal places to show (default: 4)
 * @returns Formatted amount like "1,234.5678"
 */
export function formatTokenAmount(
  amount: bigint | string,
  decimals: number = 18,
  displayDecimals: number = 4
): string {
  try {
    const value = typeof amount === "string" ? BigInt(amount) : amount;
    const divisor = BigInt(10 ** decimals);
    const integerPart = value / divisor;
    const fractionalPart = value % divisor;

    // Format fractional part
    const fractionalStr = fractionalPart
      .toString()
      .padStart(decimals, "0")
      .slice(0, displayDecimals);

    // Format integer part with commas
    const integerStr = integerPart.toLocaleString("en-US");

    // Remove trailing zeros from fractional part
    const trimmedFractional = fractionalStr.replace(/0+$/, "");

    if (trimmedFractional) {
      return `${integerStr}.${trimmedFractional}`;
    }
    return integerStr;
  } catch {
    return "0";
  }
}

/**
 * Formats an ETH value for display with appropriate precision.
 *
 * @param weiValue - Amount in wei
 * @param displayDecimals - Decimal places to show (default: 6)
 * @returns Formatted ETH amount
 */
export function formatEthValue(
  weiValue: bigint | string,
  displayDecimals: number = 6
): string {
  return formatTokenAmount(weiValue, 18, displayDecimals);
}

// =============================================================================
// Timestamp Formatting
// =============================================================================

/**
 * Formats a UNIX timestamp into a human-readable date/time string.
 *
 * @param timestamp - UNIX timestamp in seconds
 * @returns Formatted string like "Jun 24, 2026, 8:30 PM"
 */
export function formatTimestamp(timestamp: number): string {
  if (!timestamp) return "—";
  return new Date(timestamp * 1000).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Returns a relative time string (e.g., "5 minutes ago").
 *
 * @param timestamp - UNIX timestamp in seconds
 * @returns Relative time string
 */
export function timeAgo(timestamp: number): string {
  if (!timestamp) return "—";
  const now = Math.floor(Date.now() / 1000);
  const diff = now - timestamp;

  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return formatTimestamp(timestamp);
}

// =============================================================================
// Validation Helpers
// =============================================================================

/**
 * Validates an Ethereum address format.
 *
 * @param address - Address string to validate
 * @returns True if the address is a valid Ethereum address
 */
export function isValidAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Validates that a token amount string is a valid positive number.
 *
 * @param amount - Amount string to validate
 * @returns True if the amount is a valid positive number
 */
export function isValidAmount(amount: string): boolean {
  if (!amount || amount.trim() === "") return false;
  const num = Number(amount);
  return !isNaN(num) && num > 0 && isFinite(num);
}

// =============================================================================
// Clipboard
// =============================================================================

/**
 * Copies text to clipboard with fallback for older browsers.
 *
 * @param text - Text to copy
 * @returns Promise that resolves when copy is complete
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand("copy");
    document.body.removeChild(textarea);
    return success;
  }
}

// =============================================================================
// Transaction Hash Formatting
// =============================================================================

/**
 * Formats a transaction hash for display by truncating.
 *
 * @param hash - Full transaction hash
 * @returns Shortened hash like "0x1234...abcd"
 */
export function formatTxHash(hash: string): string {
  return formatAddress(hash, 10, 8);
}
