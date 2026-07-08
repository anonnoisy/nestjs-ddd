import { createHash, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { TokenHasher } from '../../application/ports/token-hasher';

@Injectable()
export class Sha256TokenHasher implements TokenHasher {
  hash(token: string): Promise<string> {
    return Promise.resolve(this.digest(token));
  }

  verify(token: string, tokenHash: string): Promise<boolean> {
    const actual = Buffer.from(this.digest(token));
    const expected = Buffer.from(tokenHash);

    return Promise.resolve(
      actual.length === expected.length && timingSafeEqual(actual, expected),
    );
  }

  private digest(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
