export interface ImageItem {
  id: string;
  uri: string;
}

export type Resolution = '720p' | '1080p';
export type Duration = 2 | 3 | 4;

export interface AppSettings {
  resolution: Resolution;
  duration: Duration;
}
