export function isRequired<T>(value: Nullish<T>, name: string): T {
  if (value === undefined || value === null) {
    throw new Error(`${name} is required`);
  }
  return value;
}

export function toBuffer(data: Nullish<string>): Uint8Array<ArrayBuffer> {
  if (data === null || data === undefined || data.length === 0) {
    return new Uint8Array(0);
  }
  const encoder = new TextEncoder();
  return encoder.encode(data);
}

export type MaybeAsync<T> = T | Promise<T>;

export type KeysArray<T> = (keyof T)[];

export type Tuple<
  T,
  KS extends readonly (keyof T)[],
> = {
  [I in keyof KS]: KS[I] extends keyof T ? T[KS[I]] : never;
};

export type PropertyValues<T> = T[keyof T][];

export type Nullish<T> = T | null | undefined;
