const envSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '');

export const siteConfig = {
  name: 'QR Studio',
  shortName: 'QR Studio',
  tagline: 'Free QR Code Generator & Tools',
  description:
    'Create beautiful, custom QR codes for free. 40+ types, custom colors, logo upload. Download PNG, SVG, PDF instantly. No sign-up needed.',
  url: envSiteUrl || 'https://freeqrcode.tools',
  locale: 'en',
  locales: ['en', 'es', 'fr', 'de', 'pt', 'ar', 'ur', 'hi', 'id', 'tr', 'ru', 'ja', 'ko', 'zh'],
  rtlLocales: ['ar', 'ur'],
  author: 'codexengr',
  contactEmail: process.env.CONTACT_EMAIL || 'hello@freeqrcode.tools',

  social: {
    twitter: 'https://x.com/qrstudio',
    github: 'https://github.com/MadiWebDev/nextqrcode',
  },

  flags: {
    ads: true,
    accounts: true,
    dynamicQr: true,
    analytics: true,
    i18n: true,
  },

  adsense: {
    client:
      process.env.NEXT_PUBLIC_ADSENSE_CLIENT || process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '',
    slotInContent: process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_CONTENT || '',
    slotSidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || '',
  },

  analyticsId: process.env.NEXT_PUBLIC_ANALYTICS_ID || '',
  googleSiteVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
} as const;

export type SiteConfig = typeof siteConfig;

export interface NavLink {
  href: string;
  label: string;
  description?: string;
}

export interface NavGroup {
  title: string;
  href: string;
  links: NavLink[];
}

export const suiteTools: NavLink[] = [
  { label: 'Invoice Generator', href: '/invoice-generator/app' },
  { label: 'Image Resizer', href: '/image-resizer' },
  { label: 'Social Media Calendar', href: '/social-media-calendar' },
  { label: 'Resume Builder', href: '/resume-builder' },
];

export const primaryNav: NavGroup[] = [
  {
    title: 'QR Generators',
    href: '/#generators',
    links: [
      { href: '/url-qr-code-generator', label: 'URL QR Code' },
      { href: '/wifi-qr-code-generator', label: 'WiFi QR Code' },
      { href: '/vcard-qr-code-generator', label: 'vCard QR Code' },
      { href: '/whatsapp-qr-code-generator', label: 'WhatsApp QR Code' },
      { href: '/upi-qr-code-generator', label: 'UPI Payment QR' },
      { href: '/bitcoin-qr-code-generator', label: 'Bitcoin QR Code' },
    ],
  },
  {
    title: 'Tools',
    href: '/#tools',
    links: [
      { href: '/qr-size-calculator', label: 'QR Size Calculator' },
      { href: '/qr-safety-checker', label: 'QR Safety Checker' },
      { href: '/printed-qr-tester', label: 'Printed QR Tester' },
      { href: '/error-correction-simulator', label: 'Error Correction Simulator' },
      { href: '/qr-splitter-scanner', label: 'QR Splitter & Scanner' },
      { href: '/utm-builder', label: 'UTM Builder' },
      { href: '/barcode-generator', label: 'Barcode Generator' },
      { href: '/qr-sticker-sheet-printer', label: 'Sticker Sheet Printer' },
      { href: '/bulk-vcard-qr', label: 'Bulk vCard QR' },
      { href: '/qr-scanner', label: 'QR Scanner' },
      { href: '/bulk-generator', label: 'Bulk QR Generator' },
      { href: '/tools', label: 'All Tools Directory' },
    ],
  },
  {
    title: 'Guides',
    href: '/blog',
    links: [
      { href: '/blog', label: 'All Guides' },
      { href: '/blog/how-qr-codes-work', label: 'How QR Codes Work' },
      { href: '/blog/static-vs-dynamic-qr-codes', label: 'Static vs Dynamic QR Codes' },
      { href: '/blog/qr-code-sizes-for-printing', label: 'QR Code Sizes for Printing' },
      { href: '/qr-placement-guide', label: 'QR Placement Guide' },
    ],
  },
  {
    title: 'Regions',
    href: '/regional-payment-qr',
    links: [
      { href: '/regional-payment-qr', label: 'Regional Payment QR' },
      { href: '/pakistan-payment-qr', label: 'Pakistan Payment QR' },
      { href: '/payment-qr', label: 'Payment QR Schemes' },
      { href: '/whatsapp-qr', label: 'WhatsApp by Country' },
    ],
  },
];

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: 'Generators',
    links: [
      { href: '/url-qr-code-generator', label: 'URL QR Code Generator' },
      { href: '/wifi-qr-code-generator', label: 'WiFi QR Code Generator' },
      { href: '/vcard-qr-code-generator', label: 'vCard QR Code Generator' },
      { href: '/whatsapp-qr-code-generator', label: 'WhatsApp QR Code Generator' },
      { href: '/upi-qr-code-generator', label: 'UPI QR Code Generator' },
      { href: '/bitcoin-qr-code-generator', label: 'Bitcoin QR Code Generator' },
      { href: '/barcode-generator', label: 'Barcode Generator' },
    ],
  },
  {
    title: 'Tools',
    links: [
      { href: '/qr-size-calculator', label: 'QR Size Calculator' },
      { href: '/qr-safety-checker', label: 'QR Safety Checker' },
      { href: '/qr-contrast-checker', label: 'QR Contrast Checker' },
      { href: '/qr-print-cost-calculator', label: 'QR Print Cost Calculator' },
      { href: '/qr-payload-inspector', label: 'QR Payload Inspector' },
      { href: '/printed-qr-tester', label: 'Printed QR Tester' },
      { href: '/error-correction-simulator', label: 'Error Correction Simulator' },
      { href: '/qr-splitter-scanner', label: 'QR Splitter & Scanner' },
      { href: '/animated-qr-transfer', label: 'Animated QR Transfer' },
      { href: '/utm-builder', label: 'UTM Builder' },
      { href: '/qr-sticker-sheet-printer', label: 'Sticker Sheet Printer' },
      { href: '/bulk-vcard-generator', label: 'Bulk vCard Generator' },
      { href: '/bulk-vcard-qr', label: 'Bulk vCard QR' },
      { href: '/wifi-sign-generator', label: 'WiFi Sign Generator' },
      { href: '/qr-placement-guide', label: 'QR Placement Guide' },
      { href: '/qr-scanner', label: 'QR Scanner' },
      { href: '/bulk-generator', label: 'Bulk QR Generator' },
    ],
  },
  {
    title: 'Specialty',
    links: [
      { href: '/tools', label: 'All Tools Directory' },
      ...suiteTools,
      { href: '/medical-id-qr', label: 'Medical ID QR' },
      { href: '/pet-tag-qr', label: 'Pet Tag QR' },
      { href: '/pakistan-payment-qr', label: 'Pakistan Payment QR' },
      { href: '/regional-payment-qr', label: 'Regional Payment QR' },
      { href: '/payment-qr', label: 'Payment QR Schemes' },
      { href: '/qr-labels', label: 'QR Label Sheets' },
      { href: '/whatsapp-qr', label: 'WhatsApp by Country' },
      { href: '/blog', label: 'Blog & Guides' },
      { href: '/sitemap-page', label: 'Sitemap' },
    ],
  },
  {
    title: 'Bulk Tools',
    links: [
      { href: '/bulk-business-card-qr-generator', label: 'Bulk Business Card QR' },
      { href: '/bulk-event-badge-qr-generator', label: 'Bulk Event Badge QR' },
      { href: '/bulk-wifi-qr-generator', label: 'Bulk WiFi QR' },
      { href: '/bulk-url-qr-generator', label: 'Bulk URL QR' },
      { href: '/bulk-ticket-qr-generator', label: 'Bulk Ticket QR' },
      { href: '/bulk-asset-tag-qr-generator', label: 'Bulk Asset Tag QR' },
      { href: '/restaurant-qr-suite', label: 'Restaurant QR Suite' },
      { href: '/clinic-qr-suite', label: 'Clinic QR Suite' },
      { href: '/retail-qr-suite', label: 'Retail QR Suite' },
      { href: '/tools', label: 'All Tools Directory' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About' },
      { href: '/contact', label: 'Contact' },
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/cookie-policy', label: 'Cookie Policy' },
      { href: '/terms', label: 'Terms of Service' },
      { href: '/disclaimer', label: 'Disclaimer' },
    ],
  },
];
