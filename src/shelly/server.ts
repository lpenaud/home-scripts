import * as env from "@lib/env.ts";
import { IntlFactory } from "@lib/intl.ts";
import { NtfyClientFactory } from "@lib/ntfy.ts";
import { getWasherRouter } from "./routes/washer.ts";
import { HttpRoute, RouterBuilder, statusResponse } from "@lib/http.ts";

function getRouter(): HttpRoute {
  const intlFactory = IntlFactory.fromEnv();
  const ntfyFactory = NtfyClientFactory.fromEnv();
  const washer = getWasherRouter({
    durationFormat: intlFactory.durationFormat({
      style: "long",
    }),
    ntfyClient: ntfyFactory.envTopic(),
    period: env.getInt("WASHER_PERIOD", 2),
    threshold: env.getInt("WASHER_THRESHOLD", 10),
    timeFormat: intlFactory.timeFormat("short"),
    urlPathname: "/washer",
  });
  return new RouterBuilder()
    .addRoute(washer)
    .build();
}

async function main(): Promise<number> {
  const router = getRouter();
  const server = Deno.serve({
    hostname: env.getString("SERVER_HOSTNAME", "0.0.0.0"),
    port: env.getInt("SERVER_PORT", 8000),
    transport: "tcp",
    onListen: (addr) => {
      console.log(`Server listening to http://${addr.hostname}:${addr.port}`);
    },
  }, async (req, info) => {
    const result = await router.handle({
      req,
      remoteAddress: info.remoteAddr.hostname,
      data: null,
    });
    if (result === null || !("res" in result)) {
      return statusResponse(404).res;
    }
    const { res } = result;
    console.log(
      Temporal.Now.plainDateTimeISO().toLocaleString(),
      "GET",
      req.url,
      res.status,
      res.statusText,
      info.remoteAddr.hostname,
    );
    return res;
  });
  await server.finished;
  return 0;
}

if (import.meta.main) {
  Deno.exit(await main());
}
