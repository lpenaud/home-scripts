import { isRequired } from "./utils.ts";

export function getInt(name: string, d?: number): number {
  const value = parseInt(Deno.env.get(name) as string);
  if (Number.isSafeInteger(value)) {
    return value;
  }
  return isRequired(d, name);
}

export function getFloat(name: string, d?: number): number {
  const value = parseFloat(Deno.env.get(name) as string);
  if (Number.isFinite(value)) {
    return value;
  }
  return isRequired(d, name);
}

export function getString(name: string, d?: string): string {
  const value = Deno.env.get(name);
  if (value !== undefined) {
    return value;
  }
  return isRequired(d, name);
}
