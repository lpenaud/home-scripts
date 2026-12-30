import type {
  TransmissionTorrent,
  TransmissionTorrentIds,
} from "./transmission.ts";

export interface TransmissionRequest<
  K extends keyof TransmissionRequestParamsMap,
> {
  jsonrpc: "2.0";
  method: K;
  params: TransmissionRequestParamsMap[K];
  id: number;
}

export interface TransmissionRequestParamsMap {
  "session_get": SessionGetParams;
  "torrent_get": TorrentGetParams;
  "session_stats": void;
  "torrent_start_now": TorrentActionParams;
  "torrent_stop": TorrentActionParams;
  "session_close": void;
  "torrent_set": TorrentSetParams;
  "torrent_remove": TorrentRemoveParams;
}

export type TransmissionMethod = keyof TransmissionRequestParamsMap;

export interface SessionGetParams {
  fields: ("version" | "session_id")[];
}

export interface TorrentGetParams {
  ids?: TransmissionTorrentIds;
  fields: (keyof TransmissionTorrent)[];
  // "objects" not supported
  format: "table";
}

export interface TorrentSetParams {
  ids?: TransmissionTorrentIds;
  tracker_list?: string;
}

export interface TorrentActionParams {
  ids: TransmissionTorrentIds;
}

export interface TorrentRemoveParams {
  ids: TransmissionTorrentIds;
  delete_local_data?: boolean;
}
