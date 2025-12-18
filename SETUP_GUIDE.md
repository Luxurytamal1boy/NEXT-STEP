# Quick Setup Guide - 989 Music NFT Collection

## 🎯 Goal
Mint 989 music tracks as NFTs on Solana using Metaplex Candy Machine.

## ⚡ Quick Start (5 Steps)

### Step 1: Install & Configure (5 minutes)

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
nano .env  # Edit with your settings
```

**Minimum .env Configuration:**
```bash
SOLANA_NETWORK=devnet
COLLECTION_NAME=Your Music Collection
COLLECTION_SYMBOL=MUSIC
SELLER_FEE_BASIS_POINTS=500
PRICE=0.5
```

### Step 2: Setup Wallet (2 minutes)

```bash
node scripts/setupWallet.js
```

**Copy the private key to your .env file!**

### Step 3: Prepare Your Data (30 minutes)

#### A. Create Track List

Create `config/trackList.json` with all 989 tracks:

```json
[
  {
    "number": 1,
    "name": "Your Track Name",
    "artist": "Artist Name",
    "album": "Album Name",
    "genre": "Electronic",
    "duration": "3:45",
    "year": "2024",
    "bpm": "128",
    "key": "C Major",
    "description": "Track description"
  },
  // ... 988 more tracks
]
```

**Pro Tip:** You can generate this programmatically if you have a CSV or spreadsheet.

#### B. Organize Files

```bash
# Audio files
assets/music/1.mp3
assets/music/2.mp3
...
assets/music/989.mp3

# Artwork
assets/images/1.png
assets/images/2.png
...
assets/images/989.png
```

**File naming MUST match track numbers!**

### Step 4: Generate & Upload (2-6 hours)

```bash
# Generate metadata (fast)
npm run generate-metadata

# Upload assets (slow - be patient!)
npm run upload-assets
```

**Upload Progress:**
- ~2-5 minutes per track
- 989 tracks = 2-6 hours total
- Progress saved in `cache.json`
- Safe to stop/resume anytime

**During upload, you can:**
- ✅ Stop and resume later (progress is cached)
- ✅ Check progress in `cache.json`
- ❌ Don't delete `cache.json`!

### Step 5: Create Candy Machine & Mint (10 minutes)

```bash
# Create Candy Machine
npm run create-candy-machine

# Mint NFTs
npm run mint-nfts

# Verify everything worked
npm run verify-collection
```

## 📋 Pre-Flight Checklist

Before starting, ensure you have:

- [ ] 989 audio files (MP3, WAV, FLAC, or M4A)
- [ ] 989 artwork images (PNG, 1000x1000px minimum)
- [ ] Track metadata for all 989 tracks
- [ ] File names match: `1.mp3` + `1.png`, `2.mp3` + `2.png`, etc.
- [ ] ~15-25 SOL for mainnet OR free airdrop for devnet

## 🔧 Common Issues & Solutions

### "Insufficient balance"
**Solution:**
- Devnet: Run `node scripts/setupWallet.js` for airdrop
- Mainnet: Add SOL to your wallet

### "Track list not found"
**Solution:**
- Create `config/trackList.json` (not trackList.example.json)
- Check file path and name

### "Image/Audio file not found"
**Solution:**
- Verify files exist in `assets/music/` and `assets/images/`
- Check file numbering matches trackList.json
- File names are case-sensitive

### Upload interrupted
**Solution:**
- Simply run `npm run upload-assets` again
- It will resume from where it stopped

## 💰 Cost Calculator

### Devnet (FREE)
- Perfect for testing
- No real money needed
- Get test SOL via airdrop

### Mainnet
| Item | Cost | Total |
|------|------|-------|
| Collection NFT | 0.01 SOL | 0.01 SOL |
| Candy Machine | 0.015 SOL | 0.015 SOL |
| Upload 989 assets | 0.015 SOL each | ~15 SOL |
| Minting fees | 0.01 SOL each | As needed |
| **Total Setup** | | **~15-25 SOL** |

**Revenue:** You earn from mint price (e.g., 0.5 SOL × 989 = 494.5 SOL)

## ⏱️ Timeline

| Phase | Time | Can Resume? |
|-------|------|-------------|
| Setup & Config | 30 min | N/A |
| Generate Metadata | 2 min | N/A |
| Upload Assets | 2-6 hours | ✅ Yes |
| Create Candy Machine | 5 min | N/A |
| Mint NFTs | Variable | ✅ Yes |

**Total Time:** ~3-7 hours (mostly automated)

## 🎵 File Recommendations

### Audio Files
- **Format:** MP3 (most compatible) or WAV (highest quality)
- **Bitrate:** 320kbps for MP3
- **Sample Rate:** 44.1kHz
- **Max Size:** 50MB per file
- **Naming:** `{number}.mp3` (e.g., `1.mp3`, `2.mp3`)

### Artwork
- **Size:** 1000x1000px (or 2000x2000px for higher quality)
- **Format:** PNG (supports transparency)
- **Max Size:** 5MB per file
- **Naming:** `{number}.png` (e.g., `1.png`, `2.png`)

## 🚀 Optimization Tips

### For Faster Uploads
1. Use premium RPC endpoint (QuickNode, Alchemy, Helius)
2. Optimize file sizes before uploading
3. Run during off-peak hours
4. Use stable internet connection

### For Cost Savings
1. Test with 5-10 tracks on devnet first
2. Optimize image file sizes
3. Consider compressed audio formats
4. Use community RPC endpoints (slower but free)

## 📝 Quick Commands Reference

```bash
# Setup
npm install
node scripts/setupWallet.js

# Prepare
npm run generate-metadata

# Upload (longest step)
npm run upload-assets

# Deploy
npm run create-candy-machine

# Mint
npm run mint-nfts              # Mint 1 NFT
node scripts/mintNFTs.js 10    # Mint 10 NFTs

# Verify
npm run verify-collection
```

## 🎯 Success Criteria

You'll know it worked when:

1. ✅ Wallet has SOL balance
2. ✅ All 989 metadata files generated
3. ✅ Cache shows 989 completed uploads
4. ✅ Candy Machine created with 989 items
5. ✅ NFTs visible on Solscan/Explorer

## 🆘 Need Help?

1. **Check logs:** Scripts show detailed progress
2. **Verify cache:** `cat cache.json | grep completed | wc -l`
3. **Test small batch:** Try with 5 tracks first
4. **Review README:** Full documentation in README.md

## 🎉 After Minting

Your NFTs will be:
- ✅ On Solana blockchain
- ✅ Tradeable on marketplaces
- ✅ Earning you royalties (if configured)
- ✅ Viewable on Solscan, Magic Eden, Tensor, etc.

---

**Ready? Start with Step 1!** 🚀

Need the detailed guide? See `README.md`
