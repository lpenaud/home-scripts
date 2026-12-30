import type { KeysArray } from "@lib/utils/index.ts";
import type {
  TransmissionTorrent,
  TransmissionTorrentIds,
} from "./transmission.ts";

export interface TransmissionRequest<
  K extends keyof TransmissionRequestArgumentsMap,
> {
  method: K;
  arguments: TransmissionRequestArgumentsMap[K];
}

export interface TransmissionRequestArgumentsMap {
  "session-get": SessionGetArguments;
  "torrent-get": TorrentGetArguments;
  "session-stats": undefined;
  "torrent-start-now": TorrentActionArguments;
  "torrent-stop": TorrentActionArguments;
  "session-close": undefined;
  "torrent_set": TorrentSetArguments;
  "torrent_remove": TorrentRemoveArguments;
}

export type TransmissionMethod = keyof TransmissionRequestArgumentsMap;

export interface SessionGetArguments {
  fields: ("version" | "session-id")[];
}

export interface TorrentGetArguments {
  ids?: TransmissionTorrentIds;
  fields: (keyof TransmissionTorrent)[];
  // "objects" not supported
  format: "table";
}

export interface TorrentSetArguments {
  ids?: TransmissionTorrentIds;
  tracker_list?: string;
}

export interface TorrentActionArguments {
  ids: TransmissionTorrentIds;
}

export interface TorrentRemoveArguments {
  ids: TransmissionTorrentIds;
  delete_local_data?: boolean;
}
