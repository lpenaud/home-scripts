export function getInt(name: string, d?: number): number {
  const value = parseInt(Deno.env.get(name) as string);
  if (!isNaN(value)) {
    return value;
  }
  if (d === undefined) {
    throw new Error(`${name} is required`);
  }
  return d;
}

export function getFloat(name: string, d?: number): number {
  const value = parseFloat(Deno.env.get(name) as string);
  if (!isNaN(value)) {
    return value;
  }
  if (d === undefined) {
    throw new Error(`${name} is required`);
  }
  return d;
}

export function getString(name: string, d?: string): string {
  const value = Deno.env.get(name);
  if (value !== undefined) {
    return value;
  }
  if (d === undefined) {
    throw new Error(`${name} is required`);
  }
  return d;
}
