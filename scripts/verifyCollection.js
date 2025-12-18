import { initMetaplex } from '../utils/metaplexHelpers.js';
import { loadWallet, getConnection } from '../utils/solanaConnection.js';
import { PublicKey } from '@solana/web3.js';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Verify NFT collection and display statistics
 */

const CACHE_FILE = './cache.json';

async function verifyCollection() {
  try {
    console.log('🔍 Verifying NFT Collection...\n');

    const wallet = loadWallet();
    const connection = getConnection();
    const metaplex = initMetaplex(wallet);

    // Load cache
    if (!fs.existsSync(CACHE_FILE)) {
      console.error('❌ Cache file not found.');
      process.exit(1);
    }

    const cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));

    // Verify Collection
    if (cache.collection) {
      console.log('📁 Collection Information:');
      console.log(`   Address: ${cache.collection.address}`);
      console.log(`   Name: ${cache.collection.name}`);
      console.log(`   Symbol: ${cache.collection.symbol}`);

      const collectionNft = await metaplex.nfts().findByMint({
        mintAddress: new PublicKey(cache.collection.address)
      });

      console.log(`   Supply: ${collectionNft.mint.supply.basisPoints}`);
      console.log(`   Verified: ${collectionNft.collection?.verified || 'N/A'}\n`);
    }

    // Verify Candy Machine
    if (cache.candyMachine) {
      console.log('🍬 Candy Machine Information:');
      console.log(`   Address: ${cache.candyMachine.address}`);

      const candyMachine = await metaplex.candyMachines().findByAddress({
        address: new PublicKey(cache.candyMachine.address)
      });

      console.log(`   Items Available: ${candyMachine.itemsAvailable}`);
      console.log(`   Items Minted: ${candyMachine.itemsMinted}`);
      console.log(`   Items Remaining: ${candyMachine.itemsAvailable - candyMachine.itemsMinted}\n`);
    }

    // Verify Uploaded Assets
    const uploadedTracks = Object.keys(cache).filter(k => k.startsWith('track_') && cache[k].completed);
    console.log('📦 Uploaded Assets:');
    console.log(`   Total Tracks: ${uploadedTracks.length}`);
    console.log(`   Expected: 989\n`);

    // Verify Minted NFTs
    if (cache.mintedNFTs) {
      console.log('🎨 Minted NFTs:');
      console.log(`   Total Minted: ${cache.mintedNFTs.length}\n`);

      console.log('   Recent Mints:');
      cache.mintedNFTs.slice(-5).forEach((nft, idx) => {
        console.log(`   ${idx + 1}. ${nft.name || nft.address}`);
        console.log(`      ${nft.address}`);
        console.log(`      Minted: ${new Date(nft.mintedAt).toLocaleString()}`);
      });
    }

    console.log('\n✨ Verification complete!');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

verifyCollection();
