import { Env, IntlFactory } from "@lib/utils/index.ts";
import { HttpRoute, RouterBuilder, Server } from "@lib/http/index.ts";
import { NtfyClientFactory } from "@lib/ntfy.ts";
import { getWasherRouter } from "./routes/washer.ts";

function getRouter(): HttpRoute {
  const intlFactory = IntlFactory.fromEnv();
  const ntfyFactory = NtfyClientFactory.fromEnv();
  const washer = getWasherRouter({
    durationFormat: intlFactory.durationFormat({
      style: "long",
    }),
    ntfyClient: ntfyFactory.envTopic(),
    period: Env.getInt("WASHER_PERIOD", 2),
    threshold: Env.getInt("WASHER_THRESHOLD", 10),
    timeFormat: intlFactory.timeFormat("short"),
    urlPathname: "/washer",
  });
  return new RouterBuilder()
    .addRoute(washer)
    .logger()
    .build();
}

async function main(): Promise<number> {
  const router = getRouter();
  const server = Server.fromEnv(router);
  await server.finished;
  return 0;
}

if (import.meta.main) {
  Deno.exit(await main());
}
