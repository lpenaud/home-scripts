import { MaybeAsync } from "@lib/utils/utils.ts";
import { METHOD_NOT_ALLOWED } from "@lib/http/status.ts";

export interface MiddlewareContext {
  req: Request;
  remoteAddress: string;
}

export interface AfterMiddlewareContext extends MiddlewareContext {
  res: Response | null;
}

export interface HttpHandlerContext<D> extends MiddlewareContext {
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

export type AfterMiddleware = (
  ctx: AfterMiddlewareContext,
) => MaybeAsync<Response | null>;

export class NotAllowedMethodRoute<D> implements HttpRoute<D, D> {
  #allowedMethods: Set<string>;

  constructor(allowedMethods: string[]) {
    this.#allowedMethods = new Set(["GET", ...allowedMethods]);
  }

  handle({ req, data }: HttpHandlerContext<D>): HttpHandlerResult<D> {
    return this.#allowedMethods.has(req.method)
      ? { next: data }
      : METHOD_NOT_ALLOWED.toRouterResponse();
  }
}

export class URLPatternHttpRoute
  implements HttpRoute<HttpRoute, URLPatternResult> {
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
