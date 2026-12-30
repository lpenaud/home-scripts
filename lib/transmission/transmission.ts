export type TransmissionTorrentId = number | string | "recently-active";

export type TransmissionTorrentIds =
  | TransmissionTorrentId
  | TransmissionTorrentId[];

export interface TransmissionFile {
  bytes_completed: number;
  length: number;
  name: string;
  begin_piece: number;
  end_piece: number;
}

export interface TransmissionFileStats {
  bytes_completed: number;
  wanted: boolean;
  priority: number;
}

export interface TransmissionTracker {
  announce: string;
  id: number;
  scrape: string;
  sitename: string;
  tier: number;
}

export const enum TransmissionTorrentStatusEnum {
  /**
   * Torrent is stopped.
   */
  STOPPED = 0,
  /**
   * Torrent is queued to verify local data.
   */
  QUEUED_LOCAL_DATA = 1,
  /**
   * Torrent is verifying local data.
   */
  VERIFYING_LOCAL_DATA = 2,
  /**
   * Torrent is queued to download
   */
  QUEUED_DOWNLOAD = 3,
  /**
   * Torrent is downloading.
   */
  DOWNLOADING = 4,
  /**
   * Torrent is queued to seed.
   */
  QUEUED_SEED = 5,
  /**
   * Torrent is seeding.
   */
  SEEDING = 6,
}

export interface TransmissionTrackerStats {
  annonce: string;
  announce_state: number;
  download_count: number;
  downloader_count: number;
  has_announced: boolean;
  has_scraped: boolean;
  host: string;
  id: string;
  is_backup: boolean;
  last_announce_peer_count: number;
  last_announce_result: string;
  last_announce_start_time: number;
  last_announce_succeeded: boolean;
  last_announce_time: number;
  last_announce_timed_out: boolean;
  last_scrape_result: string;
  last_scrape_start_time: number;
  last_scrape_succeeded: boolean;
  last_scrape_time: number;
  last_scrape_timed_out: boolean;
  leecher_count: number;
  next_announce_time: number;
  next_scrape_time: number;
  scrape: string;
  scrape_state: number;
  seeder_count: number;
  sitename: string;
  tier: number;
}

export interface TransmissionPeer {
  address: string;
  bytes_to_client: number;
  bytes_to_peer: number;
  client_is_choked: boolean;
  client_is_interested: boolean;
  client_name: string;
  flag_str: string;
  is_downloading_from: boolean;
  is_encrypted: boolean;
  is_incoming: boolean;
  is_uploading_to: boolean;
  is_utp: boolean;
  peer_id: string;
  peer_is_choked: boolean;
  peer_is_interested: boolean;
  port: number;
  progress: number;
  /**
   * (B/s)
   */
  rate_to_client: number;
  /**
   * (B/s)
   */
  rate_to_peer: number;
}

export interface TransmissionPeerFrom {
  from_cache: number;
  from_dht: number;
  from_incoming: number;
  from_lpd: number;
  from_ltep: number;
  from_pex: number;
  from_tracker: number;
}

/**
 * @see https://github.com/transmission/transmission/blob/4.1.5/docs/rpc-spec.md#33-torrent-accessor-torrent_get
 */
export interface TransmissionTorrent {
  activity_date: number;
  added_date: number;
  /**
   * An array of `piece_count` numbers representing the number of connected peers that have each piece,
   * or -1 if we already have the piece ourselves.
   */
  availability: number[] | -1;
  bandwidth_priority: number;
  /**
   * An array of `tr_info.filecount` numbers.
   * Each is the completed bytes for the corresponding file.
   */
  bytes_completed: number[];
  comment: string;
  corrupt_ever: number;
  creator: string;
  date_created: number;
  desired_available: number;
  done_date: number;
  download_dir: string;
  downloaded_ever: number;
  download_limit: number;
  download_limited: boolean;
  edit_date: number;
  error: number;
  error_string: string;
  /**
   * Estimate of the remaning downlaod or seeding time.
   */
  eta: number;
  eta_idle: number;
  file_count: number;
  /**
   * Files are returned in the order they are laid out in the torrent.
   * References to "file indices" throughout this specification should be interpreted as the position of the file within this ordering, with the first file bearing index 0.
   */
  files: TransmissionFile[];
  /**
   * A file's non-constant properties.
   * An array of tr_info.filecount objects, in the same order as files.
   */
  file_stats: TransmissionFileStats[];
  group: string;
  hash_string: string;
  have_unchecked: number;
  have_valid: number;
  honors_session_limits: boolean;
  id: number;
  is_finished: boolean;
  is_private: boolean;
  is_stalled: boolean;
  labels: string[];
  left_until_done: number;
  magnet_link: string;
  max_connected_peers: number;
  metadata_percent_complete: number;
  name: string;
  peer_limit: number;
  peers: TransmissionPeer[];
  peers_connected: number;
  peers_from: TransmissionPeerFrom;
  peers_getting_from_us: number;
  peers_sending_to_us: number;
  percent_complete: number;
  percent_done: number;
  /**
   * A bitfield holding piece_count flags which are set to 'true'
   * if we have the piece matching that position.
   * JSON doesn't allow raw binary data, so this is a base64-encoded string.
   * (Source: tr_torrent)
   */
  pieces: string;
  piece_count: number;
  piece_size: number;
  // TODO: priorities
  primary_mime_type: string;
  queue_position: number;
  /**
   * (B/s)
   */
  rate_download: number;
  /**
   * (B/s)
   */
  rate_upload: number;
  recheck_progress: number;
  seconds_downloading: number;
  seconds_seeding: number;
  seed_idle_limit: number;
  seed_idle_mode: number;
  seed_ratio_limit: number;
  seed_ratio_mode: number;
  sequential_download: boolean;
  sequential_download_from_piece: number;
  size_when_done: number;
  start_date: number;
  status: TransmissionTorrentStatusEnum;
  torrent_file: string;
  total_size: number;
  trackers: TransmissionTracker[];
  tracker_list: string[];
  tracker_stats: TransmissionTrackerStats[];
  uploaded_ever: number;
  upload_limit: number;
  upload_limited: boolean;
  upload_ratio: number;
  /**
   * An array of `tr_torrentFileCount()` booleans,
   * true if the corresponding file is to be downloaded.
   * (Source: tr_file_view)
   */
  wanted: boolean[];
  webseeds: string[];
  webseeds_sending_to_us: number;
}

export interface TransmissionSessionStats {
  uploaded_bytes: number;
  downloaded_bytes: number;
  files_added: number;
  seconds_active: number;
  session_count: number;
}
