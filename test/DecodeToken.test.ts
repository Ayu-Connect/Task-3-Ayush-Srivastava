import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { DecodeToken } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

/**
 * DecodeToken (DCT) - Comprehensive Test Suite
 * =============================================
 * Covers deployment, transfers, approvals, minting, burning,
 * edge cases, and failure scenarios for 100% critical-path coverage.
 */
describe("DecodeToken", function () {
  // ===========================================================================
  // Test Fixture
  // ===========================================================================

  /**
   * Deploys a fresh DecodeToken instance for each test group.
   * Uses Hardhat's loadFixture for gas-efficient snapshot/revert.
   */
  async function deployDecodeTokenFixture() {
    const [owner, alice, bob, charlie] = await ethers.getSigners();

    const DecodeTokenFactory = await ethers.getContractFactory("DecodeToken");
    const token = await DecodeTokenFactory.deploy();
    await token.waitForDeployment();

    const INITIAL_SUPPLY = ethers.parseEther("1000000"); // 1,000,000 DCT
    const MAX_SUPPLY = ethers.parseEther("10000000"); // 10,000,000 DCT

    return { token, owner, alice, bob, charlie, INITIAL_SUPPLY, MAX_SUPPLY };
  }

  // ===========================================================================
  // Deployment Tests
  // ===========================================================================

  describe("Deployment", function () {
    it("should set the correct token name", async function () {
      const { token } = await loadFixture(deployDecodeTokenFixture);
      expect(await token.name()).to.equal("DecodeToken");
    });

    it("should set the correct token symbol", async function () {
      const { token } = await loadFixture(deployDecodeTokenFixture);
      expect(await token.symbol()).to.equal("DCT");
    });

    it("should set 18 decimals", async function () {
      const { token } = await loadFixture(deployDecodeTokenFixture);
      expect(await token.decimals()).to.equal(18);
    });

    it("should mint the initial supply to the deployer", async function () {
      const { token, owner, INITIAL_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );
      const ownerBalance = await token.balanceOf(owner.address);
      expect(ownerBalance).to.equal(INITIAL_SUPPLY);
    });

    it("should set total supply equal to initial supply", async function () {
      const { token, INITIAL_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );
      expect(await token.totalSupply()).to.equal(INITIAL_SUPPLY);
    });

    it("should set the deployer as the owner", async function () {
      const { token, owner } = await loadFixture(deployDecodeTokenFixture);
      expect(await token.owner()).to.equal(owner.address);
    });

    it("should set the correct INITIAL_SUPPLY constant", async function () {
      const { token, INITIAL_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );
      expect(await token.INITIAL_SUPPLY()).to.equal(INITIAL_SUPPLY);
    });

    it("should set the correct MAX_SUPPLY constant", async function () {
      const { token, MAX_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );
      expect(await token.MAX_SUPPLY()).to.equal(MAX_SUPPLY);
    });
  });

  // ===========================================================================
  // Transfer Tests
  // ===========================================================================

  describe("Transfers", function () {
    it("should transfer tokens between accounts", async function () {
      const { token, owner, alice } = await loadFixture(
        deployDecodeTokenFixture
      );
      const amount = ethers.parseEther("1000");

      await token.transfer(alice.address, amount);

      expect(await token.balanceOf(alice.address)).to.equal(amount);
    });

    it("should deduct tokens from sender", async function () {
      const { token, owner, alice, INITIAL_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );
      const amount = ethers.parseEther("1000");

      await token.transfer(alice.address, amount);

      expect(await token.balanceOf(owner.address)).to.equal(
        INITIAL_SUPPLY - amount
      );
    });

    it("should emit Transfer event on successful transfer", async function () {
      const { token, owner, alice } = await loadFixture(
        deployDecodeTokenFixture
      );
      const amount = ethers.parseEther("500");

      await expect(token.transfer(alice.address, amount))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, alice.address, amount);
    });

    it("should allow multiple sequential transfers", async function () {
      const { token, owner, alice, bob } = await loadFixture(
        deployDecodeTokenFixture
      );

      await token.transfer(alice.address, ethers.parseEther("100"));
      await token.transfer(bob.address, ethers.parseEther("200"));
      await token.transfer(alice.address, ethers.parseEther("50"));

      expect(await token.balanceOf(alice.address)).to.equal(
        ethers.parseEther("150")
      );
      expect(await token.balanceOf(bob.address)).to.equal(
        ethers.parseEther("200")
      );
    });

    it("should allow recipient to transfer received tokens", async function () {
      const { token, owner, alice, bob } = await loadFixture(
        deployDecodeTokenFixture
      );

      await token.transfer(alice.address, ethers.parseEther("1000"));
      await token.connect(alice).transfer(bob.address, ethers.parseEther("500"));

      expect(await token.balanceOf(alice.address)).to.equal(
        ethers.parseEther("500")
      );
      expect(await token.balanceOf(bob.address)).to.equal(
        ethers.parseEther("500")
      );
    });

    it("should not change total supply on transfer", async function () {
      const { token, alice, INITIAL_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );

      await token.transfer(alice.address, ethers.parseEther("1000"));
      expect(await token.totalSupply()).to.equal(INITIAL_SUPPLY);
    });
  });

  // ===========================================================================
  // Transfer Failure Tests
  // ===========================================================================

  describe("Transfer Failures", function () {
    it("should revert when transferring zero tokens", async function () {
      const { token, alice } = await loadFixture(deployDecodeTokenFixture);

      await expect(
        token.transfer(alice.address, 0)
      ).to.be.revertedWithCustomError(token, "DecodeToken__TransferAmountZero");
    });

    it("should revert when transferring more than balance", async function () {
      const { token, alice, bob } = await loadFixture(
        deployDecodeTokenFixture
      );

      // Alice has zero balance
      await expect(
        token.connect(alice).transfer(bob.address, ethers.parseEther("1"))
      ).to.be.reverted;
    });

    it("should revert when transferring to zero address", async function () {
      const { token } = await loadFixture(deployDecodeTokenFixture);

      await expect(
        token.transfer(ethers.ZeroAddress, ethers.parseEther("100"))
      ).to.be.reverted;
    });

    it("should revert self-transfer of zero amount", async function () {
      const { token, owner } = await loadFixture(deployDecodeTokenFixture);

      await expect(
        token.transfer(owner.address, 0)
      ).to.be.revertedWithCustomError(token, "DecodeToken__TransferAmountZero");
    });
  });

  // ===========================================================================
  // Approval Tests
  // ===========================================================================

  describe("Approvals", function () {
    it("should set allowance correctly", async function () {
      const { token, owner, alice } = await loadFixture(
        deployDecodeTokenFixture
      );
      const amount = ethers.parseEther("500");

      await token.approve(alice.address, amount);

      expect(await token.allowance(owner.address, alice.address)).to.equal(
        amount
      );
    });

    it("should emit Approval event", async function () {
      const { token, owner, alice } = await loadFixture(
        deployDecodeTokenFixture
      );
      const amount = ethers.parseEther("500");

      await expect(token.approve(alice.address, amount))
        .to.emit(token, "Approval")
        .withArgs(owner.address, alice.address, amount);
    });

    it("should allow overwriting existing allowance", async function () {
      const { token, owner, alice } = await loadFixture(
        deployDecodeTokenFixture
      );

      await token.approve(alice.address, ethers.parseEther("500"));
      await token.approve(alice.address, ethers.parseEther("1000"));

      expect(await token.allowance(owner.address, alice.address)).to.equal(
        ethers.parseEther("1000")
      );
    });

    it("should allow setting zero allowance", async function () {
      const { token, owner, alice } = await loadFixture(
        deployDecodeTokenFixture
      );

      await token.approve(alice.address, ethers.parseEther("500"));
      await token.approve(alice.address, 0);

      expect(await token.allowance(owner.address, alice.address)).to.equal(0);
    });

    it("should allow max uint256 approval", async function () {
      const { token, owner, alice } = await loadFixture(
        deployDecodeTokenFixture
      );
      const maxAmount = ethers.MaxUint256;

      await token.approve(alice.address, maxAmount);

      expect(await token.allowance(owner.address, alice.address)).to.equal(
        maxAmount
      );
    });
  });

  // ===========================================================================
  // TransferFrom Tests
  // ===========================================================================

  describe("TransferFrom", function () {
    it("should transfer tokens using allowance", async function () {
      const { token, owner, alice, bob } = await loadFixture(
        deployDecodeTokenFixture
      );
      const approveAmount = ethers.parseEther("1000");
      const transferAmount = ethers.parseEther("500");

      await token.approve(alice.address, approveAmount);
      await token
        .connect(alice)
        .transferFrom(owner.address, bob.address, transferAmount);

      expect(await token.balanceOf(bob.address)).to.equal(transferAmount);
    });

    it("should reduce allowance after transferFrom", async function () {
      const { token, owner, alice, bob } = await loadFixture(
        deployDecodeTokenFixture
      );
      const approveAmount = ethers.parseEther("1000");
      const transferAmount = ethers.parseEther("400");

      await token.approve(alice.address, approveAmount);
      await token
        .connect(alice)
        .transferFrom(owner.address, bob.address, transferAmount);

      expect(await token.allowance(owner.address, alice.address)).to.equal(
        approveAmount - transferAmount
      );
    });

    it("should emit Transfer event on transferFrom", async function () {
      const { token, owner, alice, bob } = await loadFixture(
        deployDecodeTokenFixture
      );
      const amount = ethers.parseEther("200");

      await token.approve(alice.address, amount);

      await expect(
        token
          .connect(alice)
          .transferFrom(owner.address, bob.address, amount)
      )
        .to.emit(token, "Transfer")
        .withArgs(owner.address, bob.address, amount);
    });

    it("should revert transferFrom without approval", async function () {
      const { token, owner, alice, bob } = await loadFixture(
        deployDecodeTokenFixture
      );

      await expect(
        token
          .connect(alice)
          .transferFrom(owner.address, bob.address, ethers.parseEther("100"))
      ).to.be.reverted;
    });

    it("should revert transferFrom exceeding allowance", async function () {
      const { token, owner, alice, bob } = await loadFixture(
        deployDecodeTokenFixture
      );

      await token.approve(alice.address, ethers.parseEther("100"));

      await expect(
        token
          .connect(alice)
          .transferFrom(owner.address, bob.address, ethers.parseEther("200"))
      ).to.be.reverted;
    });

    it("should revert transferFrom with zero amount", async function () {
      const { token, owner, alice, bob } = await loadFixture(
        deployDecodeTokenFixture
      );

      await token.approve(alice.address, ethers.parseEther("100"));

      await expect(
        token.connect(alice).transferFrom(owner.address, bob.address, 0)
      ).to.be.revertedWithCustomError(token, "DecodeToken__TransferAmountZero");
    });

    it("should not reduce allowance for max uint256 approval", async function () {
      const { token, owner, alice, bob } = await loadFixture(
        deployDecodeTokenFixture
      );

      await token.approve(alice.address, ethers.MaxUint256);
      await token
        .connect(alice)
        .transferFrom(owner.address, bob.address, ethers.parseEther("1000"));

      // Max uint256 approval should not decrease
      expect(await token.allowance(owner.address, alice.address)).to.equal(
        ethers.MaxUint256
      );
    });
  });

  // ===========================================================================
  // Minting Tests
  // ===========================================================================

  describe("Minting", function () {
    it("should allow owner to mint tokens", async function () {
      const { token, owner, alice } = await loadFixture(
        deployDecodeTokenFixture
      );
      const mintAmount = ethers.parseEther("5000");

      await token.mint(alice.address, mintAmount);

      expect(await token.balanceOf(alice.address)).to.equal(mintAmount);
    });

    it("should increase total supply on mint", async function () {
      const { token, alice, INITIAL_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );
      const mintAmount = ethers.parseEther("5000");

      await token.mint(alice.address, mintAmount);

      expect(await token.totalSupply()).to.equal(INITIAL_SUPPLY + mintAmount);
    });

    it("should emit TokensMinted event", async function () {
      const { token, alice } = await loadFixture(deployDecodeTokenFixture);
      const mintAmount = ethers.parseEther("5000");

      await expect(token.mint(alice.address, mintAmount))
        .to.emit(token, "TokensMinted")
        .withArgs(alice.address, mintAmount);
    });

    it("should also emit Transfer event on mint", async function () {
      const { token, alice } = await loadFixture(deployDecodeTokenFixture);
      const mintAmount = ethers.parseEther("5000");

      await expect(token.mint(alice.address, mintAmount))
        .to.emit(token, "Transfer")
        .withArgs(ethers.ZeroAddress, alice.address, mintAmount);
    });

    it("should revert when non-owner tries to mint", async function () {
      const { token, alice, bob } = await loadFixture(
        deployDecodeTokenFixture
      );

      await expect(
        token.connect(alice).mint(bob.address, ethers.parseEther("100"))
      ).to.be.reverted;
    });

    it("should revert when minting to zero address", async function () {
      const { token } = await loadFixture(deployDecodeTokenFixture);

      await expect(
        token.mint(ethers.ZeroAddress, ethers.parseEther("100"))
      ).to.be.revertedWithCustomError(token, "DecodeToken__MintToZeroAddress");
    });

    it("should revert when minting zero amount", async function () {
      const { token, alice } = await loadFixture(deployDecodeTokenFixture);

      await expect(
        token.mint(alice.address, 0)
      ).to.be.revertedWithCustomError(token, "DecodeToken__MintAmountZero");
    });

    it("should revert when minting would exceed max supply", async function () {
      const { token, alice, MAX_SUPPLY, INITIAL_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );

      const exceeding = MAX_SUPPLY - INITIAL_SUPPLY + ethers.parseEther("1");

      await expect(token.mint(alice.address, exceeding)).to.be.revertedWith(
        "DecodeToken: would exceed max supply"
      );
    });

    it("should allow minting up to max supply", async function () {
      const { token, alice, MAX_SUPPLY, INITIAL_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );

      const remaining = MAX_SUPPLY - INITIAL_SUPPLY;
      await token.mint(alice.address, remaining);

      expect(await token.totalSupply()).to.equal(MAX_SUPPLY);
    });
  });

  // ===========================================================================
  // Burning Tests
  // ===========================================================================

  describe("Burning", function () {
    it("should allow token holder to burn their tokens", async function () {
      const { token, owner, INITIAL_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );
      const burnAmount = ethers.parseEther("1000");

      await token.burn(burnAmount);

      expect(await token.balanceOf(owner.address)).to.equal(
        INITIAL_SUPPLY - burnAmount
      );
    });

    it("should decrease total supply on burn", async function () {
      const { token, INITIAL_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );
      const burnAmount = ethers.parseEther("1000");

      await token.burn(burnAmount);

      expect(await token.totalSupply()).to.equal(INITIAL_SUPPLY - burnAmount);
    });

    it("should emit TokensBurned event", async function () {
      const { token, owner } = await loadFixture(deployDecodeTokenFixture);
      const burnAmount = ethers.parseEther("1000");

      await expect(token.burn(burnAmount))
        .to.emit(token, "TokensBurned")
        .withArgs(owner.address, burnAmount);
    });

    it("should emit Transfer event to zero address on burn", async function () {
      const { token, owner } = await loadFixture(deployDecodeTokenFixture);
      const burnAmount = ethers.parseEther("1000");

      await expect(token.burn(burnAmount))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, ethers.ZeroAddress, burnAmount);
    });

    it("should revert when burning more than balance", async function () {
      const { token, alice } = await loadFixture(deployDecodeTokenFixture);

      await expect(
        token.connect(alice).burn(ethers.parseEther("1"))
      ).to.be.reverted;
    });

    it("should allow burnFrom with sufficient allowance", async function () {
      const { token, owner, alice, INITIAL_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );
      const burnAmount = ethers.parseEther("500");

      await token.approve(alice.address, burnAmount);
      await token.connect(alice).burnFrom(owner.address, burnAmount);

      expect(await token.balanceOf(owner.address)).to.equal(
        INITIAL_SUPPLY - burnAmount
      );
    });

    it("should emit TokensBurned event on burnFrom", async function () {
      const { token, owner, alice } = await loadFixture(
        deployDecodeTokenFixture
      );
      const burnAmount = ethers.parseEther("500");

      await token.approve(alice.address, burnAmount);

      await expect(token.connect(alice).burnFrom(owner.address, burnAmount))
        .to.emit(token, "TokensBurned")
        .withArgs(owner.address, burnAmount);
    });

    it("should revert burnFrom without allowance", async function () {
      const { token, owner, alice } = await loadFixture(
        deployDecodeTokenFixture
      );

      await expect(
        token.connect(alice).burnFrom(owner.address, ethers.parseEther("100"))
      ).to.be.reverted;
    });

    it("should reduce allowance after burnFrom", async function () {
      const { token, owner, alice } = await loadFixture(
        deployDecodeTokenFixture
      );
      const approveAmount = ethers.parseEther("1000");
      const burnAmount = ethers.parseEther("400");

      await token.approve(alice.address, approveAmount);
      await token.connect(alice).burnFrom(owner.address, burnAmount);

      expect(await token.allowance(owner.address, alice.address)).to.equal(
        approveAmount - burnAmount
      );
    });
  });

  // ===========================================================================
  // Edge Case Tests
  // ===========================================================================

  describe("Edge Cases", function () {
    it("should handle transfer of 1 wei (smallest unit)", async function () {
      const { token, alice } = await loadFixture(deployDecodeTokenFixture);

      await token.transfer(alice.address, 1n);
      expect(await token.balanceOf(alice.address)).to.equal(1n);
    });

    it("should handle transfer of entire balance", async function () {
      const { token, owner, alice, INITIAL_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );

      await token.transfer(alice.address, INITIAL_SUPPLY);

      expect(await token.balanceOf(owner.address)).to.equal(0);
      expect(await token.balanceOf(alice.address)).to.equal(INITIAL_SUPPLY);
    });

    it("should handle chain of transfers between multiple accounts", async function () {
      const { token, owner, alice, bob, charlie } = await loadFixture(
        deployDecodeTokenFixture
      );
      const amount = ethers.parseEther("100");

      await token.transfer(alice.address, amount);
      await token.connect(alice).transfer(bob.address, amount);
      await token.connect(bob).transfer(charlie.address, amount);

      expect(await token.balanceOf(alice.address)).to.equal(0);
      expect(await token.balanceOf(bob.address)).to.equal(0);
      expect(await token.balanceOf(charlie.address)).to.equal(amount);
    });

    it("should correctly report zero balance for new accounts", async function () {
      const { token, alice } = await loadFixture(deployDecodeTokenFixture);

      expect(await token.balanceOf(alice.address)).to.equal(0);
    });

    it("should correctly report zero allowance by default", async function () {
      const { token, alice, bob } = await loadFixture(
        deployDecodeTokenFixture
      );

      expect(await token.allowance(alice.address, bob.address)).to.equal(0);
    });

    it("should handle self-transfer with non-zero amount", async function () {
      const { token, owner, INITIAL_SUPPLY } = await loadFixture(
        deployDecodeTokenFixture
      );

      await token.transfer(owner.address, ethers.parseEther("100"));
      expect(await token.balanceOf(owner.address)).to.equal(INITIAL_SUPPLY);
    });

    it("should handle approve to self", async function () {
      const { token, owner } = await loadFixture(deployDecodeTokenFixture);

      await token.approve(owner.address, ethers.parseEther("100"));
      expect(await token.allowance(owner.address, owner.address)).to.equal(
        ethers.parseEther("100")
      );
    });
  });

  // ===========================================================================
  // Ownership Tests
  // ===========================================================================

  describe("Ownership", function () {
    it("should allow owner to transfer ownership", async function () {
      const { token, owner, alice } = await loadFixture(
        deployDecodeTokenFixture
      );

      await token.transferOwnership(alice.address);
      expect(await token.owner()).to.equal(alice.address);
    });

    it("should allow owner to renounce ownership", async function () {
      const { token } = await loadFixture(deployDecodeTokenFixture);

      await token.renounceOwnership();
      expect(await token.owner()).to.equal(ethers.ZeroAddress);
    });

    it("should prevent minting after ownership renounced", async function () {
      const { token, alice } = await loadFixture(deployDecodeTokenFixture);

      await token.renounceOwnership();

      await expect(
        token.mint(alice.address, ethers.parseEther("100"))
      ).to.be.reverted;
    });

    it("should prevent non-owner from transferring ownership", async function () {
      const { token, alice, bob } = await loadFixture(
        deployDecodeTokenFixture
      );

      await expect(
        token.connect(alice).transferOwnership(bob.address)
      ).to.be.reverted;
    });
  });
});
