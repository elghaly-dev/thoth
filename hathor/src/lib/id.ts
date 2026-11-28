// Cryptographic [0, 1) for id generation. Callers may pass a fixed rand in tests.
export function cryptoRand(): number {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return bytes[0] / 0x100000000;
}
