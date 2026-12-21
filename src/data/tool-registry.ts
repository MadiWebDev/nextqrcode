/**
 * Tool registry — single source of truth for every tool / generator route.
 *
 * Powers the /tools hub page and the RelatedTools internal-linking block.
 * Every `slug` here is a real route under `src/app/`; keep this list in sync
 * when a tool is added or removed. Blurbs are one factual sentence describing
 * what the tool actually does — no marketing claims.
 */

export type ToolCategory =
  | 'Generators'
  | 'Bulk & Print'
  | 'Safety & Testing'
  | 'Sizing & Placement'
  | 'Payments'
  | 'Specialty'
  | 'Everyday Tools';

export interface ToolEntry {
  /** Site-relative route, e.g. "/qr-scanner". */
  slug: string;
  name: string;
  /** One factual sentence about what the tool does. */
  blurb: string;
  category: ToolCategory;
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  'Generators',
  'Bulk & Print',
  'Safety & Testing',
  'Sizing & Placement',
  'Payments',
  'Specialty',
  'Everyday Tools',
];

export const TOOL_REGISTRY: ToolEntry[] = [
  // ── Generators ────────────────────────────────────────────────────────────
  {
    slug: '/url-qr-code-generator',
    name: 'URL QR Code Generator',
    blurb: 'Turn any web address into a downloadable QR code you can print or share.',
    category: 'Generators',
  },
  {
    slug: '/wifi-qr-code-generator',
    name: 'WiFi QR Code Generator',
    blurb: 'Encode a network name and password so guests join WiFi by scanning instead of typing.',
    category: 'Generators',
  },
  {
    slug: '/vcard-qr-code-generator',
    name: 'vCard QR Code Generator',
    blurb:
      'Create a QR code that saves your name, phone, email and address straight to a phone address book.',
    category: 'Generators',
  },
  {
    slug: '/whatsapp-qr-code-generator',
    name: 'WhatsApp QR Code Generator',
    blurb:
      'Build a QR code that opens a WhatsApp chat with your number and an optional pre-filled message.',
    category: 'Generators',
  },
  {
    slug: '/upi-qr-code-generator',
    name: 'UPI QR Code Generator',
    blurb: 'Generate a UPI payment QR code from a payee address using the standard intent format.',
    category: 'Generators',
  },
  {
    slug: '/bitcoin-qr-code-generator',
    name: 'Bitcoin QR Code Generator',
    blurb: 'Create a BIP21 payment QR code from a Bitcoin wallet address with an optional amount.',
    category: 'Generators',
  },
  {
    slug: '/barcode-generator',
    name: 'Barcode Generator',
    blurb:
      'Generate standard one-dimensional barcodes alongside QR codes for labels and packaging.',
    category: 'Generators',
  },

  // ── Bulk & Print ──────────────────────────────────────────────────────────
  {
    slug: '/bulk-generator',
    name: 'Bulk QR Code Generator',
    blurb:
      'Generate up to 500 QR codes at once from a pasted list or CSV and download them as a single ZIP file.',
    category: 'Bulk & Print',
  },
  {
    slug: '/bulk-vcard-qr',
    name: 'Bulk vCard QR',
    blurb:
      'Create contact QR codes for a whole list of people in one batch instead of one at a time.',
    category: 'Bulk & Print',
  },
  {
    slug: '/bulk-vcard-generator',
    name: 'Bulk vCard Generator',
    blurb:
      'Turn a list of contacts into individual vCard QR codes ready for badges and business cards.',
    category: 'Bulk & Print',
  },
  {
    slug: '/qr-sticker-sheet-printer',
    name: 'QR Sticker Sheet Printer',
    blurb:
      'Lay out QR codes on printable sticker sheets with grid sizes matched to common label stock.',
    category: 'Bulk & Print',
  },
  {
    slug: '/qr-labels',
    name: 'QR Label Sheets',
    blurb:
      'Browse ready-made QR label sheet layouts for asset tags, inventory and product labelling.',
    category: 'Bulk & Print',
  },

  // ── Safety & Testing ──────────────────────────────────────────────────────
  {
    slug: '/qr-scanner',
    name: 'QR Code Scanner',
    blurb:
      'Scan QR codes with your camera or an uploaded image and check URL destinations for safety warnings before opening them.',
    category: 'Safety & Testing',
  },
  {
    slug: '/qr-safety-checker',
    name: 'QR Safety Checker',
    blurb:
      'Inspect a QR code destination for phishing signals such as shorteners and lookalike domains before you visit it.',
    category: 'Safety & Testing',
  },
  {
    slug: '/printed-qr-tester',
    name: 'Printed QR Tester',
    blurb:
      'Check a printed QR code photo for contrast, quiet-zone and damage problems that stop phones from scanning it.',
    category: 'Safety & Testing',
  },
  {
    slug: '/qr-splitter-scanner',
    name: 'QR Splitter & Scanner',
    blurb:
      'Split long content across multiple QR codes and scan multi-part codes back into the original payload.',
    category: 'Safety & Testing',
  },

  // ── Sizing & Placement ────────────────────────────────────────────────────
  {
    slug: '/qr-size-calculator',
    name: 'QR Size Calculator',
    blurb:
      'Calculate the minimum print size for a QR code from its scanning distance and data density.',
    category: 'Sizing & Placement',
  },
  {
    slug: '/error-correction-simulator',
    name: 'Error Correction Simulator',
    blurb:
      'Simulate damage on a QR code to see how much each error-correction level can recover before scanning fails.',
    category: 'Sizing & Placement',
  },
  {
    slug: '/qr-placement-guide',
    name: 'QR Placement Guide',
    blurb:
      'Work out where to place QR codes — height, lighting and viewing angle — so people can actually scan them.',
    category: 'Sizing & Placement',
  },

  // ── Payments ──────────────────────────────────────────────────────────────
  {
    slug: '/payment-qr',
    name: 'Payment QR Schemes',
    blurb:
      'Browse country payment QR schemes and build codes that follow each scheme’s official format.',
    category: 'Payments',
  },
  {
    slug: '/pakistan-payment-qr',
    name: 'Pakistan Payment QR',
    blurb: 'Create payment QR codes for Pakistani schemes with the field format local apps expect.',
    category: 'Payments',
  },
  {
    slug: '/regional-payment-qr',
    name: 'Regional Payment QR',
    blurb:
      'Generate payment QR codes for regional schemes such as Pix, SGQR and SEPA EPC (GiroCode).',
    category: 'Payments',
  },

  // ── Specialty ─────────────────────────────────────────────────────────────
  {
    slug: '/medical-id-qr',
    name: 'Medical ID QR',
    blurb:
      'Create a QR code carrying emergency medical information that first responders can scan from a card or band.',
    category: 'Specialty',
  },
  {
    slug: '/pet-tag-qr',
    name: 'Pet Tag QR',
    blurb:
      'Make a QR code for a pet tag with your contact details so a finder can reach you without an app.',
    category: 'Specialty',
  },
  {
    slug: '/wifi-sign-generator',
    name: 'WiFi Sign Generator',
    blurb:
      'Design a printable sign that shows your WiFi network name, password and a join-by-scan QR code.',
    category: 'Specialty',
  },
  {
    slug: '/animated-qr-transfer',
    name: 'Animated QR Transfer',
    blurb:
      'Transfer a file between devices as a sequence of animated QR codes with no network or cables involved.',
    category: 'Specialty',
  },
  {
    slug: '/utm-builder',
    name: 'UTM Builder',
    blurb:
      'Add UTM campaign parameters to a URL so scans and clicks are attributed correctly in analytics.',
    category: 'Specialty',
  },
  {
    slug: '/whatsapp-qr',
    name: 'WhatsApp QR by Country',
    blurb:
      'Build WhatsApp QR codes with the correct calling code and number format for each country.',
    category: 'Specialty',
  },
  {
    slug: '/invoice-generator',
    name: 'Free Invoice Generator',
    blurb:
      'Create professional invoices with line items, tax and discounts, download them as PDF, and add an optional payment QR code.',
    category: 'Specialty',
  },
  {
    slug: '/quote-generator',
    name: 'Quote & Estimate Generator',
    blurb:
      'Send clean quotations with validity dates, itemised pricing, tax and your own terms, exported as a print-ready PDF.',
    category: 'Specialty',
  },
  {
    slug: '/receipt-generator',
    name: 'Receipt Generator',
    blurb:
      'Make thermal-style shop receipts with items, payment method and change due, exported as a narrow 80mm PDF.',
    category: 'Specialty',
  },
  {
    slug: '/student-id-card-generator',
    name: 'Student ID Card Generator',
    blurb:
      'Design print-ready student ID cards with photo, school logo, class details and an optional QR code on the card.',
    category: 'Specialty',
  },
  {
    slug: '/employee-id-card-generator',
    name: 'Employee ID Card Generator',
    blurb:
      'Design company ID badges with photo, logo, designation and emergency contact, ready to print at CR80 size.',
    category: 'Specialty',
  },
  {
    slug: '/certificate-generator',
    name: 'Certificate Generator',
    blurb:
      'Create achievement, course and participation certificates with names, dates and signatories, downloaded as high-resolution PNG.',
    category: 'Specialty',
  },
  {
    slug: '/price-tag-maker',
    name: 'Price Tag Maker',
    blurb:
      'Lay out a full A4 sheet of shelf price tags with product names, prices and an optional QR code, ready to print and cut.',
    category: 'Specialty',
  },
  {
    slug: '/sale-poster-maker',
    name: 'Sale Poster Maker',
    blurb:
      'Design bold A4 sale posters with discount headlines and store branding in four retail colour themes.',
    category: 'Specialty',
  },
  {
    slug: '/image-to-pdf-converter',
    name: 'Image to PDF Converter',
    blurb:
      'Combine JPG and PNG images into one PDF in your chosen order and page size, entirely in your browser.',
    category: 'Specialty',
  },
  {
    slug: '/passport-photo-maker',
    name: 'Passport Photo Maker',
    blurb:
      'Crop a photo to exact passport and visa sizes for the US, UK, EU, Canada and China, and download a printable 4×6 sheet.',
    category: 'Specialty',
  },
  {
    slug: '/proforma-invoice-generator',
    name: 'Proforma Invoice Generator',
    blurb:
      'Create proforma invoices with items, tax, validity dates and an optional payment QR code, exported as PDF for customs, quotations and advance payments.',
    category: 'Specialty',
  },
  {
    slug: '/purchase-order-generator',
    name: 'Purchase Order Generator',
    blurb:
      'Raise purchase orders with supplier and ship-to details, SKU line items, delivery and payment terms, and an authorised-by signature line, exported as PDF.',
    category: 'Specialty',
  },
  {
    slug: '/credit-note-generator',
    name: 'Credit Note Generator',
    blurb:
      'Issue credit notes against an original invoice for returns, damage or pricing errors, with the reason recorded and the tax credit shown separately.',
    category: 'Specialty',
  },
  {
    slug: '/delivery-note-generator',
    name: 'Delivery Note / Challan Generator',
    blurb:
      'Make delivery notes and challans with sender and receiver details, vehicle and driver fields, item quantities and a goods-received signature block.',
    category: 'Specialty',
  },
  {
    slug: '/payment-reminder-letter-generator',
    name: 'Payment Reminder Letter Generator',
    blurb:
      'Generate polite, firm or final-notice payment reminder letters from an overdue invoice, ready to copy, email, share on WhatsApp or download as PDF.',
    category: 'Specialty',
  },
  {
    slug: '/salary-slip-generator',
    name: 'Salary Slip Generator',
    blurb:
      'Build monthly salary slips with earnings, allowances, deductions and net pay in figures and words, formatted as a print-ready payslip PDF.',
    category: 'Specialty',
  },
  {
    slug: '/late-fee-calculator',
    name: 'Late Fee Calculator',
    blurb:
      'Calculate simple late payment fees from the invoice amount, due date, fee basis and grace period, with a step-by-step breakdown of the amount now due.',
    category: 'Specialty',
  },
  {
    slug: '/gst-vat-calculator',
    name: 'GST / VAT Calculator',
    blurb:
      'Add GST or VAT to a net price or remove it from a tax-inclusive price at common worldwide rates, with the net, tax and gross amounts broken down.',
    category: 'Specialty',
  },
  {
    slug: '/discount-margin-calculator',
    name: 'Discount & Margin Calculator',
    blurb:
      'Work out sale prices after stacked discounts, profit margin and markup from cost and selling price, and the selling price needed for a target margin.',
    category: 'Specialty',
  },
  {
    slug: '/youtube-video-downloader',
    name: 'YouTube Video & Audio Utility',
    blurb:
      'Look up public details for a YouTube link, then convert media files you own in your browser: extract WAV audio, resize video, and capture poster frames.',
    category: 'Specialty',
  },
  {
    slug: '/amount-to-words-converter',
    name: 'Amount to Words Converter',
    blurb:
      'Convert numbers into words for cheques, invoices and contracts in international (million/billion) or South Asian (lakh/crore) numbering, with currency names.',
    category: 'Specialty',
  },
  // ── Everyday Tools ────────────────────────────────────────────────────────
  {
    slug: '/password-generator',
    name: 'Password Generator',
    blurb:
      'Create strong random passwords in your browser and see their entropy and offline crack-time estimate.',
    category: 'Everyday Tools',
  },
  {
    slug: '/word-counter',
    name: 'Word & Character Counter',
    blurb:
      'Count words, characters, sentences and reading time, and check limits for posts, SMS and SEO tags.',
    category: 'Everyday Tools',
  },
  {
    slug: '/emi-calculator',
    name: 'EMI Loan Calculator',
    blurb:
      'Work out the monthly instalment, total interest and repayment schedule for a loan, with optional extra payments.',
    category: 'Everyday Tools',
  },
  {
    slug: '/percentage-calculator',
    name: 'Percentage Calculator',
    blurb:
      'Calculate percent of a number, percentage change, increases, discounts and reverse percentages.',
    category: 'Everyday Tools',
  },
  {
    slug: '/age-calculator',
    name: 'Age Calculator',
    blurb:
      'Find exact age in years, months and days, plus total days lived and the next birthday countdown.',
    category: 'Everyday Tools',
  },
  {
    slug: '/json-formatter',
    name: 'JSON Formatter & Validator',
    blurb:
      'Format, minify, validate and sort JSON, with line and column details for syntax errors.',
    category: 'Everyday Tools',
  },
  {
    slug: '/base64-encoder-decoder',
    name: 'Base64 Encoder & Decoder',
    blurb: 'Encode and decode Base64 with proper UTF-8 and URL-safe support.',
    category: 'Everyday Tools',
  },
  {
    slug: '/unit-converter',
    name: 'Unit Converter',
    blurb:
      'Convert length, weight, temperature, volume, area, speed, time and data units, including marla, kanal and tola.',
    category: 'Everyday Tools',
  },
  {
    slug: '/color-converter',
    name: 'Color Converter & Contrast Checker',
    blurb: 'Convert HEX, RGB, HSL, HSV and CMYK colors and check WCAG contrast for text.',
    category: 'Everyday Tools',
  },
  {
    slug: '/compound-interest-calculator',
    name: 'Compound Interest Calculator',
    blurb:
      'Project savings growth with monthly contributions, compounding frequency and an inflation adjustment.',
    category: 'Everyday Tools',
  },
];

export function getToolByPath(path: string): ToolEntry | undefined {
  return TOOL_REGISTRY.find((t) => t.slug === path);
}

export function getToolsByCategory(category: ToolCategory): ToolEntry[] {
  return TOOL_REGISTRY.filter((t) => t.category === category);
}
