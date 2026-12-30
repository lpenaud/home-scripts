import { assertSafeInteger } from "./assert.ts";

export interface RangeOptions {
  start: number;
  end: number;
  step: number;
}

function getSafeOptions(options?: Partial<RangeOptions>): RangeOptions {
  const { start, end, step }: RangeOptions = {
    start: 0,
    end: Number.MAX_SAFE_INTEGER,
    step: 1,
    ...options,
  };
  assertSafeInteger(start, "start");
  assertSafeInteger(end, "end");
  assertSafeInteger(step, "step");
  if (start >= end) {
    throw new Error("Start must be lower than end");
  }
  if (step <= 0) {
    throw new Error("Step must be a positive number");
  }
  return {
    start,
    end,
    step,
  };
}

function* genRange(
  { start, end, step }: RangeOptions,
): Generator<number, void, unknown> {
  for (let i = start; i < end; i += step) {
    yield i;
  }
}

function* genInfinityRange(
  options: RangeOptions,
): Generator<number, never, unknown> {
  for (;;) {
    yield* genRange(options);
  }
}

export function range(
  options?: Partial<RangeOptions>,
): Generator<number, void, unknown> {
  return genRange(getSafeOptions(options));
}

export function infinityRange(
  options?: Partial<RangeOptions>,
): Generator<number, never, unknown> {
  return genInfinityRange(getSafeOptions(options));
}
