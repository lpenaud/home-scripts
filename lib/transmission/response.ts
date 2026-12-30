import { PropertyValues } from "@lib/utils/index.ts";
import type {
  TransmissionSessionStats,
  TransmissionTorrent,
} from "./transmission.ts";

export interface TransmissionResponse<
  K extends keyof TransmissionResponseArgumentsMap,
> {
  arguments: TransmissionResponseArgumentsMap[K];
  result: "success";
}

export interface TransmissionResponseArgumentsMap {
  "torrent-get": TorrentGetResponseArguments;
  "session-get": void;
  "session-stats": SessionStatsResponseArguments;
  "torrent-start-now": void;
  "torrent-stop": void;
  "session-close": void;
  "torrent_set": unknown;
  "torrent_remove": void;
}

interface TorrentGetResponseArguments {
  torrents: [string[], ...PropertyValues<TransmissionTorrent>];
}

interface SessionStatsResponseArguments {
  activeTorrentCount: number;
  downloadSpeed: number;
  pausedTorrentCount: number;
  torrentCount: number;
  uploadSpeed: number;
  "cumulative-stats": TransmissionSessionStats;
  "current-stats": TransmissionSessionStats;
}
