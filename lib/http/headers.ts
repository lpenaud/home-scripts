import { toBuffer } from "@lib/utils/utils.ts";
import { DB } from "@std/media-types/content-type";

export class HeadersBuilder {
  #entries: Headers;

  constructor() {
    this.#entries = new Headers();
  }

  basic(username: string, password: string): this {
    const auth = toBuffer(`${username}:${password}`);
    return this.authorization(`Basic ${auth.toBase64()}`);
  }

  bearer(token: string): this {
    return this.authorization(`Bearer ${token}`);
  }

  authorization(value: string): this {
    this.#entries.set("Authorization", value);
    return this;
  }

  contentType(value: keyof DB): this {
    this.#entries.append("Content-Type", value);
    return this;
  }

  json(): this {
    return this.contentType("application/json");
  }

  accept(value: keyof DB): this {
    this.#entries.append("Accept", value);
    return this;
  }

  acceptJson(): this {
    return this.accept("application/json");
  }

  build(): Headers {
    return new Headers(this.#entries);
  }
}
