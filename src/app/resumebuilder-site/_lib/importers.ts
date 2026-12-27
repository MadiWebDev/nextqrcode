import JSZip from 'jszip';
import type { ResumeDoc, Section } from './schema';
import { rt } from './schema';
import { makeSection, newResumeDoc, uid } from './defaults';

export interface ImportResult {
  doc: ResumeDoc;
  warnings: string[];
  source: string;
}

/**
 * Import limits (M2): every entry point checks size BEFORE reading the
 * file into memory and verifies the content signature (magic bytes),
 * not just the extension — a renamed 500 MB archive must fail fast
 * with a plain message, not hang or OOM the tab. ZIP-based formats
 * (DOCX, LinkedIn) also cap entry count and total uncompressed size
 * so a zip bomb cannot expand unboundedly in the parser.
 */
export const IMPORT_LIMITS = {
  pdfBytes: 15 * 1024 * 1024,
  docxBytes: 10 * 1024 * 1024,
  zipBytes: 25 * 1024 * 1024,
  jsonBytes: 5 * 1024 * 1024,
  pdfPages: 50,
  textChars: 1_000_000,
  zipEntries: 2_000,
  zipUncompressedBytes: 100 * 1024 * 1024,
  csvChars: 10 * 1024 * 1024,
  jsonArrayItems: 200,
} as const;

const mb = (n: number) => `${Math.round(n / (1024 * 1024))} MB`;

function assertSize(file: File, max: number, label: string): void {
  if (file.size > max) {
    throw new Error(
      `That ${label} is ${mb(file.size)} — larger than the ${mb(max)} import limit. ` +
        'Export a smaller copy and try again.'
    );
  }
  if (file.size === 0) throw new Error(`That ${label} is empty.`);
}

async function headBytes(file: File, n = 8): Promise<Uint8Array> {
  return new Uint8Array(await file.slice(0, n).arrayBuffer());
}

const startsWith = (bytes: Uint8Array, sig: number[]) => sig.every((b, i) => bytes[i] === b);

/** Content-signature check, exported for tests. */
export function sniffImportKind(bytes: Uint8Array): 'pdf' | 'zip' | 'json' | null {
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) return 'pdf'; // %PDF-
  // ZIP local-file header (DOCX and LinkedIn exports are both ZIPs).
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) return 'zip';
  const first = new TextDecoder().decode(bytes).trimStart().charAt(0);
  if (first === '{' || first === '[') return 'json';
  return null;
}

async function assertKind(file: File, want: 'pdf' | 'zip' | 'json', label: string): Promise<void> {
  const kind = sniffImportKind(await headBytes(file));
  if (kind !== want) {
    throw new Error(
      `That file is named like a ${label} but its contents are not one ` +
        '(checked by content, not by name). Choose the original exported file.'
    );
  }
}

/** Cap a ZIP's entry count + declared uncompressed size before parsing. */
export function assertZipWithinLimits(zip: JSZip, label: string): void {
  const entries = Object.values(zip.files);
  if (entries.length > IMPORT_LIMITS.zipEntries) {
    throw new Error(
      `That ${label} contains ${entries.length} files — more than the ${IMPORT_LIMITS.zipEntries} import limit.`
    );
  }
  let total = 0;
  for (const entry of entries) {
    // JSZip exposes the central-directory uncompressed size here.
    const size = (entry as unknown as { _data?: { uncompressedSize?: number } })._data
      ?.uncompressedSize;
    if (typeof size === 'number') total += size;
  }
  if (total > IMPORT_LIMITS.zipUncompressedBytes) {
    throw new Error(
      `That ${label} expands to ${mb(total)} — larger than the ${mb(IMPORT_LIMITS.zipUncompressedBytes)} import limit.`
    );
  }
}

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.]+/;
const PHONE_RE = /\+?[\d][\d\s().-]{6,}\d/;
const DATE_RANGE_RE =
  /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})\s*(?:–|-|—|to)\s*(Present|Current|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})/i;

const MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

function parseDate(text: string): { y: number; m?: number } | undefined {
  const t = text.trim();
  const yearOnly = t.match(/^(\d{4})$/);
  if (yearOnly) return { y: Number(yearOnly[1]) };
  const slash = t.match(/^(\d{1,2})\/(\d{4})$/);
  if (slash) return { y: Number(slash[2]), m: Number(slash[1]) };
  const named = t.match(/^([A-Za-z]+)\.?\s+(\d{4})$/);
  if (named) {
    const m = MONTHS[named[1].slice(0, 3).toLowerCase()];
    if (m) return { y: Number(named[2]), m };
  }
  return undefined;
}

const HEADINGS: Array<{ kind: Section['kind']; patterns: RegExp }> = [
  { kind: 'summary', patterns: /^(professional\s+)?summary|profile|about(\s+me)?|objective/i },
  {
    kind: 'experience',
    patterns: /^(work\s+|professional\s+)?experience|employment(\s+history)?|career\s+history/i,
  },
  { kind: 'education', patterns: /^education|academic/i },
  { kind: 'skills', patterns: /^(technical\s+)?skills|competencies|expertise/i },
  { kind: 'projects', patterns: /^projects/i },
  { kind: 'certifications', patterns: /^certifications?|licen[cs]es?/i },
  { kind: 'languages', patterns: /^languages/i },
  { kind: 'awards', patterns: /^awards|honou?rs/i },
];

export function parseResumeText(text: string, source: string): ImportResult {
  if (text.length > IMPORT_LIMITS.textChars) {
    text = text.slice(0, IMPORT_LIMITS.textChars);
  }
  const warnings: string[] = [
    'Imported resumes are a starting draft: check every date, title and bullet against the original before using it.',
  ];
  if (text.length >= IMPORT_LIMITS.textChars) {
    warnings.push('The document was very long, so only its first part was imported.');
  }
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const doc = newResumeDoc({ title: 'Imported resume' });
  const email = text.match(EMAIL_RE)?.[0];
  if (email) doc.basics.email = email;
  const phone = text.match(PHONE_RE)?.[0];
  if (phone) doc.basics.phone = phone.trim();

  const chunks: Array<{ kind: Section['kind'] | 'header'; lines: string[] }> = [
    { kind: 'header', lines: [] },
  ];
  for (const line of lines) {
    if (!line) continue;
    const heading = HEADINGS.find((h) => h.patterns.test(line) && line.length < 42);
    if (heading) chunks.push({ kind: heading.kind, lines: [] });
    else chunks[chunks.length - 1].lines.push(line);
  }

  const headerLines = chunks[0].lines.filter((l) => l !== email && l !== phone?.trim());
  if (headerLines[0]) doc.basics.name = headerLines[0];
  if (headerLines[1] && headerLines[1].length < 90) doc.basics.headline = headerLines[1];
  if (!doc.basics.name)
    warnings.push('Could not find a name — the first line of the document was expected to be one.');

  const sections: Section[] = [];
  for (const chunk of chunks.slice(1)) {
    if (chunk.lines.length === 0) continue;
    if (chunk.kind === 'summary') {
      const s = makeSection('summary');
      s.text = [rt.p(chunk.lines.join(' '))];
      sections.push(s);
    } else if (chunk.kind === 'experience' || chunk.kind === 'education') {
      const s = makeSection(chunk.kind);
      let current: { head: string[]; bullets: string[]; dates?: RegExpMatchArray } | null = null;
      const flush = () => {
        if (!current || current.head.length === 0) return;
        const [title, org] = current.head[0].split(/\s+[-–—|@]\s+/);
        const start = current.dates ? parseDate(current.dates[1]) : undefined;
        const endRaw = current.dates?.[2] ?? '';
        const isCurrent = /present|current/i.test(endRaw);
        const end = isCurrent ? undefined : parseDate(endRaw);
        if (chunk.kind === 'experience') {
          s.experience = [
            ...(s.experience ?? []),
            {
              id: uid('exp'),
              role: title?.trim() ?? '',
              organization: (org ?? current.head[1] ?? '').trim(),
              start,
              end,
              current: isCurrent,
              bullets: current.bullets.length ? [rt.bullets(current.bullets)] : [],
            },
          ];
        } else {
          s.education = [
            ...(s.education ?? []),
            {
              id: uid('edu'),
              institution: title?.trim() ?? '',
              studyType: (org ?? '').trim(),
              area: '',
              start,
              end,
              bullets: [],
            },
          ];
        }
      };
      for (const line of chunk.lines) {
        const dates = line.match(DATE_RANGE_RE);
        const isBullet = /^[•\-*·]/.test(line);
        if (dates && !isBullet) {
          flush();
          current = {
            head: [line.replace(DATE_RANGE_RE, '').trim()].filter(Boolean),
            bullets: [],
            dates,
          };
        } else if (isBullet) {
          if (!current) current = { head: [], bullets: [] };
          current.bullets.push(line.replace(/^[•\-*·]\s*/, ''));
        } else if (current && current.head.length < 2 && current.bullets.length === 0) {
          current.head.push(line);
        } else if (!current) {
          current = { head: [line], bullets: [] };
        } else {
          current.bullets.push(line);
        }
      }
      flush();
      if ((s.experience?.length ?? 0) + (s.education?.length ?? 0) > 0) sections.push(s);
      else
        warnings.push(
          `The ${chunk.kind} section was found but no entries could be separated — it was skipped.`
        );
    } else if (chunk.kind === 'skills') {
      const s = makeSection('skills');
      const names = chunk.lines
        .flatMap((l) => l.split(/[•·,|]/))
        .map((x) => x.trim())
        .filter((x) => x.length > 1 && x.length < 48);
      s.skillGroups = [
        { id: uid('grp'), name: 'Skills', skills: names.map((name) => ({ id: uid('sk'), name })) },
      ];
      if (names.length) sections.push(s);
    } else {
      const s = makeSection('custom');
      s.title = chunk.lines[0] ? chunk.kind : s.title;
      s.customType = 'text';
      s.text = [rt.p(chunk.lines.join(' '))];
      sections.push(s);
    }
  }
  if (sections.length) doc.sections = sections;
  else
    warnings.push(
      'No recognisable sections were found. The document may use unusual headings or be a scanned image (image-only PDFs carry no text to import).'
    );
  return { doc, warnings, source };
}

export async function importPdf(file: File): Promise<ImportResult> {
  assertSize(file, IMPORT_LIMITS.pdfBytes, 'PDF');
  await assertKind(file, 'pdf', 'PDF');
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();
  const data = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data }).promise;
  if (pdf.numPages > IMPORT_LIMITS.pdfPages) {
    throw new Error(
      `That PDF has ${pdf.numPages} pages — more than the ${IMPORT_LIMITS.pdfPages}-page import limit. ` +
        'Import the resume pages only.'
    );
  }
  const pageTexts: string[] = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const rows = new Map<number, Array<{ x: number; str: string }>>();
    for (const item of content.items) {
      if (!('str' in item)) continue;
      const y = Math.round(item.transform[5]);
      const row = rows.get(y) ?? [];
      row.push({ x: item.transform[4], str: item.str });
      rows.set(y, row);
    }
    const lines = [...rows.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([, items]) =>
        items
          .sort((a, b) => a.x - b.x)
          .map((i) => i.str)
          .join(' ')
      );
    pageTexts.push(lines.join('\n'));
  }
  const result = parseResumeText(pageTexts.join('\n'), 'PDF');
  if (!pageTexts.join('').trim()) {
    result.warnings.push(
      'This PDF contains no extractable text — it is probably a scanned image. Type the content or use a text-based PDF.'
    );
  }
  return result;
}

export async function importDocx(file: File): Promise<ImportResult> {
  assertSize(file, IMPORT_LIMITS.docxBytes, 'DOCX');
  await assertKind(file, 'zip', 'DOCX');
  const buffer = await file.arrayBuffer();
  // Validate the container before mammoth expands it.
  const zip = await JSZip.loadAsync(buffer);
  assertZipWithinLimits(zip, 'DOCX');
  if (!zip.file('word/document.xml')) {
    throw new Error('That ZIP is not a Word document (no word/document.xml inside).');
  }
  const mammoth = await import('mammoth');
  // mammoth's browser build takes { arrayBuffer }; its Node build
  // (tests/SSR) only accepts { buffer }.
  const input =
    typeof Buffer !== 'undefined' ? { buffer: Buffer.from(buffer) } : { arrayBuffer: buffer };
  const { value } = await mammoth.extractRawText(input);
  return parseResumeText(value, 'DOCX');
}

export function importJsonResume(json: unknown): ImportResult {
  const warnings: string[] = [];
  const capped = <T>(arr: T[] | undefined, label: string): T[] => {
    if (!Array.isArray(arr)) return [];
    if (arr.length > IMPORT_LIMITS.jsonArrayItems) {
      warnings.push(
        `The ${label} list had ${arr.length} entries; only the first ${IMPORT_LIMITS.jsonArrayItems} were imported.`
      );
      return arr.slice(0, IMPORT_LIMITS.jsonArrayItems);
    }
    return arr;
  };
  const data = json as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const doc = newResumeDoc({ title: 'Imported resume (JSON Resume)' });
  const basics = data.basics ?? {};
  doc.basics.name = basics.name ?? '';
  doc.basics.headline = basics.label ?? '';
  doc.basics.email = basics.email ?? '';
  doc.basics.phone = basics.phone ?? '';
  doc.basics.website = basics.url ?? '';
  doc.basics.location = [basics.location?.city, basics.location?.countryCode]
    .filter(Boolean)
    .join(', ');
  doc.basics.links = capped<Record<string, unknown>>(basics.profiles, 'profiles').map(
    (p: Record<string, unknown>) => ({
      id: uid('link'),
      label: (p.network as string) ?? 'Profile',
      url: (p.url as string) ?? '',
    })
  );
  const sections: Section[] = [];
  if (basics.summary) {
    const s = makeSection('summary');
    s.text = [rt.p(basics.summary)];
    sections.push(s);
  }
  if (Array.isArray(data.work) && data.work.length) {
    const s = makeSection('experience');
    s.experience = capped<Record<string, unknown>>(data.work, 'work').map(
      (w: Record<string, unknown>) => ({
        id: uid('exp'),
        role: (w.position as string) ?? '',
        organization: (w.name as string) ?? '',
        location: w.location as string | undefined,
        start: w.startDate
          ? (parseDate((w.startDate as string).slice(0, 7).replace('-', '/')) ??
            parseDate((w.startDate as string).slice(0, 4)))
          : undefined,
        end: w.endDate ? parseDate((w.endDate as string).slice(0, 4)) : undefined,
        current: !w.endDate,
        bullets: [
          rt.bullets([
            ...((w.highlights as string[]) ?? []),
            ...((w.summary as string) ? [w.summary as string] : []),
          ]),
        ],
      })
    );
    sections.push(s);
  }
  if (Array.isArray(data.education) && data.education.length) {
    const s = makeSection('education');
    s.education = capped<Record<string, unknown>>(data.education, 'education').map(
      (e: Record<string, unknown>) => ({
        id: uid('edu'),
        institution: (e.institution as string) ?? '',
        area: (e.area as string) ?? '',
        studyType: (e.studyType as string) ?? '',
        start: e.startDate ? parseDate((e.startDate as string).slice(0, 4)) : undefined,
        end: e.endDate ? parseDate((e.endDate as string).slice(0, 4)) : undefined,
        score: e.score as string | undefined,
        bullets: [],
      })
    );
    sections.push(s);
  }
  if (Array.isArray(data.skills) && data.skills.length) {
    const s = makeSection('skills');
    s.skillGroups = capped<Record<string, unknown>>(data.skills, 'skills').map(
      (g: Record<string, unknown>) => ({
        id: uid('grp'),
        name: (g.name as string) ?? 'Skills',
        skills: ((g.keywords as string[]) ?? []).map((name: string) => ({ id: uid('sk'), name })),
      })
    );
    sections.push(s);
  }
  if (sections.length) doc.sections = sections;
  else
    warnings.push(
      'This JSON did not contain the usual JSON Resume sections (basics, work, education, skills).'
    );
  return { doc, warnings, source: 'JSON Resume' };
}

function parseCsv(text: string): Array<Record<string, string>> {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') inQuotes = false;
      else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.some((c) => c.trim())) rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field || row.length) {
    row.push(field);
    if (row.some((c) => c.trim())) rows.push(row);
  }
  const [header, ...body] = rows;
  if (!header) return [];
  return body.map((cells) =>
    Object.fromEntries(header.map((h, i) => [h.trim(), (cells[i] ?? '').trim()]))
  );
}

export async function importLinkedInZip(file: File): Promise<ImportResult> {
  assertSize(file, IMPORT_LIMITS.zipBytes, 'ZIP');
  await assertKind(file, 'zip', 'ZIP');
  const warnings: string[] = [
    'LinkedIn exports vary by account and year; check the imported draft carefully.',
  ];
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  assertZipWithinLimits(zip, 'ZIP');
  const read = async (name: string) => {
    const entry = Object.keys(zip.files).find((k) => k.toLowerCase().endsWith(name.toLowerCase()));
    if (!entry) return null;
    const text = await zip.files[entry].async('text');
    if (text.length > IMPORT_LIMITS.csvChars) {
      throw new Error(`The ${name} inside that ZIP is too large to import safely.`);
    }
    return text;
  };
  const doc = newResumeDoc({ title: 'Imported from LinkedIn' });
  const sections: Section[] = [];
  let profileRow: Record<string, string> = {};
  const profileCsv = await read('Profile.csv');
  if (profileCsv) {
    const profile = parseCsv(profileCsv)[0] ?? {};
    profileRow = profile;
    doc.basics.name = [profile['First Name'], profile['Last Name']].filter(Boolean).join(' ');
    doc.basics.headline = profile['Headline'] ?? '';
    doc.basics.location = profile['Geo Location'] ?? '';
    if (profile['Summary']) {
      const s = makeSection('summary');
      s.text = [rt.p(profile['Summary'])];
      sections.push(s);
    }
  } else warnings.push('No Profile.csv found in the ZIP — name and summary could not be imported.');
  // Websites live on Profile.csv, wrapped in brackets ("[https://…]").
  const websites = (profileRow['Websites'] ?? '')
    .split(/[\s,]+/)
    .map((w) => w.replace(/^\[/, '').replace(/\]$/, '').trim())
    .filter((w) => w.includes('.'));
  if (websites.length) {
    doc.basics.website = websites[0];
    doc.basics.links = websites.map((url) => {
      let label = 'Website';
      try {
        label = new URL(url.includes('://') ? url : `https://${url}`).hostname.replace(/^www\./, '');
      } catch {
        label = 'Website';
      }
      return { id: uid('link'), label, url };
    });
  }
  // Contact details are separate files in a LinkedIn export —
  // Profile.csv itself carries no email address or phone number.
  const emailsCsv = await read('Email Addresses.csv');
  if (emailsCsv) {
    const rows = parseCsv(emailsCsv);
    const primary = rows.find((r) => /primary/i.test(r['Type'] ?? '')) ?? rows[0];
    const email = (primary?.['Email Address'] ?? '').trim();
    if (email) doc.basics.email = email;
  }
  const phonesCsv = (await read('PhoneNumbers.csv')) ?? (await read('Phone Numbers.csv'));
  if (phonesCsv) {
    const rows = parseCsv(phonesCsv);
    const number = rows.map((r) => (r['Number'] ?? '').trim()).find(Boolean);
    if (number) doc.basics.phone = number;
  }
  const positionsCsv = await read('Positions.csv');
  if (positionsCsv) {
    const rows = parseCsv(positionsCsv);
    if (rows.length) {
      const s = makeSection('experience');
      s.experience = rows.map((r) => ({
        id: uid('exp'),
        role: r['Title'] ?? '',
        organization: r['Company Name'] ?? '',
        location: r['Location'],
        start: r['Started On'] ? parseDate(r['Started On']) : undefined,
        end: r['Finished On'] ? parseDate(r['Finished On']) : undefined,
        current: !r['Finished On'],
        bullets: r['Description'] ? [rt.p(r['Description'])] : [],
      }));
      sections.push(s);
    }
  }
  const educationCsv = await read('Education.csv');
  if (educationCsv) {
    const rows = parseCsv(educationCsv);
    if (rows.length) {
      const s = makeSection('education');
      s.education = rows.map((r) => ({
        id: uid('edu'),
        institution: r['School Name'] ?? '',
        area: r['Field of Study'] ?? '',
        studyType: r['Degree Name'] ?? '',
        start: r['Start Date'] ? parseDate(r['Start Date']) : undefined,
        end: r['End Date'] ? parseDate(r['End Date']) : undefined,
        bullets: [],
      }));
      sections.push(s);
    }
  }
  const skillsCsv = await read('Skills.csv');
  if (skillsCsv) {
    const rows = parseCsv(skillsCsv);
    if (rows.length) {
      const s = makeSection('skills');
      s.skillGroups = [
        {
          id: uid('grp'),
          name: 'Skills',
          skills: rows.map((r) => ({ id: uid('sk'), name: r['Name'] ?? '' })).filter((x) => x.name),
        },
      ];
      sections.push(s);
    }
  }
  const certsCsv = await read('Certifications.csv');
  if (certsCsv) {
    const rows = parseCsv(certsCsv);
    if (rows.length) {
      const s = makeSection('certifications');
      s.certifications = rows
        .map((r) => ({
          id: uid('cert'),
          name: r['Name'] ?? '',
          issuer: r['Authority'] ?? '',
          date: r['Started On'] ? parseDate(r['Started On']) : undefined,
          expiry: r['Finished On'] ? parseDate(r['Finished On']) : undefined,
          credentialId: r['License Number'] || undefined,
          url: r['Url'] || undefined,
        }))
        .filter((c) => c.name);
      if (s.certifications.length) sections.push(s);
    }
  }
  const languagesCsv = await read('Languages.csv');
  if (languagesCsv) {
    const rows = parseCsv(languagesCsv);
    if (rows.length) {
      const s = makeSection('languages');
      s.languages = rows
        .map((r) => ({
          id: uid('lang'),
          language: r['Name'] ?? '',
          fluency: r['Proficiency'] || undefined,
        }))
        .filter((l) => l.language);
      if (s.languages.length) sections.push(s);
    }
  }
  const coursesCsv = await read('Courses.csv');
  if (coursesCsv) {
    const rows = parseCsv(coursesCsv);
    if (rows.length) {
      const s = makeSection('courses');
      s.entries = rows
        .map((r) => ({
          id: uid('entry'),
          title: r['Name'] ?? '',
          organization: r['Author'] || undefined,
          bullets: [],
        }))
        .filter((e) => e.title);
      if (s.entries.length) sections.push(s);
    }
  }
  const projectsCsv = await read('Projects.csv');
  if (projectsCsv) {
    const rows = parseCsv(projectsCsv);
    if (rows.length) {
      const s = makeSection('projects');
      s.projects = rows
        .map((r) => ({
          id: uid('proj'),
          name: r['Title'] ?? '',
          url: r['Url'] || undefined,
          description: r['Description'] ? [rt.p(r['Description'])] : [],
          stack: [],
          start: r['Started On'] ? parseDate(r['Started On']) : undefined,
          end: r['Finished On'] ? parseDate(r['Finished On']) : undefined,
        }))
        .filter((p) => p.name);
      if (s.projects.length) sections.push(s);
    }
  }
  if (
    ![
      profileCsv,
      positionsCsv,
      educationCsv,
      skillsCsv,
      emailsCsv,
      phonesCsv,
      certsCsv,
      languagesCsv,
      coursesCsv,
      projectsCsv,
    ].some(Boolean)
  ) {
    warnings.push(
      'No recognised LinkedIn CSV files were found in this ZIP. In LinkedIn, open Settings → Data privacy → “Get a copy of your data” and request the full archive, then import that ZIP.'
    );
  }
  if (sections.length) doc.sections = sections;
  return { doc, warnings, source: 'LinkedIn export' };
}

export async function importFile(file: File): Promise<ImportResult> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf')) return importPdf(file);
  if (name.endsWith('.docx')) return importDocx(file);
  if (name.endsWith('.zip')) return importLinkedInZip(file);
  if (name.endsWith('.json')) {
    assertSize(file, IMPORT_LIMITS.jsonBytes, 'JSON file');
    await assertKind(file, 'json', 'JSON file');
    const parsed: unknown = JSON.parse(await file.text());
    if (
      parsed &&
      typeof parsed === 'object' &&
      'basics' in (parsed as object) &&
      'sections' in (parsed as object)
    ) {
      const { ResumeDocSchema } = await import('./schema');
      const doc = ResumeDocSchema.parse(parsed);
      if (doc.sections.length > 100) {
        throw new Error('That resume JSON has more than 100 sections and cannot be imported.');
      }
      return {
        doc: {
          ...doc,
          id: uid('resume'),
          meta: { ...doc.meta, title: `${doc.meta.title} (imported)` },
        },
        warnings: [],
        source: 'Resume JSON',
      };
    }
    return importJsonResume(parsed);
  }
  throw new Error(
    'Unsupported file type. Supported files: PDF, DOCX, JSON (JSON Resume) and LinkedIn export ZIPs.'
  );
}
