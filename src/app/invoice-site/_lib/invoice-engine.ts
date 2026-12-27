import { currencyDigits } from '../_data/currencies';

export type TaxMode = 'afterDiscount' | 'beforeDiscount';

export interface EngineItem {
  qty: number;
  unitPrice: number;
  discountPct?: number;
  discountFixed?: number;
  taxable?: boolean;
}

export interface EngineInput {
  currency?: string;
  items: EngineItem[];
  discountType?: 'pct' | 'fixed';
  discountValue?: number;
  discountPct?: number;
  taxPct?: number;
  taxMode?: TaxMode;
  shipping?: number;
  additionalCharges?: number;
  amountPaid?: number;
  payments?: { amount: number }[];
}

export interface EngineLineResult {
  gross: number;
  discount: number;
  net: number;
}

export interface EngineResult {
  digits: number;
  lines: EngineLineResult[];
  subtotal: number;
  itemDiscounts: number;
  discountAmount: number;
  taxableBase: number;
  taxAmount: number;
  shipping: number;
  additionalCharges: number;
  total: number;
  totalPaid: number;
  balance: number;
  paidInFull: boolean;
}

const num = (v: unknown): number => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
};
const clampPct = (v: unknown): number => Math.min(100, Math.max(0, num(v)));

export function roundHalfUp(x: number): number {
  const fixed = Number(x.toPrecision(15));
  return fixed < 0 ? -Math.round(-fixed) : Math.round(fixed);
}

export const toMinor = (major: number, digits: number): number =>
  roundHalfUp(num(major) * 10 ** digits);

export const fromMinor = (minor: number, digits: number): number => minor / 10 ** digits;

export function computeInvoice(inv: EngineInput): EngineResult {
  const digits = currencyDigits(inv.currency ?? 'USD');
  const f = 10 ** digits;

  let itemDiscounts = 0;
  let net = 0;
  let taxableNet = 0;
  const linesMinor: EngineLineResult[] = [];

  for (const it of inv.items ?? []) {
    const lineGross = roundHalfUp(num(it.qty) * toMinor(num(it.unitPrice), digits));
    const pctOff = roundHalfUp((lineGross * clampPct(it.discountPct)) / 100);
    const fixedOff = Math.min(
      Math.max(0, toMinor(num(it.discountFixed), digits)),
      lineGross - pctOff
    );
    const off = pctOff + fixedOff;
    const lineNet = lineGross - off;
    itemDiscounts += off;
    net += lineNet;
    if (it.taxable !== false) taxableNet += lineNet;
    linesMinor.push({ gross: lineGross, discount: off, net: lineNet });
  }

  const type = inv.discountType ?? 'pct';
  const dv = inv.discountValue ?? inv.discountPct ?? 0;
  const discount =
    type === 'fixed'
      ? Math.min(Math.max(0, toMinor(num(dv), digits)), net)
      : roundHalfUp((net * clampPct(dv)) / 100);

  const taxableDiscount = net > 0 ? roundHalfUp((discount * taxableNet) / net) : 0;
  const mode: TaxMode = inv.taxMode ?? 'afterDiscount';
  const taxableBase =
    mode === 'beforeDiscount' ? taxableNet : Math.max(0, taxableNet - taxableDiscount);
  const tax = roundHalfUp((taxableBase * clampPct(inv.taxPct)) / 100);

  const shipping = Math.max(0, toMinor(num(inv.shipping), digits));
  const extra = Math.max(0, toMinor(num(inv.additionalCharges), digits));
  const total = net - discount + tax + shipping + extra;

  const paid =
    Math.max(0, toMinor(num(inv.amountPaid), digits)) +
    (inv.payments ?? []).reduce((s, p) => s + toMinor(num(p.amount), digits), 0);
  const balance = Math.max(0, total - paid);

  const m = (x: number) => x / f;
  return {
    digits,
    lines: linesMinor.map((l) => ({ gross: m(l.gross), discount: m(l.discount), net: m(l.net) })),
    subtotal: m(net),
    itemDiscounts: m(itemDiscounts),
    discountAmount: m(discount),
    taxableBase: m(taxableBase),
    taxAmount: m(tax),
    shipping: m(shipping),
    additionalCharges: m(extra),
    total: m(total),
    totalPaid: m(paid),
    balance: m(balance),
    paidInFull: total > 0 && paid >= total,
  };
}
