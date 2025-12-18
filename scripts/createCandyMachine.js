import { initMetaplex, createCollection } from '../utils/metaplexHelpers.js';
import { loadWallet, getConnection, getWalletBalance } from '../utils/solanaConnection.js';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Create Candy Machine for NFT collection
 * This sets up the minting machine with all configuration
 */

const CACHE_FILE = './cache.json';
const CONFIG_FILE = './config/candyMachineConfig.json';

async function createCandyMachine() {
  try {
    console.log('🍬 Creating Candy Machine...\n');

    // Load wallet and initialize
    const wallet = loadWallet();
    const connection = getConnection();
    const metaplex = initMetaplex(wallet);

    console.log(`💰 Wallet: ${wallet.publicKey.toString()}`);
    const balance = await getWalletBalance(connection, wallet);
    console.log(`💵 Balance: ${balance.toFixed(4)} SOL\n`);

    if (balance < 1) {
      console.error('❌ Insufficient balance. You need at least 1 SOL for Candy Machine creation.');
      process.exit(1);
    }

    // Load cache
    if (!fs.existsSync(CACHE_FILE)) {
      console.error('❌ Cache file not found. Please run upload-assets first.');
      process.exit(1);
    }

    const cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));
    const uploadedTracks = Object.keys(cache).filter(k => cache[k].completed).length;

    console.log(`📦 Found ${uploadedTracks} uploaded tracks in cache\n`);

    if (uploadedTracks === 0) {
      console.error('❌ No tracks uploaded yet. Run upload-assets first.');
      process.exit(1);
    }

    // Load config
    const config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));

    // Step 1: Create collection NFT
    console.log('📁 Step 1: Creating Collection NFT...\n');

    const collectionName = process.env.COLLECTION_NAME || 'Music NFT Collection';
    const collectionSymbol = process.env.COLLECTION_SYMBOL || 'MUSIC';
    const collectionDescription = process.env.COLLECTION_DESCRIPTION ||
      'A collection of unique music tracks as NFTs';

    // Upload collection metadata
    const collectionMetadata = {
      name: collectionName,
      symbol: collectionSymbol,
      description: collectionDescription,
      image: 'https://arweave.net/your-collection-image', // Update with your collection image
      attributes: [],
      properties: {
        files: [
          {
            uri: 'https://arweave.net/your-collection-image',
            type: 'image/png'
          }
        ],
        category: 'image',
        creators: [
          {
            address: wallet.publicKey.toString(),
            share: 100
          }
        ]
      }
    };

    const { uri: collectionUri } = await metaplex.nfts().uploadMetadata(collectionMetadata);
    console.log(`✅ Collection metadata uploaded: ${collectionUri}\n`);

    const collectionNft = await createCollection(metaplex, {
      name: collectionName,
      symbol: collectionSymbol,
      uri: collectionUri,
      sellerFeeBasisPoints: parseInt(process.env.SELLER_FEE_BASIS_POINTS || '500'),
      creators: [
        {
          address: wallet.publicKey,
          share: 100
        }
      ]
    });

    console.log(`✅ Collection created: ${collectionNft.address.toString()}\n`);

    // Save collection info to cache
    cache.collection = {
      address: collectionNft.address.toString(),
      uri: collectionUri,
      name: collectionName,
      symbol: collectionSymbol
    };

    // Step 2: Create Candy Machine
    console.log('🍬 Step 2: Creating Candy Machine v3...\n');

    const candyMachine = await metaplex.candyMachines().create({
      itemsAvailable: uploadedTracks,
      sellerFeeBasisPoints: parseInt(process.env.SELLER_FEE_BASIS_POINTS || '500'),
      symbol: collectionSymbol,
      maxEditionSupply: 0,
      isMutable: true,
      creators: [
        {
          address: wallet.publicKey,
          share: 100
        }
      ],
      collection: {
        address: collectionNft.address,
        updateAuthority: wallet
      },
      guards: {
        solPayment: {
          amount: {
            basisPoints: BigInt(parseFloat(process.env.PRICE || '0.5') * 1e9),
            currency: {
              symbol: 'SOL',
              decimals: 9
            }
          },
          destination: wallet.publicKey
        },
        startDate: {
          date: new Date(process.env.GO_LIVE_DATE || '2024-12-01T00:00:00Z')
        }
      }
    });

    console.log(`✅ Candy Machine created: ${candyMachine.address.toString()}\n`);

    // Save to cache
    cache.candyMachine = {
      address: candyMachine.address.toString(),
      itemsAvailable: uploadedTracks,
      itemsRedeemed: 0,
      price: process.env.PRICE || '0.5'
    };

    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));

    console.log('✨ Candy Machine setup complete!\n');
    console.log('📊 Summary:');
    console.log(`   Collection: ${collectionNft.address.toString()}`);
    console.log(`   Candy Machine: ${candyMachine.address.toString()}`);
    console.log(`   Items: ${uploadedTracks}`);
    console.log(`   Price: ${process.env.PRICE || '0.5'} SOL`);
    console.log('\n⚠️  Next step: npm run mint-nfts');

  } catch (error) {
    console.error('❌ Error creating Candy Machine:', error);
    process.exit(1);
  }
}

createCandyMachine();
