import {
  AfterMiddleware,
  AfterMiddlewareContext,
  HttpHandlerContext,
  HttpHandlerResult,
  HttpRoute,
  NotAllowedMethodRoute,
  URLPatternHttpRoute,
} from "./route.ts";
import { INTERNAL_SERVER_ERROR, NOT_FOUND } from "./status.ts";

async function handleError<D, N>(
  route: HttpRoute<D, N>,
  options: HttpHandlerContext<D>,
): Promise<HttpHandlerResult<N | never>> {
  try {
    return await route.handle(options);
  } catch (error) {
    console.error(error);
    return INTERNAL_SERVER_ERROR.toRouterResponse();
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
      return INTERNAL_SERVER_ERROR.toResponse();
    }
    return ctx.res;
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
      res === null ? NOT_FOUND.toResponse() : res
    );
  }

  build(): HttpRoute<unknown, unknown> {
    return new HttpRouter({
      routes: this.#routes,
      afterMiddlewares: this.#afterMiddlewares,
    });
  }
}
