import { fromEnv } from "@lib/transmission/index.ts";

async function main(): Promise<number> {
  const tr = await fromEnv();
  const res = await tr.torrentGet(
    [
      "hashString",
      "name",
      "isPrivate",
    ] as const,
  );
  const values = res.filter((t) => t.isPrivate)
    .flatMap((t) => [t.hashString, t.name])
    .map((v) => `${v}\n`);
  await ReadableStream.from(values)
    .pipeThrough(new TextEncoderStream())
    .pipeTo(Deno.stdout.writable);
  return 0;
}

if (import.meta.main) {
  Deno.exit(await main());
}
