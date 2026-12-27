import { z } from 'zod';
import { PayloadError } from './payloads';

function isBlank(value: string | undefined): boolean {
  return value === undefined || value.trim() === '';
}

const encoder = new TextEncoder();

const PRINTABLE_ASCII_RE = /^[\x20-\x7E]*$/;

function requirePrintableAscii(value: string, field: string): void {
  if (!PRINTABLE_ASCII_RE.test(value))
    throw new PayloadError(`${field} must be printable ASCII (transliterate accented characters)`);
}

const PIX_GUI = 'br.gov.bcb.pix';

function crc16ccitt(data: string): string {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i += 1) {
    crc ^= data.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function tlv(id: string, value: string): string {
  if (value.length > 99) throw new PayloadError(`BR Code field ${id} exceeds 99 characters`);
  return `${id}${String(value.length).padStart(2, '0')}${value}`;
}

export interface PixQrInput {
  mode: 'static' | 'dynamic';
  key?: string;
  url?: string;
  name: string;
  city: string;
  amount?: string;
  txid?: string;
  mcc?: string;
}

const PIX_AMOUNT_RE = /^\d+(\.\d{1,2})?$/;
const PIX_TXID_RE = /^(\*\*\*|[A-Za-z0-9]{1,25})$/;

export function pixQr(input: PixQrInput): string {
  if (isBlank(input.name) || input.name.trim().length > 25)
    throw new PayloadError('Pix receiver name is required (max 25 characters)');
  if (isBlank(input.city) || input.city.trim().length > 15)
    throw new PayloadError('Pix receiver city is required (max 15 characters)');
  requirePrintableAscii(input.name, 'Pix receiver name');
  requirePrintableAscii(input.city, 'Pix receiver city');

  const mcc = input.mcc ?? '0000';
  if (!/^\d{4}$/.test(mcc)) throw new PayloadError('Pix MCC must be 4 digits');

  let receiver: string;
  if (input.mode === 'static') {
    if (isBlank(input.key) || (input.key as string).length > 77)
      throw new PayloadError('A Pix key (max 77 characters) is required for static QR codes');
    requirePrintableAscii(input.key as string, 'Pix key');
    receiver = tlv('01', input.key as string);
  } else {
    if (isBlank(input.url) || (input.url as string).length > 77)
      throw new PayloadError(
        'A PSP receiver URL (max 77 characters) is required for dynamic QR codes'
      );
    requirePrintableAscii(input.url as string, 'Pix receiver URL');
    if (/:\/\//.test(input.url as string))
      throw new PayloadError('Pix receiver URL must not include the protocol prefix');
    receiver = tlv('25', input.url as string);
  }

  const fields: string[] = [tlv('00', '01')];
  if (input.mode === 'dynamic') fields.push(tlv('01', '12'));
  fields.push(tlv('26', tlv('00', PIX_GUI) + receiver));
  fields.push(tlv('52', mcc));
  fields.push(tlv('53', '986'));
  if (!isBlank(input.amount)) {
    if (!PIX_AMOUNT_RE.test(input.amount as string) || Number(input.amount) <= 0)
      throw new PayloadError('Pix amount must be a positive decimal with up to 2 places');
    fields.push(tlv('54', input.amount as string));
  }
  fields.push(tlv('58', 'BR'));
  fields.push(tlv('59', input.name));
  fields.push(tlv('60', input.city));
  const txid = input.txid ?? '***';
  if (!PIX_TXID_RE.test(txid))
    throw new PayloadError('Pix txid must be "***" or 1-25 alphanumeric characters');
  fields.push(tlv('62', tlv('05', txid)));

  const raw = fields.join('');
  return `${raw}6304${crc16ccitt(`${raw}6304`)}`;
}

export interface UpiIntentInput {
  pa: string;
  pn: string;
  mc?: string;
  tid?: string;
  tr?: string;
  tn?: string;
  amount?: string;
  refUrl?: string;
  url?: string;
  mode?: '01' | '02' | '04';
  orgid?: string;
  sign?: string;
}

const UPI_VPA_RE = /^[\w.\-]{2,256}@[a-zA-Z]{2,64}$/;
const UPI_AMOUNT_RE = /^\d+(\.\d{1,2})?$/;

export function upiIntent(input: UpiIntentInput): string {
  if (!UPI_VPA_RE.test(input.pa)) throw new PayloadError('Invalid UPI ID (pa)');
  if (isBlank(input.pn) || (input.pn as string).length > 99)
    throw new PayloadError('UPI payee name (pn) is required (max 99 characters)');

  const params: string[] = [
    `pa=${encodeURIComponent(input.pa)}`,
    `pn=${encodeURIComponent(input.pn)}`,
  ];
  if (!isBlank(input.mc)) {
    if (!/^\d{4}$/.test(input.mc as string)) throw new PayloadError('UPI mc must be a 4-digit MCC');
    params.push(`mc=${encodeURIComponent(input.mc as string)}`);
  }
  if (!isBlank(input.tid)) params.push(`tid=${encodeURIComponent(input.tid as string)}`);
  if (!isBlank(input.tr)) {
    if (!/^[A-Za-z0-9._-]{1,35}$/.test(input.tr as string))
      throw new PayloadError('UPI tr must be 1-35 alphanumeric characters');
    params.push(`tr=${encodeURIComponent(input.tr as string)}`);
  }
  if (!isBlank(input.amount)) {
    if (!UPI_AMOUNT_RE.test(input.amount as string))
      throw new PayloadError('UPI amount must be a decimal with up to 2 places');
    params.push(`am=${encodeURIComponent(input.amount as string)}`);
  }
  params.push('cu=INR');
  if (!isBlank(input.tn)) {
    if ((input.tn as string).length > 80)
      throw new PayloadError('UPI tn must be 80 characters or less');
    params.push(`tn=${encodeURIComponent(input.tn as string)}`);
  }
  if (!isBlank(input.refUrl)) params.push(`refUrl=${encodeURIComponent(input.refUrl as string)}`);
  if (!isBlank(input.url)) params.push(`url=${encodeURIComponent(input.url as string)}`);
  if (!isBlank(input.mode)) {
    if (!['01', '02', '04'].includes(input.mode as string))
      throw new PayloadError('UPI mode must be 01, 02 or 04');
    params.push(`mode=${input.mode}`);
  }
  if (!isBlank(input.orgid)) {
    if (!/^\d{4}$/.test(input.orgid as string))
      throw new PayloadError('UPI orgid must be 4 digits');
    params.push(`orgid=${encodeURIComponent(input.orgid as string)}`);
  }
  if (!isBlank(input.sign)) params.push(`sign=${encodeURIComponent(input.sign as string)}`);

  return `upi://pay?${params.join('&')}`;
}

export interface GirocodeInput {
  name: string;
  iban: string;
  bic?: string;
  amount?: string;
  version?: '001' | '002';
  purpose?: string;
  structuredReference?: string;
  reference?: string;
  info?: string;
}

function isValidIban(iban: string): boolean {
  const s = iban.replace(/[\s-]+/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  const rearranged = s.slice(4) + s.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  return BigInt(numeric) % BigInt(97) === BigInt(1);
}

const BIC_RE = /^[A-Za-z]{4}[A-Za-z]{2}[A-Za-z0-9]{2}([A-Za-z0-9]{3})?$/;

function isValidCreditorReference(ref: string): boolean {
  const s = ref.toUpperCase();
  if (!/^RF\d{2}[A-Z0-9]{1,21}$/.test(s)) return false;
  const rearranged = s.slice(4) + s.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  return BigInt(numeric) % BigInt(97) === BigInt(1);
}

export function girocode(input: GirocodeInput): string {
  const version = input.version ?? '002';
  if (version !== '001' && version !== '002')
    throw new PayloadError('GiroCode version must be 001 or 002');

  if (isBlank(input.name) || (input.name as string).length > 70)
    throw new PayloadError('GiroCode beneficiary name is required (max 70 characters)');

  if (!isValidIban(input.iban)) throw new PayloadError('Invalid IBAN');

  const bic = isBlank(input.bic) ? '' : (input.bic as string).toUpperCase();
  if (version === '001' && bic === '')
    throw new PayloadError('GiroCode version 001 requires a BIC');
  if (bic !== '' && !BIC_RE.test(bic)) throw new PayloadError('Invalid BIC');

  let amount = '';
  if (!isBlank(input.amount)) {
    if (!/^\d+(\.\d{1,2})?$/.test(input.amount as string) || Number(input.amount) > 999999999.99)
      throw new PayloadError(
        'GiroCode amount must be a decimal with up to 2 places (max 999999999.99)'
      );
    amount = input.amount as string;
  }

  const purpose = input.purpose ?? '';
  if (purpose !== '' && !/^[A-Z]{4}$/.test(purpose))
    throw new PayloadError('GiroCode purpose must be a 4-character code');

  const structured = input.structuredReference ?? '';
  const reference = input.reference ?? '';
  if (structured !== '' && reference !== '')
    throw new PayloadError(
      'GiroCode accepts either a structured reference or an unstructured reference, not both'
    );
  if (structured !== '' && !isValidCreditorReference(structured))
    throw new PayloadError('Invalid RF creditor reference');
  if (reference.length > 140)
    throw new PayloadError('GiroCode reference must be 140 characters or less');

  const info = input.info ?? '';
  if (info.length > 70) throw new PayloadError('GiroCode info must be 70 characters or less');

  const lines = [
    'BCD',
    version,
    '1',
    'SCT',
    bic,
    input.name,
    input.iban.replace(/[\s-]+/g, '').toUpperCase(),
    `EUR${amount}`,
    purpose,
    structured.toUpperCase(),
    reference,
    info,
  ];
  while (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();

  const payload = lines.join('\n');
  if (encoder.encode(payload).length > 331)
    throw new PayloadError('GiroCode payload exceeds the 331-byte maximum');
  return payload;
}

export const PixQrSchema = z
  .object({
    mode: z.enum(['static', 'dynamic']),
    key: z.string().max(77, 'Pix key must be 77 characters or less').optional().or(z.literal('')),
    url: z.string().max(77, 'URL must be 77 characters or less').optional().or(z.literal('')),
    name: z
      .string()
      .min(1, 'Receiver name is required')
      .max(25, 'Receiver name must be 25 characters or less'),
    city: z
      .string()
      .min(1, 'Receiver city is required')
      .max(15, 'Receiver city must be 15 characters or less'),
    amount: z
      .string()
      .regex(PIX_AMOUNT_RE, 'Amount must be a decimal with up to 2 places')
      .optional()
      .or(z.literal('')),
    txid: z
      .string()
      .regex(PIX_TXID_RE, 'txid must be "***" or 1-25 alphanumeric characters')
      .optional()
      .or(z.literal('')),
    mcc: z
      .string()
      .regex(/^\d{4}$/, 'MCC must be 4 digits')
      .optional()
      .or(z.literal('')),
  })
  .superRefine((v, ctx) => {
    if (v.mode === 'static' && isBlank(v.key)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'A Pix key is required for static QR codes',
        path: ['key'],
      });
    }
    if (v.mode === 'dynamic' && isBlank(v.url)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'A PSP receiver URL is required for dynamic QR codes',
        path: ['url'],
      });
    }
    if (!isBlank(v.url) && /:\/\//.test(v.url as string)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'The URL must not include the protocol prefix',
        path: ['url'],
      });
    }
  });

export const UpiIntentSchema = z.object({
  pa: z
    .string()
    .min(1, 'UPI ID is required')
    .regex(UPI_VPA_RE, 'Enter a valid UPI ID like name@bank'),
  pn: z
    .string()
    .min(1, 'Payee name is required')
    .max(99, 'Payee name must be 99 characters or less'),
  mc: z
    .string()
    .regex(/^\d{4}$/, 'MCC must be 4 digits')
    .optional()
    .or(z.literal('')),
  tid: z.string().optional(),
  tr: z
    .string()
    .regex(/^[A-Za-z0-9._-]{1,35}$/, 'Reference must be 1-35 alphanumeric characters')
    .optional()
    .or(z.literal('')),
  tn: z.string().max(80, 'Note must be 80 characters or less').optional(),
  amount: z
    .string()
    .regex(UPI_AMOUNT_RE, 'Amount must be a decimal with up to 2 places')
    .optional()
    .or(z.literal('')),
  refUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  url: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  mode: z.enum(['01', '02', '04']).optional(),
  orgid: z
    .string()
    .regex(/^\d{4}$/, 'Organisation ID must be 4 digits')
    .optional()
    .or(z.literal('')),
  sign: z.string().optional(),
});

export const GirocodeSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Beneficiary name is required')
      .max(70, 'Beneficiary name must be 70 characters or less'),
    iban: z
      .string()
      .min(1, 'IBAN is required')
      .refine((v) => isValidIban(v), { message: 'Enter a valid IBAN' }),
    bic: z.string().regex(BIC_RE, 'Enter a valid BIC').optional().or(z.literal('')),
    amount: z
      .string()
      .regex(/^\d+(\.\d{1,2})?$/, 'Amount must be a decimal with up to 2 places')
      .optional()
      .or(z.literal('')),
    version: z.enum(['001', '002']).optional(),
    purpose: z
      .string()
      .regex(/^[A-Z]{4}$/, 'Purpose must be a 4-character code')
      .optional()
      .or(z.literal('')),
    structuredReference: z
      .string()
      .refine((v) => v === '' || isValidCreditorReference(v), {
        message: 'Enter a valid RF creditor reference',
      })
      .optional()
      .or(z.literal('')),
    reference: z.string().max(140, 'Reference must be 140 characters or less').optional(),
    info: z.string().max(70, 'Info must be 70 characters or less').optional(),
  })
  .superRefine((v, ctx) => {
    if ((v.version ?? '002') === '001' && isBlank(v.bic)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Version 001 requires a BIC',
        path: ['bic'],
      });
    }
    if (!isBlank(v.structuredReference) && !isBlank(v.reference)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Use either a structured or an unstructured reference, not both',
        path: ['reference'],
      });
    }
  });
