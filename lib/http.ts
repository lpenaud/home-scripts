import { STATUS_TEXT, StatusCode } from "@std/http";
import { MaybeAsync } from "./utils.ts";

export function statusResponse(code: StatusCode): Response {
  const text = STATUS_TEXT[code];
  return new Response(`${code} ${text}`, {
    status: code,
    statusText: text,
  });
}

export interface HttpHandlerOptions {
  req: Request;
  remoteAddress: string;
}

export interface HttpRoute {
  handle(options: HttpHandlerOptions): MaybeAsync<Response | null>;
}

async function handleError(route: HttpRoute, options: HttpHandlerOptions): Promise<Response | null> {
  try {
    return await route.handle(options);
  } catch (error) {
    console.error(error);
    return statusResponse(500);
  }
}

class HttpRouter implements HttpRoute {

  #routes: HttpRoute[];

  constructor(handlers: HttpRoute[]) {
    this.#routes = [...handlers];
  }

  async handle(options: HttpHandlerOptions): Promise<Response | null> {
    const { req, remoteAddress } = options;
    for (const route of this.#routes) {
      const res = await handleError(route, {
        req,
        remoteAddress,
      });
      if (res !== null) {
        return res;
      }
    }
    return null;
  }
  
}

class NotAllowedMethodRoute implements HttpRoute {

  #allowedMethods: Set<string>;

  constructor(allowedMethods: string[]) {
    this.#allowedMethods = new Set(["GET", ...allowedMethods]);
  }

  handle({ req }: HttpHandlerOptions): Response | null {
    return this.#allowedMethods.has(req.method) ? null : statusResponse(405);
  } 
}


export class RouterBuilder {

  #routes: HttpRoute[];

  constructor() {
    this.#routes = [];
  }

  allowedMethods(...methods: string[]): this {
    return this.add(new NotAllowedMethodRoute(methods));
  }

  add(handler: HttpRoute): this {
    this.#routes.push(handler);
    return this;
  }

  build(): HttpRoute {
    return new HttpRouter(this.#routes);
  }
}
