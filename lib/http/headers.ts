import { toBuffer } from "@lib/utils/utils.ts";
import { DB } from "@std/media-types/content-type";

export class HeadersBuilder {
  #entries: Headers;

  constructor() {
    this.#entries = new Headers();
  }

  basic(username: string, password: string): this {
    const auth = toBuffer(`${username}:${password}`);
    this.#entries.set("Authorization", `Basic ${auth.toBase64()}`);
    return this;
  }

  mediaType(value: keyof DB): this {
    this.#entries.append("Content-Type", value);
    return this;
  }

  json(): this {
    return this.mediaType("application/json");
  }

  build(): Headers {
    return new Headers(this.#entries);
  }
}
