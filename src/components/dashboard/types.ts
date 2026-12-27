export type QrVisibility = 'public' | 'unlisted' | 'private';
export type QrStatus = 'active' | 'paused' | 'blocked' | 'expired';
export type QrMode = 'static' | 'dynamic';

export const QR_VISIBILITIES: readonly QrVisibility[] = ['public', 'unlisted', 'private'];
export const QR_STATUSES: readonly QrStatus[] = ['active', 'paused', 'blocked', 'expired'];
export const QR_MODES: readonly QrMode[] = ['static', 'dynamic'];

export interface QrCodeSummary {
  publicId: string;
  title: string | null;
  type: string;
  mode: QrMode;
  visibility: QrVisibility;
  status: QrStatus;
  scanCount: number;
  updatedAt: string;
  shortUrl: string;
}

export interface QrCodeDetail extends QrCodeSummary {
  tags: string[];
  destinationUrl: string | null;
  expiresAt: string | null;
  createdAt: string;
  hasPassword: boolean;
}

export interface DashboardStats {
  total: number;
  totalScans: number;
  active: number;
  paused: number;
}

export interface DashboardFilters {
  q: string;
  visibility: '' | QrVisibility;
  status: '' | QrStatus;
  mode: '' | QrMode;
}

export interface DailyScans {
  date: string;
  scans: number;
}

export interface CountItem {
  label: string;
  count: number;
}

export interface QrAnalytics {
  totalScans: number;
  daily: DailyScans[];
  countries: CountItem[];
  devices: CountItem[];
  referrers: CountItem[];
}
