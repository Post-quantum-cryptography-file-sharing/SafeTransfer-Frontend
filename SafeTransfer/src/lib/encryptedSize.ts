// Mirrors SafeTransfer-API FileHelper.EncryptedSize.
// Every 1024-coefficient Ring-LWE block is stored as 2 polynomials of 16-bit
// coefficients (4096 bytes). Classic packs 1 bit per coefficient (128 bytes of
// plaintext per block), optimized packs 2 bits (256 bytes per block).
const ENCRYPTED_BLOCK_BYTES = 2 * 1024 * 2;
const FILE_HEADER_BYTES = 12;

export function encryptedSize(originalBytes: number, optimized: boolean): number {
    const blockBytes = optimized ? 256 : 128;
    return FILE_HEADER_BYTES + Math.ceil(originalBytes / blockBytes) * ENCRYPTED_BLOCK_BYTES;
}
