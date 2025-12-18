import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Generate metadata JSON files for all 989 tracks
 * This script reads your track list and generates standard Metaplex metadata
 */

const TRACKS_FILE = './config/trackList.json';
const TEMPLATE_FILE = './config/nftMetadataTemplate.json';
const OUTPUT_DIR = './assets/metadata';

async function generateMetadata() {
  try {
    // Check if track list exists
    if (!fs.existsSync(TRACKS_FILE)) {
      console.error(`❌ Track list not found at ${TRACKS_FILE}`);
      console.log('Please create trackList.json with your 989 tracks.');
      console.log('See config/trackList.example.json for format.');
      return;
    }

    // Load tracks and template
    const tracks = JSON.parse(fs.readFileSync(TRACKS_FILE, 'utf-8'));
    const template = JSON.parse(fs.readFileSync(TEMPLATE_FILE, 'utf-8'));

    console.log(`📋 Found ${tracks.length} tracks`);

    if (tracks.length !== 989) {
      console.warn(`⚠️  Warning: Expected 989 tracks, found ${tracks.length}`);
    }

    // Ensure output directory exists
    if (!fs.existsSync(OUTPUT_DIR)) {
      fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }

    const creatorAddress = process.env.CREATOR_WALLET_ADDRESS || 'YOUR_WALLET_ADDRESS';

    // Generate metadata for each track
    for (let i = 0; i < tracks.length; i++) {
      const track = tracks[i];
      const metadata = JSON.parse(JSON.stringify(template)); // Deep copy

      // Replace placeholders
      metadata.name = track.name || `Track #${track.number}`;
      metadata.description = track.description || `Music NFT - ${metadata.name}`;

      // These will be filled after uploading assets
      metadata.image = `{{imageUrl_${track.number}}}`;
      metadata.animation_url = `{{audioUrl_${track.number}}}`;
      metadata.external_url = track.externalUrl || `https://yourwebsite.com/track/${track.number}`;

      // Update attributes
      metadata.attributes = [
        { trait_type: "Artist", value: track.artist || "Unknown Artist" },
        { trait_type: "Album", value: track.album || "Music Collection" },
        { trait_type: "Genre", value: track.genre || "Music" },
        { trait_type: "Duration", value: track.duration || "Unknown" },
        { trait_type: "Release Year", value: track.year || "2024" },
        { trait_type: "Track Number", value: track.number.toString() },
        { trait_type: "BPM", value: track.bpm || "Unknown" },
        { trait_type: "Key", value: track.key || "Unknown" }
      ];

      // Update properties
      metadata.properties.files = [
        {
          uri: `{{audioUrl_${track.number}}}`,
          type: track.audioType || "audio/mpeg"
        },
        {
          uri: `{{imageUrl_${track.number}}}`,
          type: "image/png"
        }
      ];

      metadata.properties.creators = [
        {
          address: creatorAddress,
          share: 100
        }
      ];

      // Save metadata file
      const filename = `${track.number}.json`;
      const filepath = path.join(OUTPUT_DIR, filename);
      fs.writeFileSync(filepath, JSON.stringify(metadata, null, 2));

      if ((i + 1) % 100 === 0) {
        console.log(`✅ Generated ${i + 1}/${tracks.length} metadata files`);
      }
    }

    console.log(`\n✨ Successfully generated ${tracks.length} metadata files!`);
    console.log(`📁 Metadata saved to: ${OUTPUT_DIR}`);
    console.log('\n⚠️  Next steps:');
    console.log('1. Add your music files to assets/music/');
    console.log('2. Add your artwork to assets/images/');
    console.log('3. Run: npm run upload-assets');

  } catch (error) {
    console.error('❌ Error generating metadata:', error);
    process.exit(1);
  }
}

generateMetadata();
