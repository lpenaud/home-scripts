import { PropertyValues } from "@lib/utils/index.ts";
import type {
  TransmissionSessionStats,
  TransmissionTorrent,
} from "./transmission.ts";

export interface TransmissionResponse<
  K extends keyof TransmissionResponseResultMap,
> {
  jsonrpc: "2.0";
  result: TransmissionResponseResultMap[K];
  id: number;
}

export interface TransmissionErrorResponse {
  jsonrpc: "2.0";
  error: {
    code: number;
    message: string;
    data: {
      error_string?: string;
      result?: Record<string, unknown>;
    };
  };
  id: number;
}

export interface TransmissionResponseResultMap {
  "torrent_get": TorrentGetResult;
  "session_get": void;
  "session_stats": SessionStatsResult;
  "torrent_start_now": void;
  "torrent_stop": void;
  "session_close": void;
  "torrent_set": unknown;
  "torrent_remove": void;
}

interface TorrentGetResult {
  torrents: [string[], ...PropertyValues<TransmissionTorrent>];
}

interface SessionStatsResult {
  active_torrent_count: number;
  download_speed: number;
  paused_torrent_count: number;
  torrent_count: number;
  upload_speed: number;
  cumulative_stats: TransmissionSessionStats;
  current_stats: TransmissionSessionStats;
}
