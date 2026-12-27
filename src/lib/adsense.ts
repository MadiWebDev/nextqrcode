export const adsenseClient: string =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT || process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';

export const adsenseSlots = {
  inContent: process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_CONTENT || '',
  sidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || '',
} as const;

export const isAdsenseConfigured = Boolean(adsenseClient);
