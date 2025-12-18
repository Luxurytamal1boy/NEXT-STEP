import { Connection, Keypair, clusterApiUrl } from '@solana/web3.js';
import bs58 from 'bs58';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

/**
 * Get Solana connection based on network configuration
 */
export function getConnection() {
  const network = process.env.SOLANA_NETWORK || 'devnet';
  const rpcUrl = process.env.SOLANA_RPC_URL || clusterApiUrl(network);

  console.log(`Connecting to Solana ${network} at ${rpcUrl}`);
  return new Connection(rpcUrl, 'confirmed');
}

/**
 * Load wallet keypair from environment or file
 */
export function loadWallet() {
  try {
    // Try loading from environment variable (base58 private key)
    if (process.env.WALLET_PRIVATE_KEY) {
      console.log('Loading wallet from environment variable...');
      const privateKey = bs58.decode(process.env.WALLET_PRIVATE_KEY);
      return Keypair.fromSecretKey(privateKey);
    }

    // Try loading from wallet.json file
    if (fs.existsSync('./wallet.json')) {
      console.log('Loading wallet from wallet.json...');
      const walletData = JSON.parse(fs.readFileSync('./wallet.json', 'utf-8'));
      return Keypair.fromSecretKey(new Uint8Array(walletData));
    }

    // Generate a new wallet if none exists
    console.log('No wallet found. Generating new wallet...');
    const newWallet = Keypair.generate();
    console.log('New wallet public key:', newWallet.publicKey.toString());
    console.log('WARNING: Save your private key securely!');
    console.log('Base58 Private Key:', bs58.encode(newWallet.secretKey));

    // Save to wallet.json
    fs.writeFileSync(
      './wallet.json',
      JSON.stringify(Array.from(newWallet.secretKey), null, 2)
    );

    return newWallet;
  } catch (error) {
    console.error('Error loading wallet:', error);
    throw new Error('Failed to load wallet. Please check your configuration.');
  }
}

/**
 * Get wallet balance
 */
export async function getWalletBalance(connection, wallet) {
  const balance = await connection.getBalance(wallet.publicKey);
  return balance / 1e9; // Convert lamports to SOL
}

/**
 * Request airdrop (devnet only)
 */
export async function requestAirdrop(connection, wallet, amount = 2) {
  const network = process.env.SOLANA_NETWORK || 'devnet';

  if (network !== 'devnet') {
    console.log('Airdrop only available on devnet');
    return false;
  }

  try {
    console.log(`Requesting ${amount} SOL airdrop...`);
    const signature = await connection.requestAirdrop(
      wallet.publicKey,
      amount * 1e9 // Convert SOL to lamports
    );

    await connection.confirmTransaction(signature);
    console.log('Airdrop successful!');
    return true;
  } catch (error) {
    console.error('Airdrop failed:', error.message);
    return false;
  }
}

export default {
  getConnection,
  loadWallet,
  getWalletBalance,
  requestAirdrop
};
