import { fromEnv } from "@lib/transmission/index.ts";

async function main(): Promise<number> {
  const tr = await fromEnv();
  const res = await tr.torrentGet(
    [
      "hash_string",
      "name",
      "is_private",
    ] as const,
  );
  const values = res.filter((t) => t.is_private)
    .map((t) => `${t.hash_string}\n${t.name}\n`);
  await ReadableStream.from(values)
    .pipeThrough(new TextEncoderStream())
    .pipeTo(Deno.stdout.writable);
  return 0;
}

if (import.meta.main) {
  Deno.exit(await main());
}
