export interface TokenHasher {
  hash(token: string): Promise<string>;
  verify(token: string, tokenHash: string): Promise<boolean>;
}
