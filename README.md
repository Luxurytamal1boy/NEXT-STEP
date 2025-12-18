# Solana Music NFT Minting System

A complete NFT minting system for 989 music tracks using Solana blockchain and Metaplex Candy Machine v3.

## Features

- Mint 989 unique music NFTs on Solana
- Metaplex Candy Machine v3 integration
- Automatic metadata generation for music tracks
- Decentralized storage (Arweave/IPFS)
- Batch asset upload with caching
- Collection verification tools
- Support for various audio formats (MP3, WAV, FLAC, M4A)
- Configurable royalties and pricing

## Prerequisites

- Node.js v18+ and npm
- Solana CLI (optional but recommended)
- SOL tokens for:
  - Devnet: Free via airdrop
  - Mainnet: Purchase from exchanges

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd NEXT-STEP

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration
```

## Configuration

### 1. Environment Setup

Edit `.env` file:

```bash
# Network Configuration
SOLANA_NETWORK=devnet
SOLANA_RPC_URL=https://api.devnet.solana.com

# Wallet (will be auto-generated if not provided)
WALLET_PRIVATE_KEY=your_base58_private_key

# Collection Details
COLLECTION_NAME=Music NFT Collection
COLLECTION_SYMBOL=MUSIC
COLLECTION_DESCRIPTION=A collection of 989 unique music tracks
SELLER_FEE_BASIS_POINTS=500

# Candy Machine Settings
PRICE=0.5
GO_LIVE_DATE=2024-12-01T00:00:00Z
```

### 2. Prepare Your Assets

#### Track List

Create `config/trackList.json` with your 989 tracks:

```json
[
  {
    "number": 1,
    "name": "Track Name",
    "artist": "Artist Name",
    "album": "Album Name",
    "genre": "Genre",
    "duration": "3:45",
    "year": "2024",
    "bpm": "128",
    "key": "C Major",
    "description": "Track description",
    "audioFile": "track001.mp3",
    "imageFile": "artwork001.png"
  }
]
```

See `config/trackList.example.json` for format.

#### Assets Structure

```
assets/
├── music/          # Place your audio files here
│   ├── 1.mp3
│   ├── 2.mp3
│   └── ...
├── images/         # Place your artwork here
│   ├── 1.png
│   ├── 2.png
│   └── ...
└── metadata/       # Generated automatically
```

**Naming Convention:**
- Audio files: `{number}.{ext}` (e.g., `1.mp3`, `2.wav`)
- Images: `{number}.png` (e.g., `1.png`, `2.png`)
- Numbers should match the track numbers in trackList.json

**Supported Audio Formats:**
- MP3 (.mp3)
- WAV (.wav)
- FLAC (.flac)
- M4A (.m4a)

## Usage

### Step 1: Setup Wallet

```bash
node scripts/setupWallet.js
```

This will:
- Create a new wallet or load existing one
- Display your public key
- Request airdrop (devnet only)
- Export your private key for backup

**IMPORTANT:** Save your private key securely!

### Step 2: Generate Metadata

```bash
npm run generate-metadata
```

This creates metadata JSON files for all 989 tracks in `assets/metadata/`.

### Step 3: Upload Assets

```bash
npm run upload-assets
```

This uploads all music files, artwork, and metadata to Arweave. Progress is cached in `cache.json`.

**Cost Estimate:**
- Devnet: Free with test SOL
- Mainnet: ~0.01-0.02 SOL per track (depends on file size)

**Time:** ~2-5 minutes per track, so plan for several hours for 989 tracks.

### Step 4: Create Candy Machine

```bash
npm run create-candy-machine
```

This creates:
- Collection NFT
- Candy Machine v3 with your configuration
- Links all uploaded metadata

### Step 5: Mint NFTs

```bash
# Mint single NFT
npm run mint-nfts

# Mint multiple NFTs (e.g., 10)
node scripts/mintNFTs.js 10
```

### Step 6: Verify Collection

```bash
npm run verify-collection
```

Displays:
- Collection status
- Candy Machine statistics
- Upload progress
- Minted NFTs

## Project Structure

```
NEXT-STEP/
├── config/
│   ├── candyMachineConfig.json    # Candy Machine settings
│   ├── nftMetadataTemplate.json   # NFT metadata template
│   ├── trackList.json             # Your 989 tracks (you create this)
│   └── trackList.example.json     # Example format
├── scripts/
│   ├── setupWallet.js             # Wallet setup
│   ├── generateMetadata.js        # Generate metadata files
│   ├── uploadAssets.js            # Upload to storage
│   ├── createCandyMachine.js      # Create Candy Machine
│   ├── mintNFTs.js                # Mint NFTs
│   └── verifyCollection.js        # Verify collection
├── utils/
│   ├── solanaConnection.js        # Solana connection helpers
│   └── metaplexHelpers.js         # Metaplex utilities
├── assets/
│   ├── music/                     # Your audio files
│   ├── images/                    # Your artwork
│   └── metadata/                  # Generated metadata
├── .env                           # Your configuration
├── .env.example                   # Example configuration
├── package.json
└── README.md
```

## Workflow Diagram

```
1. Setup Wallet
   ↓
2. Create trackList.json with 989 tracks
   ↓
3. Add audio files to assets/music/
   ↓
4. Add artwork to assets/images/
   ↓
5. Generate Metadata (npm run generate-metadata)
   ↓
6. Upload Assets (npm run upload-assets)
   ↓
7. Create Candy Machine (npm run create-candy-machine)
   ↓
8. Mint NFTs (npm run mint-nfts)
   ↓
9. Verify Collection (npm run verify-collection)
```

## NFT Metadata Standard

Each music NFT includes:

**Properties:**
- Name
- Symbol
- Description
- Image (album artwork)
- Animation URL (audio file)

**Attributes:**
- Artist
- Album
- Genre
- Duration
- Release Year
- Track Number
- BPM
- Key

**Royalties:**
- Configurable (default: 5%)
- Paid to creator wallet

## Cost Breakdown

### Devnet (Testing - FREE)
- Wallet creation: Free
- Airdrop: 2 SOL (test tokens)
- All operations: Free

### Mainnet
- Collection creation: ~0.01 SOL
- Candy Machine creation: ~0.015 SOL
- Asset uploads: ~0.01-0.02 SOL per track
  - 989 tracks: ~10-20 SOL
- Per NFT mint: ~0.01 SOL + your mint price

**Total Estimated Cost: ~15-25 SOL** (excluding mint price revenue)

## Tips & Best Practices

### For Large Collections (989 tracks)

1. **Test First:** Run complete workflow with 5-10 tracks on devnet
2. **Batch Uploads:** Upload in batches (100-200 tracks) to monitor progress
3. **Use Premium RPC:** Consider QuickNode, Alchemy, or Helius for reliability
4. **Cache Management:** `cache.json` tracks progress - don't delete it!
5. **Resume Support:** Scripts auto-resume from cache if interrupted
6. **Backup:** Keep backups of your wallet and cache.json

### File Preparation

1. **Audio Quality:**
   - Use consistent bitrate (320kbps for MP3)
   - Normalize volume across tracks
   - File size: Keep under 50MB per track

2. **Artwork:**
   - Size: 1000x1000px minimum
   - Format: PNG (transparency supported)
   - File size: Under 5MB

3. **Metadata:**
   - Verify all 989 entries in trackList.json
   - Check for typos in artist names, genres, etc.
   - Consistent formatting

### Troubleshooting

**Upload fails:**
- Check SOL balance
- Verify RPC endpoint is working
- Try reducing batch size
- Switch to premium RPC

**Metadata errors:**
- Validate trackList.json format
- Ensure all required fields are present
- Check file name matches (case-sensitive)

**Mint fails:**
- Verify Candy Machine is created
- Check go-live date hasn't passed
- Ensure sufficient SOL balance

## Security

- Never commit `.env` file
- Never share your private key
- Use environment variables for sensitive data
- Keep `wallet.json` secure and backed up
- Consider using hardware wallet for mainnet

## Viewing Your NFTs

### Devnet
- Solscan: `https://solscan.io/token/{address}?cluster=devnet`
- Solana Explorer: `https://explorer.solana.com/address/{address}?cluster=devnet`

### Mainnet
- Solscan: `https://solscan.io/token/{address}`
- Magic Eden: `https://magiceden.io/item-details/{address}`
- Tensor: `https://tensor.trade/item/{address}`

## Advanced Features

### Custom Guards

Edit `scripts/createCandyMachine.js` to add:
- Whitelist
- Token gating
- Time windows
- Mint limits

### Batch Minting

```javascript
// Mint 100 NFTs
node scripts/mintNFTs.js 100
```

### Update Metadata

After minting, you can update mutable fields if `isMutable: true`.

## Resources

- [Solana Documentation](https://docs.solana.com)
- [Metaplex Documentation](https://docs.metaplex.com)
- [Candy Machine Guide](https://docs.metaplex.com/programs/candy-machine)
- [Solana Cookbook](https://solanacookbook.com)

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review Metaplex docs
3. Join Solana Discord

## License

MIT License - See LICENSE file for details

---

**Ready to mint your 989 music NFTs? Start with Step 1!** 🎵🚀
