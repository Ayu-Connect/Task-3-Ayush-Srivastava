import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * Deployment Script for DecodeToken (DCT)
 * ----------------------------------------
 * Deploys the DecodeToken ERC-20 contract and saves the deployed
 * address to a JSON file for frontend consumption.
 *
 * Usage:
 *   npx hardhat run scripts/deploy.ts --network localhost
 *   npx hardhat run scripts/deploy.ts --network sepolia
 */
async function main(): Promise<void> {
  console.log("=".repeat(60));
  console.log("  DecodeToken (DCT) - Deployment Script");
  console.log("=".repeat(60));

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  const deployerAddress = await deployer.getAddress();
  const deployerBalance = await ethers.provider.getBalance(deployerAddress);

  console.log("\n📋 Deployment Details:");
  console.log(`   Deployer:  ${deployerAddress}`);
  console.log(`   Balance:   ${ethers.formatEther(deployerBalance)} ETH`);
  console.log(`   Network:   ${(await ethers.provider.getNetwork()).name}`);
  console.log(`   Chain ID:  ${(await ethers.provider.getNetwork()).chainId}`);

  // Deploy DecodeToken
  console.log("\n🚀 Deploying DecodeToken...");
  const DecodeToken = await ethers.getContractFactory("DecodeToken");
  const decodeToken = await DecodeToken.deploy();
  await decodeToken.waitForDeployment();

  const contractAddress = await decodeToken.getAddress();

  // Verify deployment by reading contract state
  const tokenName = await decodeToken.name();
  const tokenSymbol = await decodeToken.symbol();
  const tokenDecimals = await decodeToken.decimals();
  const totalSupply = await decodeToken.totalSupply();
  const deployerTokenBalance = await decodeToken.balanceOf(deployerAddress);

  console.log("\n✅ DecodeToken Deployed Successfully!");
  console.log(`   Contract:  ${contractAddress}`);
  console.log(`   Name:      ${tokenName}`);
  console.log(`   Symbol:    ${tokenSymbol}`);
  console.log(`   Decimals:  ${tokenDecimals}`);
  console.log(
    `   Supply:    ${ethers.formatUnits(totalSupply, tokenDecimals)} ${tokenSymbol}`
  );
  console.log(
    `   Deployer:  ${ethers.formatUnits(deployerTokenBalance, tokenDecimals)} ${tokenSymbol}`
  );

  // Save deployed addresses to JSON file
  const deployedAddresses = {
    network: (await ethers.provider.getNetwork()).name,
    chainId: Number((await ethers.provider.getNetwork()).chainId),
    deployer: deployerAddress,
    contracts: {
      DecodeToken: contractAddress,
    },
    deployedAt: new Date().toISOString(),
  };

  const outputPath = path.join(__dirname, "..", "deployed-addresses.json");
  fs.writeFileSync(outputPath, JSON.stringify(deployedAddresses, null, 2));
  console.log(`\n💾 Addresses saved to: deployed-addresses.json`);

  // Copy ABI to frontend
  const abiSourcePath = path.join(
    __dirname,
    "..",
    "artifacts",
    "contracts",
    "DecodeToken.sol",
    "DecodeToken.json"
  );

  const abiDestDir = path.join(__dirname, "..", "frontend", "lib");
  const abiDestPath = path.join(abiDestDir, "DecodeToken.json");

  if (fs.existsSync(abiSourcePath)) {
    if (!fs.existsSync(abiDestDir)) {
      fs.mkdirSync(abiDestDir, { recursive: true });
    }
    fs.copyFileSync(abiSourcePath, abiDestPath);
    console.log(`📄 ABI copied to: frontend/lib/DecodeToken.json`);
  }

  console.log("\n" + "=".repeat(60));
  console.log("  Deployment Complete!");
  console.log("=".repeat(60));
}

main()
  .then(() => process.exit(0))
  .catch((error: Error) => {
    console.error("\n❌ Deployment Failed:", error.message);
    process.exit(1);
  });
