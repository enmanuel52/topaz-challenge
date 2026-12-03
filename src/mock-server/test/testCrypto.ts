import { createHash, randomBytes } from 'node:crypto';

import type { CryptoProvider } from '../crypto';

export const testCrypto: CryptoProvider = {
  sha256: async (value) => createHash('sha256').update(value).digest('hex'),
  randomBytes: (length) => new Uint8Array(randomBytes(length)),
};
