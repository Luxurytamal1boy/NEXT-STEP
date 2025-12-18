import fs from 'fs';
import path from 'path';
import { initMetaplex, uploadImage } from '../utils/metaplexHelpers.js';
import { loadWallet, getConnection, getWalletBalance } from '../utils/solanaConnection.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Upload all assets (images and audio) to decentralized storage
 * Updates metadata files with actual URIs
 */

const MUSIC_DIR = './assets/music';
const IMAGES_DIR = './assets/images';
const METADATA_DIR = './assets/metadata';
const CACHE_FILE = './cache.json';

async function uploadAssets() {
  try {
    console.log('🚀 Starting asset upload process...\n');

    // Initialize wallet and connection
    const wallet = loadWallet();
    const connection = getConnection();
    const metaplex = initMetaplex(wallet);

    console.log(`💰 Wallet: ${wallet.publicKey.toString()}`);
    const balance = await getWalletBalance(connection, wallet);
    console.log(`💵 Balance: ${balance.toFixed(4)} SOL\n`);

    if (balance < 0.1) {
      console.error('❌ Insufficient balance for uploads');
      console.log('You need SOL to pay for storage fees.');
      process.exit(1);
    }

    // Load or create cache
    let cache = {};
    if (fs.existsSync(CACHE_FILE)) {
      cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));
      console.log(`📦 Loaded cache with ${Object.keys(cache).length} entries\n`);
    }

    // Get list of metadata files
    const metadataFiles = fs.readdirSync(METADATA_DIR)
      .filter(f => f.endsWith('.json'))
      .sort((a, b) => parseInt(a) - parseInt(b));

    console.log(`📋 Found ${metadataFiles.length} tracks to process\n`);

    let uploaded = 0;
    let skipped = 0;

    for (const metadataFile of metadataFiles) {
      const trackNumber = parseInt(metadataFile.replace('.json', ''));
      const cacheKey = `track_${trackNumber}`;

      // Skip if already uploaded
      if (cache[cacheKey]?.completed) {
        skipped++;
        continue;
      }

      console.log(`\n📀 Processing Track #${trackNumber}...`);

      try {
        // Read metadata
        const metadataPath = path.join(METADATA_DIR, metadataFile);
        const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'));

        // Upload image
        let imageUri = cache[cacheKey]?.imageUri;
        if (!imageUri) {
          const imagePath = path.join(IMAGES_DIR, `${trackNumber}.png`);
          if (!fs.existsSync(imagePath)) {
            console.warn(`⚠️  Image not found: ${imagePath}, skipping...`);
            continue;
          }

          const imageBuffer = fs.readFileSync(imagePath);
          imageUri = await uploadImage(metaplex, imageBuffer, `${trackNumber}.png`);
          console.log(`✅ Image uploaded: ${imageUri}`);

          cache[cacheKey] = { ...cache[cacheKey], imageUri };
          fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
        } else {
          console.log(`✓ Using cached image URI`);
        }

        // Upload audio
        let audioUri = cache[cacheKey]?.audioUri;
        if (!audioUri) {
          // Try different audio formats
          let audioPath = null;
          for (const ext of ['.mp3', '.wav', '.flac', '.m4a']) {
            const testPath = path.join(MUSIC_DIR, `${trackNumber}${ext}`);
            if (fs.existsSync(testPath)) {
              audioPath = testPath;
              break;
            }
          }

          if (!audioPath) {
            console.warn(`⚠️  Audio file not found for track ${trackNumber}, skipping...`);
            continue;
          }

          const audioBuffer = fs.readFileSync(audioPath);
          const audioFileName = path.basename(audioPath);
          audioUri = await uploadImage(metaplex, audioBuffer, audioFileName);
          console.log(`✅ Audio uploaded: ${audioUri}`);

          cache[cacheKey] = { ...cache[cacheKey], audioUri };
          fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
        } else {
          console.log(`✓ Using cached audio URI`);
        }

        // Update metadata with URIs
        metadata.image = imageUri;
        metadata.animation_url = audioUri;
        metadata.properties.files = [
          {
            uri: audioUri,
            type: metadata.properties.files[0].type
          },
          {
            uri: imageUri,
            type: "image/png"
          }
        ];

        // Upload final metadata
        let metadataUri = cache[cacheKey]?.metadataUri;
        if (!metadataUri) {
          const { uri } = await metaplex.nfts().uploadMetadata(metadata);
          metadataUri = uri;
          console.log(`✅ Metadata uploaded: ${metadataUri}`);

          cache[cacheKey] = { ...cache[cacheKey], metadataUri, completed: true };
          fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
        }

        uploaded++;
        console.log(`✨ Track #${trackNumber} complete (${uploaded}/${metadataFiles.length})`);

      } catch (error) {
        console.error(`❌ Error uploading track ${trackNumber}:`, error.message);
        // Continue with next track
      }
    }

    console.log(`\n\n🎉 Upload complete!`);
    console.log(`✅ Uploaded: ${uploaded}`);
    console.log(`⏭️  Skipped: ${skipped}`);
    console.log(`\n📝 Cache saved to: ${CACHE_FILE}`);
    console.log('\n⚠️  Next step: npm run create-candy-machine');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

uploadAssets();
