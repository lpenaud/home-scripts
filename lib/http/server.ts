import { Env, SignalAbortController } from "@lib/utils/index.ts";
import { HttpRoute } from "./route.ts";
import { NOT_FOUND } from "./status.ts";

export function fromEnv(mainRoute: HttpRoute): Deno.HttpServer<Deno.NetAddr> {
  const controller = new SignalAbortController()
    .listenShutdownSignals();
  const server = Deno.serve({
    hostname: Env.getString("SERVER_HOSTNAME", "0.0.0.0"),
    port: Env.getInt("SERVER_PORT", 8000),
    transport: "tcp",
    signal: controller.signal,
    onListen: (addr) => {
      console.log(`Server listening to http://${addr.hostname}:${addr.port}`);
    }
  }, async (req, info) => {
    const result = await mainRoute.handle({
      req,
      remoteAddress: info.remoteAddr.hostname,
      data: null,
    });
    if (result === null || !("res" in result)) {
      return NOT_FOUND.toResponse();
    }
    return result.res;
  });
  return server;
}
