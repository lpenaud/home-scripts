export type TransmissionTorrentId = number | string | "recently-active";

export type TransmissionTorrentIds =
  | TransmissionTorrentId
  | TransmissionTorrentId[];

export interface TransmissionFile {
  bytesCompleted: number;
  length: number;
  name: string;
  begin_piece: number;
  end_piece: number;
}

export interface TransmissionTracker {
  announce: string;
  id: number;
  scrape: string;
  sitename: string;
  tier: number;
}

export const enum TransmissionTorrentStatusEnum {
  STOPPED = 0,
  QUEUED_LOCAL_DATA = 1,
  VERIFYING_LOCAL_DATA = 2,
  QUEUED_DOWNLOAD = 3,
  DOWNLOADING = 4,
  QUEUED_SEED = 5,
  SEEDING = 6,
}

export interface TransmissionTrackerStats {
  annonce: string;
  announceState: number;
  downloadCount: number;
  downloaderCount: number;
  has_announced: boolean;
  has_scraped: boolean;
  host: string;
  id: string;
  isBackup: boolean;
  lastAnnouncePeerCount: number;
  lastAnnounceResult: string;
  lastAnnounceStartTime: number;
  lastAnnounceSucceeded: boolean;
  lastAnnounceTime: number;
  lastAnnounceTimedOut: boolean;
  lastScrapeResult: string;
  lastScrapeStartTime: number;
  lastScrapeSucceeded: boolean;
  lastScrapeTime: number;
  lastScrapeTimedOut: boolean;
  leecherCount: number;
  nextAnnounceTime: number;
  nextScrapeTime: number;
  scrape: string;
  scrapeState: number;
  seederCount: number;
  sitename: string;
  tier: number;
}

export interface TransmissionTorrent {
  id: number;
  hashString: string;
  name: string;
  files: TransmissionFile[];
  labels: string[];
  downloadDir: string;
  trackers: TransmissionTracker[];
  tracker_stats: TransmissionTrackerStats[];
  /**
   * Estimate of the remaning downlaod or seeding time.
   */
  eta: number;
  dateCreated: number;
  doneDate: number;
  editDate: number;
  addedDate: number;
  startDate: number;
  activityDate: number;
  secondsDownloading: number;
  secondsSeeding: number;
  status: TransmissionTorrentStatusEnum;
  isFinished: boolean;
  isPrivate: boolean;
  isStalled: boolean;
}

export interface TransmissionSessionStats {
  uploadedBytes: number;
  downloadedBytes: number;
  filesAdded: number;
  sessionCount: number;
  secondsActive: number;
}
