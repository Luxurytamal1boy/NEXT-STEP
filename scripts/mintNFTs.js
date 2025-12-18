import { initMetaplex } from '../utils/metaplexHelpers.js';
import { loadWallet, getConnection, getWalletBalance } from '../utils/solanaConnection.js';
import { PublicKey } from '@solana/web3.js';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Mint NFTs from Candy Machine
 * This can be used to mint single or multiple NFTs
 */

const CACHE_FILE = './cache.json';

async function mintNFTs() {
  try {
    const args = process.argv.slice(2);
    const count = parseInt(args[0]) || 1;

    console.log(`🎨 Minting ${count} NFT(s)...\n`);

    // Load wallet and initialize
    const wallet = loadWallet();
    const connection = getConnection();
    const metaplex = initMetaplex(wallet);

    console.log(`💰 Wallet: ${wallet.publicKey.toString()}`);
    const balance = await getWalletBalance(connection, wallet);
    console.log(`💵 Balance: ${balance.toFixed(4)} SOL\n`);

    // Load cache
    if (!fs.existsSync(CACHE_FILE)) {
      console.error('❌ Cache file not found. Create Candy Machine first.');
      process.exit(1);
    }

    const cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));

    if (!cache.candyMachine) {
      console.error('❌ Candy Machine not found in cache. Run create-candy-machine first.');
      process.exit(1);
    }

    const candyMachineAddress = new PublicKey(cache.candyMachine.address);
    console.log(`🍬 Candy Machine: ${candyMachineAddress.toString()}\n`);

    // Load Candy Machine
    const candyMachine = await metaplex.candyMachines().findByAddress({
      address: candyMachineAddress
    });

    console.log(`📊 Candy Machine Status:`);
    console.log(`   Items Available: ${candyMachine.itemsAvailable}`);
    console.log(`   Items Redeemed: ${candyMachine.itemsMinted}\n`);

    // Mint NFTs
    const minted = [];

    for (let i = 0; i < count; i++) {
      try {
        console.log(`🎨 Minting NFT ${i + 1}/${count}...`);

        const { nft } = await metaplex.candyMachines().mint({
          candyMachine,
          collectionUpdateAuthority: wallet.publicKey
        });

        console.log(`✅ Minted: ${nft.address.toString()}`);
        minted.push(nft.address.toString());

        // Update cache
        cache.candyMachine.itemsRedeemed = (cache.candyMachine.itemsRedeemed || 0) + 1;
        if (!cache.mintedNFTs) cache.mintedNFTs = [];
        cache.mintedNFTs.push({
          address: nft.address.toString(),
          name: nft.name,
          mintedAt: new Date().toISOString()
        });

        fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));

        // Small delay between mints
        if (i < count - 1) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }

      } catch (error) {
        console.error(`❌ Error minting NFT ${i + 1}:`, error.message);
      }
    }

    console.log(`\n✨ Minting complete!`);
    console.log(`✅ Successfully minted: ${minted.length}/${count}`);
    console.log(`\n🎉 NFT Addresses:`);
    minted.forEach((addr, idx) => {
      console.log(`   ${idx + 1}. ${addr}`);
      console.log(`      View: https://solscan.io/token/${addr}?cluster=${process.env.SOLANA_NETWORK || 'devnet'}`);
    });

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

mintNFTs();
