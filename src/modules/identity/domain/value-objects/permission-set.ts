export class PermissionSet {
  private constructor(private readonly codes: string[]) {}

  static from(codes: string[]): PermissionSet {
    const uniqueCodes = [...new Set(codes.map((code) => code.trim()))].filter(
      Boolean,
    );

    return new PermissionSet(uniqueCodes);
  }

  toArray(): string[] {
    return [...this.codes];
  }
}
