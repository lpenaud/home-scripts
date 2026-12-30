import type { TransmissionMethod, TransmissionRequest } from "./request.ts";
import type { TransmissionResponse } from "./response.ts";
import type {
  TransmissionTorrent,
  TransmissionTorrentIds,
} from "./transmission.ts";
import { HeadersBuilder, HttpError } from "@lib/http/index.ts";
import { env, Tuple } from "@lib/utils/index.ts";

export interface TransmissionClientOptions {
  url: string;
  username: string;
  password: string;
}

function* torrentGetGenerator<
  const KS extends (keyof TransmissionTorrent)[],
>(
  keys: KS,
  values: Tuple<TransmissionTorrent, KS>[],
): Generator<Pick<TransmissionTorrent, KS[number]>, void, unknown> {
  for (let i = 0; i < values.length; i++) {
    const tuple = values[i];
    const torrent: Pick<TransmissionTorrent, KS[number]> = Object.create(null);
    for (let j = 0; j < keys.length; j++) {
      const key: KS[number] = keys[j];
      torrent[key] = tuple[j] as TransmissionTorrent[typeof key];
    }
    yield torrent;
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
    url: env.getString("TR_URL"),
    username: env.getString("TR_USER"),
    password: env.getString("TR_PASS"),
  });
  await client.init();
  return client;
}

class TransmissionRpcClient implements TransmissionClient {
  #url: URL;

  #headers: Headers;

  constructor({ url, password, username }: TransmissionClientOptions) {
    this.#url = new URL("/transmission/rpc", url);
    this.#headers = new HeadersBuilder()
      .basic(username, password)
      .json()
      .build();
  }

  async init() {
    try {
      await this.#fetch({
        method: "session-get",
        arguments: {
          fields: ["version", "session-id"],
        },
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
    const res = await this.#fetch({
      method: "torrent-get",
      arguments: {
        ids,
        fields,
        format: "table",
      },
    });
    return torrentGetGenerator(
      fields,
      res.arguments.torrents.slice(1) as Tuple<TransmissionTorrent, KS>[],
    );
  }

  async setTrackerList(
    ids: TransmissionTorrentIds,
    trackerList: string[],
  ): Promise<void> {
    const res = await this.#fetch({
      method: "torrent_set",
      arguments: {
        ids,
        tracker_list: trackerList.join("\n\n"),
      },
    });
    console.error(res);
  }

  async torrentRemove(
    ids: TransmissionTorrentIds,
    deleteLocalData = false,
  ): Promise<void> {
    const res = await this.#fetch({
      method: "torrent_remove",
      arguments: {
        ids,
        delete_local_data: deleteLocalData,
      },
    });
    console.error(res);
  }

  async #fetch<K extends TransmissionMethod>(
    body: TransmissionRequest<K>,
  ): Promise<TransmissionResponse<K>> {
    const req = new Request(this.#url, {
      method: "POST",
      body: JSON.stringify(body),
      headers: this.#headers,
    });
    const res = await fetch(req);
    const sessionId = res.headers.get("X-Transmission-Session-Id");
    if (sessionId !== null) {
      this.#headers.set("X-Transmission-Session-Id", sessionId);
    }
    if (res.ok) {
      return res.json();
    }
    throw new HttpError(req, res);
  }
}
