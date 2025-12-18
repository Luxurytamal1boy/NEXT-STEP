import { Metaplex, bundlrStorage, keypairIdentity } from '@metaplex-foundation/js';
import { getConnection } from './solanaConnection.js';

/**
 * Initialize Metaplex instance
 */
export function initMetaplex(wallet) {
  const connection = getConnection();

  const metaplex = Metaplex.make(connection)
    .use(keypairIdentity(wallet))
    .use(bundlrStorage({
      address: process.env.SOLANA_NETWORK === 'devnet'
        ? 'https://devnet.bundlr.network'
        : 'https://node1.bundlr.network',
      providerUrl: process.env.SOLANA_RPC_URL,
      timeout: 60000,
    }));

  return metaplex;
}

/**
 * Upload metadata to storage
 */
export async function uploadMetadata(metaplex, metadata) {
  try {
    console.log('Uploading metadata...');
    const { uri } = await metaplex.nfts().uploadMetadata(metadata);
    console.log('Metadata uploaded:', uri);
    return uri;
  } catch (error) {
    console.error('Failed to upload metadata:', error);
    throw error;
  }
}

/**
 * Upload image to storage
 */
export async function uploadImage(metaplex, imageBuffer, fileName) {
  try {
    console.log(`Uploading image: ${fileName}...`);
    const { uri } = await metaplex.storage().upload(imageBuffer);
    console.log('Image uploaded:', uri);
    return uri;
  } catch (error) {
    console.error('Failed to upload image:', error);
    throw error;
  }
}

/**
 * Create NFT collection
 */
export async function createCollection(metaplex, collectionData) {
  try {
    console.log('Creating NFT collection...');

    const { nft: collectionNft } = await metaplex.nfts().create({
      name: collectionData.name,
      symbol: collectionData.symbol,
      uri: collectionData.uri,
      sellerFeeBasisPoints: collectionData.sellerFeeBasisPoints,
      isCollection: true,
      creators: collectionData.creators,
    });

    console.log('Collection created:', collectionNft.address.toString());
    return collectionNft;
  } catch (error) {
    console.error('Failed to create collection:', error);
    throw error;
  }
}

/**
 * Mint NFT
 */
export async function mintNFT(metaplex, nftData) {
  try {
    console.log(`Minting NFT: ${nftData.name}...`);

    const { nft } = await metaplex.nfts().create({
      name: nftData.name,
      symbol: nftData.symbol,
      uri: nftData.uri,
      sellerFeeBasisPoints: nftData.sellerFeeBasisPoints,
      creators: nftData.creators,
      collection: nftData.collection,
    });

    console.log('NFT minted:', nft.address.toString());
    return nft;
  } catch (error) {
    console.error('Failed to mint NFT:', error);
    throw error;
  }
}

export default {
  initMetaplex,
  uploadMetadata,
  uploadImage,
  createCollection,
  mintNFT
};
