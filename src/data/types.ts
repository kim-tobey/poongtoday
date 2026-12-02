export type Platform = "soop" | "youtube";

export type Period = "today" | "yesterday" | "month" | "lastMonth";

export interface Streamer {
  id: string;
  name: string;
  avatar?: string; // /images/... 경로
  platform: Platform;
  category?: string;
  live?: boolean;
}
