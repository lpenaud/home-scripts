import { Env, isRequired } from "@lib/utils/index.ts";
import { HeadersBuilder, HttpError } from "@lib/http/index.ts";

export interface NtfyClientFactoryOptions {
  rootUrl: string;
  token: string;
  timeout: number;
}

export const enum NtfyPriorityEnum {
  MIN = 1,
  LOW = 2,
  DEFAULT = 3,
  HIGH = 4,
  MAX = 5,
}

export interface NtfyMessageOptions {
  message: string;
  markdown?: boolean;
  title?: string;
  priority?: NtfyPriorityEnum;
  tags?: string[];
}

/**
 * @todo Add actions
 * @see https://docs.ntfy.sh/publish/#publish-as-json
 */
interface NtfyJsonRequestBody {
  topic: string;
  message?: string;
  title?: string;
  tags?: string[];
  priority?: number;
  click?: string;
  attach?: string;
  markdown?: boolean;
  icon?: string;
  filename?: string;
  delay?: string;
  timezone?: string;
  email?: string;
  call?: string;
  sequence_id?: string;
}

export class NtfyClientFactory {
  #rootUrl: URL;

  #headers: Headers;

  #timeout: number;

  static fromEnv(): NtfyClientFactory {
    return new NtfyClientFactory({
      rootUrl: Env.getString("NTFY_URL"),
      token: Env.getString("NTFY_TOKEN"),
      timeout: Env.getFloat("NTFY_TIMEOUT", 10_000),
    });
  }

  constructor({ rootUrl, token, timeout }: NtfyClientFactoryOptions) {
    this.#rootUrl = new URL(rootUrl);
    this.#headers = new HeadersBuilder()
      .bearer(token)
      .json()
      .build();
    this.#timeout = timeout;
  }

  withTopic(topic: string): NtfyClient {
    return new NtfyClient({
      headers: this.#headers,
      rootUrl: this.#rootUrl,
      timeout: this.#timeout,
      topic,
    });
  }

  envTopic(): NtfyClient {
    return this.withTopic(Env.getString("NTFY_TOPIC"));
  }
}

interface NtfyClientOptions {
  rootUrl: URL;
  headers: HeadersInit;
  timeout: number;
  topic: string;
}

export class NtfyClient {
  #rootUrl: URL;

  #headers: Headers;

  #timeout: number;

  #topic: string;

  constructor({ headers, rootUrl, timeout, topic }: NtfyClientOptions) {
    this.#rootUrl = new URL(rootUrl);
    this.#headers = new Headers(headers);
    this.#timeout = isRequired(timeout, "timeout");
    this.#topic = isRequired(topic, "topic");
  }

  async send(
    { message, markdown = false, priority, tags, title }: NtfyMessageOptions,
  ) {
    const body: NtfyJsonRequestBody = {
      topic: this.#topic,
      message,
      markdown,
      priority,
      tags,
      title,
    };
    const req = new Request(this.#rootUrl, {
      method: "PUT",
      headers: this.#headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(this.#timeout),
    });
    const res = await fetch(req);
    if (!res.ok) {
      console.error(await res.text());
      throw new HttpError(req, res);
    }
  }
}
