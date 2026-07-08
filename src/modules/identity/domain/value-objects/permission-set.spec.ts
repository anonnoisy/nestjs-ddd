import { PermissionSet } from './permission-set';

describe('PermissionSet', () => {
  it('keeps unique non-empty permission codes in input order', () => {
    expect(
      PermissionSet.from([
        'identity.users.read',
        ' identity.users.read ',
        '',
        'identity.users.write',
      ]).toArray(),
    ).toEqual(['identity.users.read', 'identity.users.write']);
  });
});
