import { run } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * Verification Script for DecodeToken
 * -------------------------------------
 * Verifies the deployed contract on Etherscan.
 * Reads the contract address from deployed-addresses.json.
 *
 * Usage:
 *   npx hardhat run scripts/verify.ts --network sepolia
 */
async function main(): Promise<void> {
  console.log("=".repeat(60));
  console.log("  DecodeToken (DCT) - Etherscan Verification");
  console.log("=".repeat(60));

  // Read deployed addresses
  const addressesPath = path.join(__dirname, "..", "deployed-addresses.json");

  if (!fs.existsSync(addressesPath)) {
    throw new Error(
      "deployed-addresses.json not found. Deploy the contract first."
    );
  }

  const addresses = JSON.parse(fs.readFileSync(addressesPath, "utf8"));
  const contractAddress = addresses.contracts.DecodeToken;

  if (!contractAddress) {
    throw new Error("DecodeToken address not found in deployed-addresses.json");
  }

  console.log(`\n🔍 Verifying DecodeToken at: ${contractAddress}`);
  console.log(`   Network: ${addresses.network}`);
  console.log(`   Chain ID: ${addresses.chainId}`);

  try {
    await run("verify:verify", {
      address: contractAddress,
      constructorArguments: [],
    });
    console.log("\n✅ Contract verified successfully on Etherscan!");
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : String(error);

    if (errorMessage.toLowerCase().includes("already verified")) {
      console.log("\n✅ Contract is already verified on Etherscan.");
    } else {
      console.error("\n❌ Verification failed:", errorMessage);
      throw error;
    }
  }

  console.log("\n" + "=".repeat(60));
  console.log("  Verification Complete!");
  console.log("=".repeat(60));
}

main()
  .then(() => process.exit(0))
  .catch((error: Error) => {
    console.error("Verification error:", error.message);
    process.exit(1);
  });
