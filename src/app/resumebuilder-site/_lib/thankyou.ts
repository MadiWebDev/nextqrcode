/**
 * Thank-you letters (Phase 11): a post-interview letter scaffolded
 * from the resume's own facts (current role, strongest recent
 * experience, top skills) with [bracketed] prompts for the parts only
 * the candidate can know — what was actually discussed. Same honesty
 * rule as cover letters: tones change framing, never facts.
 * Plain-text and DOCX rendering mirror the cover-letter pipeline.
 */
import { Document, Packer, Paragraph, TextRun } from 'docx';
import type { ResumeDoc, ThankYouLetter } from './schema';
import { rt } from './schema';
import { uid } from './defaults';
import type { LetterTone } from './coverletter';

export function newThankYouLetter(resumeId: string): ThankYouLetter {
  return {
    schemaVersion: 1,
    id: uid('thanks'),
    resumeId,
    recipient: '',
    subject: '',
    body: [],
    updatedAt: Date.now(),
  };
}

export function thankYouPlainText(letter: ThankYouLetter, doc: ResumeDoc): string {
  const lines: string[] = [];
  lines.push(doc.basics.name);
  const contact = [doc.basics.email, doc.basics.phone, doc.basics.location].filter(Boolean).join(' · ');
  if (contact) lines.push(contact);
  lines.push('');
  if (letter.recipient) lines.push(letter.recipient);
  if (letter.subject) lines.push(`Re: ${letter.subject}`);
  lines.push('');
  for (const block of letter.body) lines.push(rt.plain([block]), '');
  return lines.join('\n').trimEnd();
}

export function starterThankYou(
  doc: ResumeDoc,
  opts: { company: string; role: string; interviewer?: string; tone: LetterTone }
): ThankYouLetter {
  const letter = newThankYouLetter(doc.id);
  letter.recipient = opts.interviewer?.trim() || 'Hiring Manager';
  letter.subject = `Thank you — ${opts.role}${opts.company ? ` at ${opts.company}` : ''}`;
  const exp = doc.sections.find((s) => s.kind === 'experience')?.experience?.[0];
  const skills =
    doc.sections
      .find((s) => s.kind === 'skills')
      ?.skillGroups?.flatMap((g) => g.skills.map((sk) => sk.name))
      .slice(0, 3) ?? [];
  const greeting = opts.tone === 'warm' ? `Hello ${letter.recipient},` : `Dear ${letter.recipient},`;
  const thanks =
    opts.tone === 'formal'
      ? `Thank you for taking the time to speak with me about the ${opts.role} position${opts.company ? ` at ${opts.company}` : ''}. I appreciated the chance to learn more about the role and the team.`
      : opts.tone === 'warm'
        ? `Thank you for a genuinely enjoyable conversation about the ${opts.role} role${opts.company ? ` at ${opts.company}` : ''} — I left it even more interested than when I arrived.`
        : `Thank you for interviewing me for the ${opts.role} role${opts.company ? ` at ${opts.company}` : ''}. The conversation confirmed this is exactly the kind of work I do best.`;
  const specific =
    '[Add one specific thing from the conversation here — a project they described, a challenge they mentioned, a question that made you think. One real detail is worth more than a paragraph of general thanks.]';
  const fit = exp
    ? `Our discussion about [the part of the role you talked about most] connects directly with my work as ${exp.role} at ${exp.organization}${skills.length ? `, where I use ${skills.join(', ')} every day` : ''}. [Add one sentence linking a result from that role to something this team needs.]`
    : `The role connects directly with my experience in ${skills.length ? skills.join(', ') : '[your most relevant skills]'}. [Add one sentence linking a result you have achieved to something this team needs.]`;
  const closingLine =
    opts.tone === 'formal'
      ? 'I remain very interested in the position and would welcome any next steps. Thank you again for your consideration.'
      : opts.tone === 'warm'
        ? 'I would love to join the team — please let me know if there is anything else I can share that would help.'
        : 'I am confident I can [the specific outcome this role exists for] for your team, and I look forward to the next step.';
  const signoff =
    opts.tone === 'formal' ? 'Yours sincerely,' : opts.tone === 'warm' ? 'Warm regards,' : 'Best regards,';
  letter.body = [
    rt.p(greeting),
    rt.p(thanks),
    rt.p(specific),
    rt.p(fit),
    rt.p(closingLine),
    rt.p(signoff),
    rt.p(doc.basics.name),
  ];
  return letter;
}

export async function buildThankYouDocx(letter: ThankYouLetter, doc: ResumeDoc): Promise<Blob> {
  const paragraphs = thankYouPlainText(letter, doc)
    .split('\n')
    .map((line, i) =>
      line.trim() === ''
        ? new Paragraph({ children: [] })
        : new Paragraph({
            children: [new TextRun({ text: line, bold: i === 0, size: i === 0 ? 28 : 22 })],
          })
    );
  const document = new Document({
    creator: doc.basics.name,
    title: letter.subject || 'Thank-you letter',
    sections: [{ children: paragraphs }],
  });
  return Packer.toBlob(document);
}
