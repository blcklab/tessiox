export class ElementGridError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = 'ElementGridError';
    this.code = code;
  }
}

export function invariant(condition: unknown, code: string, message: string): asserts condition {
  if (!condition) throw new ElementGridError(code, message);
}

export function positiveInt(value: number, label: string): void {
  invariant(Number.isSafeInteger(value) && value > 0, 'INVALID_COUNT', `${label} must be a positive safe integer`);
}
export function finiteNonnegative(value: number, label: string): void {
  invariant(Number.isFinite(value) && value >= 0, 'INVALID_NUMBER', `${label} must be nonnegative and finite`);
}
