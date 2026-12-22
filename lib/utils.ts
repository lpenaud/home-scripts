export function isRequired<T>(value: T | undefined | null, name: string): T {
  if (value === undefined || value === null) {
    throw new Error(`${name} is required`);
  }
  return value;
}

export type MaybeAsync<T> = T | Promise<T>;
