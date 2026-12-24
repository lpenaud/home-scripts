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

interface MiddlewareContext {
  req: Request;
  remoteAddress: string;
}

export interface HttpHandlerContext<D> extends MiddlewareContext {
  data: D;
}

export interface AfterMiddlewareContext extends MiddlewareContext {
  res: Response | null;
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

export type AfterMiddleware = (
  ctx: AfterMiddlewareContext,
) => MaybeAsync<Response | null>;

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

interface HttpRouterOptions {
  routes: HttpRoute[];
  afterMiddlewares: AfterMiddleware[];
}

class HttpRouter implements HttpRoute {
  #routes: HttpRoute[];

  #afterMiddlewares: AfterMiddleware[];

  constructor({ afterMiddlewares, routes }: HttpRouterOptions) {
    this.#routes = [...routes];
    this.#afterMiddlewares = [...afterMiddlewares];
  }

  async handle(
    ctx: HttpHandlerContext<unknown>,
  ): Promise<HttpHandlerResult<unknown>> {
    let result: HttpHandlerResult<unknown> = null;
    for (const route of this.#routes) {
      result = await handleError(route, ctx);
      if (result === null) {
        continue;
      }
      if ("next" in result) {
        ctx.data = result.next;
      } else if (result.res !== undefined) {
        break;
      }
    }
    if (this.#afterMiddlewares.length === 0) {
      return result;
    }
    const res = await this.#afterAll({
      remoteAddress: ctx.remoteAddress,
      req: ctx.req,
      res: result === null ? null : "res" in result ? result.res : null,
    });
    return res === null ? null : { res };
  }

  async #afterAll(ctx: AfterMiddlewareContext): Promise<Response | null> {
    try {
      for (const middleware of this.#afterMiddlewares) {
        ctx.res = await middleware(ctx);
      }
    } catch (error) {
      console.error(error);
      return statusResponse(500).res;
    }
    return ctx.res;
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

  #afterMiddlewares: AfterMiddleware[];

  constructor() {
    this.#routes = [];
    this.#afterMiddlewares = [];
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
    this.#routes.push(route);
    return this as unknown as RouterBuilder<N>;
  }

  afterAll(middleware: AfterMiddleware): this {
    this.#afterMiddlewares.push(middleware);
    return this;
  }

  logger(): this {
    return this.afterAll(({ req, remoteAddress, res }) => {
      if (res === null) {
        return null;
      }
      console.log(
        Temporal.Now.plainDateTimeISO().toLocaleString(),
        req.method,
        req.url,
        res.status,
        res.statusText,
        remoteAddress,
      );
      return res;
    });
  }

  notFound(): this {
    return this.afterAll(({ res }) =>
      res === null ? statusResponse(404).res : res
    );
  }

  build(): HttpRoute<unknown, unknown> {
    return new HttpRouter({
      routes: this.#routes,
      afterMiddlewares: this.#afterMiddlewares,
    });
  }
}
