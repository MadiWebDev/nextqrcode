/**
 * Typed content model for the "Everyday Tools" pages. Each tool page renders
 * a working client-side tool plus a long-form guide built from these blocks.
 */
export type Block =
  | { t: 'p'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'note'; text: string };

export interface Section {
  id: string;
  title: string;
  blocks: Block[];
}

export interface Faq {
  q: string;
  a: string;
}

export interface ToolContent {
  /** Route, e.g. "/password-generator". */
  path: string;
  name: string;
  /** <title> without the site suffix. */
  title: string;
  description: string;
  /** Short badge text shown above the H1. */
  badge: string;
  /** Schema.org applicationCategory. */
  appCategory: string;
  /** One-paragraph summary shown under the H1. */
  lead: string;
  sections: Section[];
  faqs: Faq[];
  /** Human-readable review date, e.g. "December 2026". */
  reviewed: string;
}

export const p = (text: string): Block => ({ t: 'p', text });
export const ul = (...items: string[]): Block => ({ t: 'ul', items });
export const ol = (...items: string[]): Block => ({ t: 'ol', items });
export const note = (text: string): Block => ({ t: 'note', text });
export const table = (head: string[], ...rows: string[][]): Block => ({ t: 'table', head, rows });
