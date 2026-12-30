import { STATUS_TEXT, StatusCode } from "@std/http";
import { HttpHandlerFinalResult } from "./route.ts";

export interface HttpStatusOptions<C extends number, T extends string> {
  code: C;
  text: T;
}

export interface HttpStatus<C extends number, T extends string> {
  readonly code: C;
  readonly text: T;
  toResponse(): Response;
  toRouterResponse(): HttpHandlerFinalResult;
}

class GenericHttpStatus<C extends number, T extends string>
  implements HttpStatus<C, T> {
  #code: C;

  get code(): C {
    return this.#code;
  }

  #text: T;

  get text(): T {
    return this.#text;
  }

  constructor({ code, text }: HttpStatusOptions<C, T>) {
    this.#code = code;
    this.#text = text;
  }

  toResponse(): Response {
    return new Response(`${this.#code} ${this.#text}`, {
      status: this.#code,
      statusText: this.#text,
    });
  }

  toRouterResponse(): HttpHandlerFinalResult {
    return {
      res: this.toResponse(),
    };
  }
}

export function fromStatusCode<C extends StatusCode>(
  code: C,
): HttpStatus<C, typeof STATUS_TEXT[C]> {
  return new GenericHttpStatus({
    code,
    text: STATUS_TEXT[code],
  });
}

// Successful responses (200-299)
export const OK = fromStatusCode(200);

// Client error responses (400-499)
export const BAD_REQUEST = fromStatusCode(400);
export const NOT_FOUND = fromStatusCode(404);
export const METHOD_NOT_ALLOWED = fromStatusCode(405);

// Server error responses (500-599)
export const INTERNAL_SERVER_ERROR = fromStatusCode(500);
