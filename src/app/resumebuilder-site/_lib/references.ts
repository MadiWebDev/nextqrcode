/**
 * Reference sheets (Phase 11): a standalone sheet of referees that
 * matches the active resume's design tokens. The starter copies the
 * referees from the resume's OWN references section — it never
 * invents a referee — and the sheet is then edited independently.
 * Plain-text and DOCX rendering mirror the cover-letter pipeline.
 */
import { Document, Packer, Paragraph, TextRun } from 'docx';
import type { ReferenceEntry, ReferenceSheet, ResumeDoc } from './schema';
import { uid } from './defaults';

export function newReferenceSheet(resumeId: string): ReferenceSheet {
  return {
    schemaVersion: 1,
    id: uid('refsheet'),
    resumeId,
    title: 'Professional References',
    intro: '',
    referees: [],
    updatedAt: Date.now(),
  };
}

export function newReferee(): ReferenceEntry {
  return { id: uid('ref'), name: '' };
}

/** Stamp a sheet as just-modified (kept here so panels stay pure). */
export function touchReferenceSheet(sheet: ReferenceSheet): ReferenceSheet {
  return { ...sheet, updatedAt: Date.now() };
}

/** Referees already recorded on the resume (empty when none are). */
export function refereesFromResume(doc: ResumeDoc): ReferenceEntry[] {
  const section = doc.sections.find((s) => s.kind === 'references');
  return (section?.references ?? []).map((r) => ({ ...r }));
}

/**
 * Build a starter sheet from the resume. Only facts move across: the
 * candidate's headline becomes the intro's first clause, and referees
 * are the ones the user already listed on the resume.
 */
export function starterReferenceSheet(doc: ResumeDoc): ReferenceSheet {
  const sheet = newReferenceSheet(doc.id);
  sheet.referees = refereesFromResume(doc);
  const role = doc.basics.headline?.trim();
  sheet.intro = role
    ? `References for ${doc.basics.name}, ${role}. Each referee has agreed to be contacted — please let me know if you would like an introduction first.`
    : `References for ${doc.basics.name}. Each referee has agreed to be contacted — please let me know if you would like an introduction first.`;
  return sheet;
}

export function referenceSheetPlainText(sheet: ReferenceSheet, doc: ResumeDoc): string {
  const lines: string[] = [];
  lines.push(doc.basics.name);
  const contact = [doc.basics.email, doc.basics.phone, doc.basics.location].filter(Boolean).join(' · ');
  if (contact) lines.push(contact);
  lines.push('');
  lines.push(sheet.title || 'Professional References');
  if (sheet.intro) lines.push('', sheet.intro);
  for (const r of sheet.referees) {
    lines.push('');
    lines.push(r.name);
    if (r.role) lines.push(r.role);
    if (r.contact) lines.push(r.contact);
    if (r.note) lines.push(r.note);
  }
  return lines.join('\n').trimEnd();
}

export async function buildReferenceSheetDocx(sheet: ReferenceSheet, doc: ResumeDoc): Promise<Blob> {
  const paragraphs: Paragraph[] = [];
  paragraphs.push(
    new Paragraph({ children: [new TextRun({ text: doc.basics.name, bold: true, size: 28 })] })
  );
  const contact = [doc.basics.email, doc.basics.phone, doc.basics.location].filter(Boolean).join(' · ');
  if (contact) paragraphs.push(new Paragraph({ children: [new TextRun({ text: contact, size: 22 })] }));
  paragraphs.push(new Paragraph({ children: [] }));
  paragraphs.push(
    new Paragraph({
      children: [new TextRun({ text: sheet.title || 'Professional References', bold: true, size: 24 })],
    })
  );
  if (sheet.intro) {
    paragraphs.push(new Paragraph({ children: [] }));
    paragraphs.push(new Paragraph({ children: [new TextRun({ text: sheet.intro, size: 22 })] }));
  }
  for (const r of sheet.referees) {
    paragraphs.push(new Paragraph({ children: [] }));
    paragraphs.push(new Paragraph({ children: [new TextRun({ text: r.name, bold: true, size: 22 })] }));
    if (r.role) paragraphs.push(new Paragraph({ children: [new TextRun({ text: r.role, size: 22 })] }));
    if (r.contact) paragraphs.push(new Paragraph({ children: [new TextRun({ text: r.contact, size: 22 })] }));
    if (r.note)
      paragraphs.push(new Paragraph({ children: [new TextRun({ text: r.note, size: 22, italics: true })] }));
  }
  const document = new Document({
    creator: doc.basics.name,
    title: sheet.title || 'Professional References',
    sections: [{ children: paragraphs }],
  });
  return Packer.toBlob(document);
}
