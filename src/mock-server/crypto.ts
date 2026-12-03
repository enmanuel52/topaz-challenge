/** Provided by expo-crypto on the device and by node:crypto in tests. */
export type CryptoProvider = {
  /** Hex SHA-256. */
  sha256: (value: string) => Promise<string>;
  randomBytes: (length: number) => Uint8Array;
};

export function randomHex({ randomBytes }: CryptoProvider, length: number): string {
  return Array.from(randomBytes(length), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** A real server would use a slow hash such as Argon2. This one only guards fictional accounts. */
export function hashPassword(
  crypto: CryptoProvider,
  password: string,
  salt: string,
): Promise<string> {
  return crypto.sha256(`${salt}:${password}`);
}
