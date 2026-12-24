import { STATUS_TEXT, StatusCode } from "@std/http";
import { MaybeAsync } from "./utils.ts";

export function statusResponse(code: StatusCode): HttpHandlerFinalResult {
  const text = STATUS_TEXT[code];
  return {
    res: new Response(`${code} ${text}`, {
      status: code,
      statusText: text,
    }),
  };
}

export interface HttpHandlerContext<D> {
  req: Request;
  remoteAddress: string;
  data: D;
}

export interface HttpHandlerFinalResult {
  res: Response;
}

export interface HttpHandlerNextResult<N> {
  next: N;
}

export type HttpHandlerResult<N> =
  | null
  | HttpHandlerNextResult<N>
  | HttpHandlerFinalResult;

export interface HttpRoute<D = unknown, N = unknown> {
  handle(ctx: HttpHandlerContext<D>): MaybeAsync<HttpHandlerResult<N>>;
}

async function handleError<D, N>(
  route: HttpRoute<D, N>,
  options: HttpHandlerContext<D>,
): Promise<HttpHandlerResult<N | never>> {
  try {
    return await route.handle(options);
  } catch (error) {
    console.error(error);
    return statusResponse(500);
  }
}

class HttpRouter implements HttpRoute<unknown, unknown> {
  #routes: HttpRoute[];

  constructor(...handlers: HttpRoute[]) {
    this.#routes = handlers;
  }

  async handle(
    { data, remoteAddress, req }: HttpHandlerContext<unknown>,
  ): Promise<HttpHandlerResult<unknown>> {
    for (const route of this.#routes) {
      const result = await handleError(route, {
        req,
        remoteAddress,
        data,
      });
      if (result === null) {
        continue;
      }
      if ("res" in result) {
        return result;
      }
      data = result.next;
    }
    return null;
  }
}

class NotAllowedMethodRoute<D> implements HttpRoute<D, D> {
  #allowedMethods: Set<string>;

  constructor(allowedMethods: string[]) {
    this.#allowedMethods = new Set(["GET", ...allowedMethods]);
  }

  handle({ req, data }: HttpHandlerContext<D>): HttpHandlerResult<D> {
    return this.#allowedMethods.has(req.method)
      ? { next: data }
      : statusResponse(405);
  }
}

class URLPatternHttpRoute implements HttpRoute<HttpRoute, URLPatternResult> {
  #pattern: URLPattern;

  constructor(pattern: URLPattern) {
    this.#pattern = pattern;
  }

  handle(
    { req }: HttpHandlerContext<unknown>,
  ): HttpHandlerResult<URLPatternResult> {
    const match = this.#pattern.exec(req.url);
    if (match === null) {
      return null;
    }
    return {
      next: match,
    };
  }
}

export class RouterBuilder<D = unknown> {
  #routes: HttpRoute[];

  constructor(...routes: HttpRoute[]) {
    this.#routes = routes;
  }

  allowedMethods(...methods: string[]): RouterBuilder<D> {
    return this.addRoute(new NotAllowedMethodRoute(methods));
  }

  pattern(pattern: URLPattern): RouterBuilder<URLPatternResult> {
    return this.addRoute(new URLPatternHttpRoute(pattern));
  }

  addHandler<N>(handle: HttpRoute<D, N>["handle"]): RouterBuilder<N> {
    return this.addRoute({
      handle,
    });
  }

  addRoute<N>(route: HttpRoute<D, N>): RouterBuilder<N> {
    return new RouterBuilder(...this.#routes, route);
  }

  build(): HttpRoute<unknown, unknown> {
    return new HttpRouter(...this.#routes);
  }
}
