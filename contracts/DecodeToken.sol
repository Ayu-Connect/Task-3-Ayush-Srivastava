// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title DecodeToken (DCT)
 * @author Project 3 - ERC-20 Token Wallet & Value Transfer DApp
 * @notice A production-grade ERC-20 token with minting, burning, and ownership controls.
 * @dev Built on OpenZeppelin's audited ERC20, ERC20Burnable, and Ownable contracts.
 *
 * Token Details:
 * - Name: DecodeToken
 * - Symbol: DCT
 * - Decimals: 18 (default)
 * - Initial Supply: 1,000,000 DCT (minted to deployer)
 *
 * Features:
 * - Standard ERC-20 (transfer, approve, transferFrom, allowance, balanceOf)
 * - Burnable (burn, burnFrom)
 * - Owner-restricted minting (for testnet faucet functionality)
 * - Custom errors for gas-efficient reverts
 * - Comprehensive event emission via OpenZeppelin base
 */
contract DecodeToken is ERC20, ERC20Burnable, Ownable {
    // =========================================================================
    // Custom Errors
    // =========================================================================

    /// @notice Thrown when attempting to mint zero tokens
    error DecodeToken__MintAmountZero();

    /// @notice Thrown when attempting to mint to the zero address
    error DecodeToken__MintToZeroAddress();

    /// @notice Thrown when attempting to transfer zero tokens
    error DecodeToken__TransferAmountZero();

    // =========================================================================
    // Constants
    // =========================================================================

    /// @notice Initial supply of 1,000,000 tokens (with 18 decimals)
    uint256 public constant INITIAL_SUPPLY = 1_000_000 * 10 ** 18;

    /// @notice Maximum supply cap of 10,000,000 tokens (with 18 decimals)
    uint256 public constant MAX_SUPPLY = 10_000_000 * 10 ** 18;

    // =========================================================================
    // Events
    // =========================================================================

    /// @notice Emitted when new tokens are minted by the owner
    /// @param to The recipient address
    /// @param amount The amount of tokens minted
    event TokensMinted(address indexed to, uint256 amount);

    /// @notice Emitted when tokens are burned
    /// @param from The address burning tokens
    /// @param amount The amount of tokens burned
    event TokensBurned(address indexed from, uint256 amount);

    // =========================================================================
    // Constructor
    // =========================================================================

    /**
     * @notice Deploys the DecodeToken contract and mints initial supply to deployer.
     * @dev Sets the deployer as both the initial token holder and the contract owner.
     *      The deployer receives the full INITIAL_SUPPLY of 1,000,000 DCT.
     */
    constructor() ERC20("DecodeToken", "DCT") Ownable(msg.sender) {
        _mint(msg.sender, INITIAL_SUPPLY);
    }

    // =========================================================================
    // External Functions
    // =========================================================================

    /**
     * @notice Mints new tokens to a specified address. Restricted to owner.
     * @dev Used for testnet faucet functionality. Respects MAX_SUPPLY cap.
     * @param to The address to receive the minted tokens
     * @param amount The amount of tokens to mint (in wei units, 18 decimals)
     *
     * Requirements:
     * - Caller must be the contract owner
     * - `to` cannot be the zero address
     * - `amount` must be greater than zero
     * - Total supply after minting must not exceed MAX_SUPPLY
     */
    function mint(address to, uint256 amount) external onlyOwner {
        if (to == address(0)) revert DecodeToken__MintToZeroAddress();
        if (amount == 0) revert DecodeToken__MintAmountZero();
        require(
            totalSupply() + amount <= MAX_SUPPLY,
            "DecodeToken: would exceed max supply"
        );
        _mint(to, amount);
        emit TokensMinted(to, amount);
    }

    // =========================================================================
    // Public Functions (Overrides with Validation)
    // =========================================================================

    /**
     * @notice Transfers tokens from the caller to a recipient.
     * @dev Adds zero-amount validation on top of OpenZeppelin's transfer.
     * @param to The recipient address
     * @param value The amount of tokens to transfer
     * @return success True if the transfer succeeded
     */
    function transfer(
        address to,
        uint256 value
    ) public override returns (bool) {
        if (value == 0) revert DecodeToken__TransferAmountZero();
        return super.transfer(to, value);
    }

    /**
     * @notice Transfers tokens from one address to another using allowance.
     * @dev Adds zero-amount validation on top of OpenZeppelin's transferFrom.
     * @param from The address to transfer tokens from
     * @param to The address to transfer tokens to
     * @param value The amount of tokens to transfer
     * @return success True if the transfer succeeded
     */
    function transferFrom(
        address from,
        address to,
        uint256 value
    ) public override returns (bool) {
        if (value == 0) revert DecodeToken__TransferAmountZero();
        return super.transferFrom(from, to, value);
    }

    /**
     * @notice Burns tokens from the caller's balance.
     * @dev Overrides ERC20Burnable to emit custom TokensBurned event.
     * @param value The amount of tokens to burn
     */
    function burn(uint256 value) public override {
        super.burn(value);
        emit TokensBurned(msg.sender, value);
    }

    /**
     * @notice Burns tokens from another account using allowance.
     * @dev Overrides ERC20Burnable to emit custom TokensBurned event.
     * @param account The account whose tokens will be burned
     * @param value The amount of tokens to burn
     */
    function burnFrom(address account, uint256 value) public override {
        super.burnFrom(account, value);
        emit TokensBurned(account, value);
    }
}
