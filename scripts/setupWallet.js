import { loadWallet, getConnection, getWalletBalance, requestAirdrop } from '../utils/solanaConnection.js';
import bs58 from 'bs58';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Setup and verify Solana wallet
 */

async function setupWallet() {
  try {
    console.log('💰 Setting up Solana Wallet...\n');

    const wallet = loadWallet();
    const connection = getConnection();

    console.log('✅ Wallet loaded successfully!');
    console.log(`   Public Key: ${wallet.publicKey.toString()}`);
    console.log(`   Network: ${process.env.SOLANA_NETWORK || 'devnet'}\n`);

    // Check balance
    const balance = await getWalletBalance(connection, wallet);
    console.log(`💵 Current Balance: ${balance.toFixed(4)} SOL\n`);

    // Offer airdrop on devnet
    if (process.env.SOLANA_NETWORK === 'devnet' && balance < 2) {
      console.log('💧 Low balance detected. Requesting airdrop...');
      const success = await requestAirdrop(connection, wallet, 2);

      if (success) {
        const newBalance = await getWalletBalance(connection, wallet);
        console.log(`✅ New Balance: ${newBalance.toFixed(4)} SOL\n`);
      }
    }

    // Export private key for backup
    console.log('🔐 Wallet Security:');
    console.log('   IMPORTANT: Keep your private key secure!');
    console.log(`   Base58 Private Key: ${bs58.encode(wallet.secretKey)}`);
    console.log('\n   Save this key in your .env file as WALLET_PRIVATE_KEY');

    console.log('\n✨ Wallet setup complete!');
    console.log('\n⚠️  Next steps:');
    console.log('1. Ensure you have enough SOL for transactions');
    console.log('2. Update .env with your configuration');
    console.log('3. Add your track list to config/trackList.json');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

setupWallet();
