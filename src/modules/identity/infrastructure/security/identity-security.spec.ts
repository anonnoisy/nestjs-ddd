import { Argon2PasswordHasher } from './argon2-password-hasher';
import { Sha256TokenHasher } from './sha256-token-hasher';

describe('Identity security adapters', () => {
  it('hashes and verifies passwords', async () => {
    const hasher = new Argon2PasswordHasher();

    const hash = await hasher.hash('secret-password');

    expect(hash).not.toBe('secret-password');
    await expect(hasher.verify('secret-password', hash)).resolves.toBe(true);
    await expect(hasher.verify('wrong-password', hash)).resolves.toBe(false);
  });

  it('hashes tokens deterministically', async () => {
    const hasher = new Sha256TokenHasher();

    const firstHash = await hasher.hash('refresh-token');
    const secondHash = await hasher.hash('refresh-token');

    expect(firstHash).toBe(secondHash);
    await expect(hasher.verify('refresh-token', firstHash)).resolves.toBe(true);
    await expect(hasher.verify('other-token', firstHash)).resolves.toBe(false);
  });
});
