import crypto from 'crypto';

/**
 * Computes an exact SHA-256 hash for an uploaded image buffer.
 * NOTE: SHA-256 catches exact duplicate uploads.
 * Planned future enhancements: pHash (perceptual hashing) and CLIP embeddings
 * to detect cropped, resized, rotated, or edited near-duplicates.
 */
export function computeBufferSha256(buffer: Buffer): string {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

export function computeStringSha256(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}
