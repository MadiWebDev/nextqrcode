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
  path: string;
  name: string;
  title: string;
  description: string;
  badge: string;
  appCategory: string;
  lead: string;
  sections: Section[];
  faqs: Faq[];
  reviewed: string;
}

export const p = (text: string): Block => ({ t: 'p', text });
export const ul = (...items: string[]): Block => ({ t: 'ul', items });
export const ol = (...items: string[]): Block => ({ t: 'ol', items });
export const note = (text: string): Block => ({ t: 'note', text });
export const table = (head: string[], ...rows: string[][]): Block => ({ t: 'table', head, rows });
