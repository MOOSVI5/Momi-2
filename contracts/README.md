# MomiCoin (MOMI) ERC-20 Deployment Guide

`contracts/MomiCoin.sol` is a standalone ERC-20 token contract ready to deploy on **Base**, **Polygon**, **Ethereum**, or free EVM testnets (**Base Sepolia** / **Polygon Amoy**).

## Quick Deploy via Remix + MetaMask (No CLI Required)

1. Open [Remix IDE](https://remix.ethereum.org).
2. Create a file named `MomiCoin.sol` and paste the contents of `contracts/MomiCoin.sol`.
3. In the **Solidity Compiler** tab, choose compiler version `0.8.20` (or `0.8.x`) and click **Compile MomiCoin.sol**.
4. In the **Deploy & Run Transactions** tab:
   - Set **Environment** to **Injected Provider - MetaMask**.
   - Select your target network in MetaMask (e.g. **Base Sepolia** for free testing or **Base Mainnet** / **Polygon** for production).
   - Enter `100000000` (100,000,000 MOMI initial supply) next to **Deploy** and confirm in MetaMask.
5. Copy the deployed contract `0x...` address.
6. Either paste it directly into **MomiGram Wallet → Web3 ERC-20 → Token Contract** or set `VITE_MOMI_TOKEN_ADDRESS` in your `.env` / GitHub Repository Secrets.
