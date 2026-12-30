import type {
  TransmissionMethod,
  TransmissionRequest,
  TransmissionRequestParamsMap,
} from "./request.ts";
import type {
  TransmissionErrorResponse,
  TransmissionResponse,
} from "./response.ts";
import type {
  TransmissionTorrent,
  TransmissionTorrentIds,
} from "./transmission.ts";
import { HeadersBuilder, HttpError } from "@lib/http/index.ts";
import { Env, infinityRange, Tuple } from "@lib/utils/index.ts";

export interface TransmissionClientOptions {
  url: string;
  username: string;
  password: string;
}

function* torrentGetGenerator<
  const KS extends (keyof TransmissionTorrent)[],
>(
  keys: KS,
  values: [string[], ...Tuple<TransmissionTorrent, KS>[]],
): Generator<Pick<TransmissionTorrent, KS[number]>, void, unknown> {
  for (let i = 1; i < values.length; i++) {
    const tuple = values[i];
    const torrent: Pick<TransmissionTorrent, KS[number]> = Object.create(null);
    for (let j = 0; j < keys.length; j++) {
      const key: KS[number] = keys[j];
      torrent[key] = tuple[j] as TransmissionTorrent[typeof key];
    }
    yield torrent;
  }
}

export class TransmissionRpcError extends Error {
  error: TransmissionErrorResponse["error"];

  constructor(error: TransmissionErrorResponse["error"]) {
    super(error.message);
    this.error = error;
  }
}

export interface TransmissionClient {
  /**
   * Get torrents
   * @param fields Fields to get
   * @param ids Torrent list by default all.
   */
  torrentGet<const KS extends (keyof TransmissionTorrent)[]>(
    fields: KS,
    ids?: TransmissionTorrentIds,
  ): Promise<IteratorObject<Pick<TransmissionTorrent, KS[number]>>>;

  /**
   * Set the trackers list
   * @param ids Torrent list.
   * @param trackers Tracker URL list
   */
  setTrackerList(
    ids: TransmissionTorrentIds,
    trackers: string[],
  ): Promise<void>;

  /**
   * Remove torrents
   * @param ids Torrent list
   * @param deleteLocalData Delete local data
   */
  torrentRemove(
    ids: TransmissionTorrentIds,
    deleteLocalData: boolean,
  ): Promise<void>;
}

export async function fromEnv(): Promise<TransmissionClient> {
  const client = new TransmissionRpcClient({
    url: Env.getString("TR_URL"),
    username: Env.getString("TR_USER"),
    password: Env.getString("TR_PASS"),
  });
  await client.init();
  return client;
}

class TransmissionRpcClient implements TransmissionClient {
  #url: URL;

  #headers: Headers;

  #ids: Iterator<number, never, unknown>;

  constructor({ url, password, username }: TransmissionClientOptions) {
    this.#url = new URL("/transmission/rpc", url);
    this.#headers = new HeadersBuilder()
      .basic(username, password)
      .json()
      .acceptJson()
      .build();
    this.#ids = infinityRange();
  }

  async init() {
    try {
      await this.#fetch("session_get", {
        fields: ["version", "session_id"],
      });
    } catch (error) {
      if (error instanceof HttpError) {
        // Expected 409
        if (error.response.status === 409) {
          return;
        }
      }
      throw error;
    }
  }

  async torrentGet<const KS extends (keyof TransmissionTorrent)[]>(
    fields: KS,
    ids?: TransmissionTorrentIds,
  ): Promise<IteratorObject<Pick<TransmissionTorrent, KS[number]>>> {
    const res = await this.#fetch("torrent_get", {
      ids,
      fields,
      format: "table",
    });
    return torrentGetGenerator(
      fields,
      res.result.torrents as [string[], ...Tuple<TransmissionTorrent, KS>[]],
    );
  }

  async setTrackerList(
    ids: TransmissionTorrentIds,
    trackerList: string[],
  ): Promise<void> {
    const res = await this.#fetch("torrent_set", {
      ids,
      tracker_list: trackerList.join("\n\n"),
    });
    console.error(res);
  }

  async torrentRemove(
    ids: TransmissionTorrentIds,
    deleteLocalData = false,
  ): Promise<void> {
    const res = await this.#fetch("torrent_remove", {
      ids,
      delete_local_data: deleteLocalData,
    });
    console.error(res);
  }

  async #fetch<K extends TransmissionMethod>(
    method: K,
    params: TransmissionRequestParamsMap[K],
  ): Promise<TransmissionResponse<K>> {
    const req = new Request(this.#url, {
      method: "POST",
      body: JSON.stringify(
        {
          method,
          params,
          id: this.#ids.next().value,
          jsonrpc: "2.0",
        } satisfies TransmissionRequest<K>,
      ),
      headers: this.#headers,
    });
    const res = await fetch(req);
    const sessionId = res.headers.get("X-Transmission-Session-Id");
    if (sessionId !== null) {
      this.#headers.set("X-Transmission-Session-Id", sessionId);
    }
    if (!res.ok) {
      throw new HttpError(req, res);
    }
    const json = await res.json();
    if ((json as TransmissionErrorResponse).error !== undefined) {
      throw new TransmissionRpcError((json as TransmissionErrorResponse).error);
    }
    return json;
  }
}
