import { describe, it, expect } from 'vitest';
import JSZip from 'jszip';
import { newResumeDoc, makeSection } from '../defaults';
import { rt, toJsonResume, type ResumeDoc, type Section } from '../schema';
import { loadTemplate } from '../templates/registry';
import { buildBlocks } from '../templates/build-blocks';
import { paginate, usableHeight } from '../templates/types';
import { flattenBlocks, toPlainText, toMarkdown, toStandaloneHtml } from '../exports/text';
import { buildDocx } from '../exports/docx';
import {
  importFile,
  importDocx,
  importJsonResume,
  sniffImportKind,
  assertZipWithinLimits,
  IMPORT_LIMITS,
} from '../importers';
import { parseBackup, decryptBackup, BACKUP_FORMAT, ENCRYPTED_FORMAT } from '../backup';

/** A resume with a sentinel in every user-entered field. */
function fullDoc(): ResumeDoc {
  const doc = newResumeDoc({ title: 'Full' });
  doc.basics = {
    name: 'Zoë Ñoño',
    headline: 'HeadlineSentinel',
    email: 'zoe@example.com',
    phone: '+92 300 1234567',
    location: 'LahoreSentinel',
    website: 'https://example.com/zoe',
    links: [{ id: 'l1', label: 'GitHubSentinel', url: 'https://github.example/zoe' }],
  };
  doc.sensitive = {
    dateOfBirth: { value: '1990-04-02', include: true },
    nationality: { value: 'NationalitySentinel', include: true },
    visaStatus: { value: 'HiddenSentinel', include: false },
  };
  const sec = (kind: Section['kind'], patch: Partial<Section>): Section => ({
    ...makeSection(kind),
    ...patch,
  });
  doc.sections = [
    sec('summary', { text: [rt.p('SummarySentinel text')] }),
    sec('experience', {
      experience: [
        {
          id: 'e1',
          role: 'RoleSentinel',
          organization: 'OrgSentinel',
          location: 'ExpLocationSentinel',
          start: { y: 2020, m: 1 },
          current: true,
          bullets: [rt.p('ExpParagraphSentinel'), rt.bullets(['ExpBulletSentinel'])],
          extras: { registrationNumber: 'REG-123-Sentinel' },
        },
      ],
    }),
    sec('education', {
      education: [
        {
          id: 'ed1',
          institution: 'UniSentinel',
          area: 'AreaSentinel',
          studyType: 'BScSentinel',
          location: 'EduLocationSentinel',
          start: { y: 2012 },
          end: { y: 2016 },
          score: 'ScoreSentinel',
          bullets: [rt.bullets(['EduBulletSentinel'])],
          extras: { thesisTitle: 'ThesisSentinel' },
        },
      ],
    }),
    sec('skills', {
      skillGroups: [
        {
          id: 'g1',
          name: 'GroupSentinel',
          skills: [{ id: 's1', name: 'SkillSentinel', level: 4 }],
        },
      ],
    }),
    sec('projects', {
      projects: [
        {
          id: 'p1',
          name: 'ProjectSentinel',
          url: 'https://project.example/sentinel',
          stack: ['StackSentinel'],
          start: { y: 2022, m: 3 },
          end: { y: 2023, m: 4 },
          description: [rt.p('ProjectDescSentinel')],
          extras: { portfolioUrl: 'PortfolioSentinel' },
        },
      ],
    }),
    sec('certifications', {
      certifications: [
        {
          id: 'c1',
          name: 'CertSentinel',
          issuer: 'IssuerSentinel',
          credentialId: 'CRED-Sentinel',
          url: 'https://verify.example/sentinel',
          date: { y: 2021, m: 6 },
          expiry: { y: 2027, m: 6 },
        },
      ],
    }),
    sec('awards', {
      awards: [
        {
          id: 'a1',
          title: 'AwardSentinel',
          awarder: 'AwarderSentinel',
          date: { y: 2019, m: 9 },
          summary: 'AwardSummarySentinel',
        },
      ],
    }),
    sec('languages', {
      languages: [{ id: 'la1', language: 'LangSentinel', fluency: 'FluencySentinel', level: 5 }],
    }),
    sec('publications', {
      publications: [
        {
          id: 'pu1',
          title: 'PubSentinel',
          publisher: 'PublisherSentinel',
          date: { y: 2018, m: 2 },
          url: 'https://pub.example/sentinel',
          summary: 'PubSummarySentinel',
        },
      ],
    }),
    sec('volunteering', {
      entries: [
        {
          id: 'v1',
          title: 'VolTitleSentinel',
          organization: 'VolOrgSentinel',
          location: 'VolLocationSentinel',
          start: { y: 2015 },
          end: { y: 2017 },
          summary: 'VolSummarySentinel',
          bullets: [rt.bullets(['VolBulletSentinel'])],
          extras: { impact: 'VolImpactSentinel' },
        },
      ],
    }),
    sec('interests', { tags: ['InterestSentinel'] }),
    sec('references', {
      referencesMode: 'list',
      references: [
        {
          id: 'r1',
          name: 'RefNameSentinel',
          role: 'RefRoleSentinel',
          contact: 'ref@example.com',
          note: 'RefNoteSentinel',
        },
      ],
    }),
    sec('custom', {
      customType: 'table',
      table: [['CellASentinel', 'CellBSentinel']],
    }),
  ];
  return doc;
}

const SENTINELS = [
  'HeadlineSentinel',
  'LahoreSentinel',
  'GitHubSentinel',
  'Date of birth: 1990-04-02',
  'Nationality: NationalitySentinel',
  'SummarySentinel',
  'RoleSentinel',
  'OrgSentinel',
  'ExpLocationSentinel',
  'ExpParagraphSentinel',
  'ExpBulletSentinel',
  'Registration number: REG-123-Sentinel',
  'UniSentinel',
  'AreaSentinel',
  'ScoreSentinel',
  'EduBulletSentinel',
  'Thesis title: ThesisSentinel',
  'GroupSentinel',
  'SkillSentinel (4/5)',
  'ProjectSentinel',
  'https://project.example/sentinel',
  'StackSentinel',
  'Mar 2022',
  'Apr 2023',
  'ProjectDescSentinel',
  'Portfolio URL: PortfolioSentinel',
  'CertSentinel',
  'IssuerSentinel',
  'CRED-Sentinel',
  'Issued Jun 2021',
  'Expires Jun 2027',
  'https://verify.example/sentinel',
  'AwardSentinel',
  'AwarderSentinel',
  'Sep 2019',
  'AwardSummarySentinel',
  'LangSentinel',
  'FluencySentinel',
  '5/5',
  'PubSentinel',
  'PublisherSentinel',
  'Feb 2018',
  'https://pub.example/sentinel',
  'PubSummarySentinel',
  'VolTitleSentinel',
  'VolOrgSentinel',
  'VolSummarySentinel',
  'VolBulletSentinel',
  'VolImpactSentinel',
  'InterestSentinel',
  'RefNameSentinel',
  'RefRoleSentinel',
  'ref@example.com',
  'RefNoteSentinel',
  'CellASentinel',
  'CellBSentinel',
];

describe('M2: no entered field is dropped from outputs', () => {
  it('TXT, Markdown and HTML carry every entered field', async () => {
    const template = await loadTemplate('universal-minimal');
    const doc = fullDoc();
    for (const out of [
      toPlainText(doc, template),
      toMarkdown(doc, template),
      toStandaloneHtml(doc, template),
    ]) {
      for (const s of SENTINELS) expect(out, s).toContain(s);
      // Excluded sensitive values stay excluded everywhere.
      expect(out).not.toContain('HiddenSentinel');
    }
  });

  it('DOCX carries every entered field', async () => {
    const template = await loadTemplate('universal-minimal');
    const blob = await buildDocx(fullDoc(), template);
    const zip = await JSZip.loadAsync(await blob.arrayBuffer());
    const xml = await zip.file('word/document.xml')!.async('text');
    for (const s of SENTINELS) expect(xml, s).toContain(s);
    expect(xml).not.toContain('HiddenSentinel');
  });

  it('JSON Resume carries summary, interests, references and dates', () => {
    const jr = JSON.stringify(toJsonResume(fullDoc()));
    for (const s of [
      'SummarySentinel',
      'InterestSentinel',
      'RefNameSentinel',
      'RefNoteSentinel',
      'ExpParagraphSentinel',
      'EduBulletSentinel',
      'VolSummarySentinel',
      '2022-03',
      '2023-04',
      '4/5',
    ]) {
      expect(jr, s).toContain(s);
    }
  });

  it('native JSON round-trips through import with fields intact', async () => {
    const doc = fullDoc();
    const file = new File([JSON.stringify(doc)], 'resume.json', { type: 'application/json' });
    const result = await importFile(file);
    expect(result.doc.basics.name).toBe('Zoë Ñoño');
    expect(JSON.stringify(result.doc.sections)).toContain('CertSentinel');
    expect(JSON.stringify(result.doc.sections)).toContain('VolSummarySentinel');
  });

  it('DOCX export re-imports with name and experience text', async () => {
    const template = await loadTemplate('universal-minimal');
    const blob = await buildDocx(fullDoc(), template);
    const file = new File([await blob.arrayBuffer()], 'resume.docx');
    const result = await importDocx(file);
    expect(JSON.stringify(result.doc)).toContain('Zoë');
  });
});

describe('M2: round-trip edge cases', () => {
  it('empty resume exports without crashing', async () => {
    const template = await loadTemplate('universal-minimal');
    const doc = newResumeDoc();
    expect(flattenBlocks(doc, template).length).toBeGreaterThan(0);
    expect(toPlainText(doc, template)).toBeTypeOf('string');
    const blob = await buildDocx(doc, template);
    expect(blob.size).toBeGreaterThan(0);
  });

  it('long words and long URLs survive verbatim', async () => {
    const template = await loadTemplate('universal-minimal');
    const doc = fullDoc();
    const longWord = 'x'.repeat(300);
    const longUrl = `https://example.com/${'segment/'.repeat(40)}end`;
    doc.sections[0].text = [rt.p(`${longWord} ${longUrl}`)];
    const text = toPlainText(doc, template);
    expect(text).toContain(longWord);
    expect(text).toContain(longUrl);
    for (const b of buildBlocks(doc, template)) {
      expect(Number.isFinite(b.height)).toBe(true);
      expect(b.height).toBeGreaterThanOrEqual(0);
    }
  });

  it('accented and non-Latin text survives TXT and DOCX', async () => {
    const template = await loadTemplate('universal-minimal');
    const doc = fullDoc();
    doc.basics.name = 'محمد حماد — José Łukasz 李雷';
    doc.sections[0].text = [rt.p('Résumé naïve façade — اردو متن — 中文简历 — Ωμέγα')];
    expect(toPlainText(doc, template)).toContain('اردو متن');
    expect(toPlainText(doc, template)).toContain('中文简历');
    const blob = await buildDocx(doc, template);
    const zip = await JSZip.loadAsync(await blob.arrayBuffer());
    const xml = await zip.file('word/document.xml')!.async('text');
    expect(xml).toContain('محمد حماد');
    expect(xml).toContain('Ωμέγα');
  });

  it('one-page and four-page documents paginate on A4 and Letter', async () => {
    const template = await loadTemplate('universal-minimal');
    const small = fullDoc();
    small.sections = small.sections.slice(0, 2);
    for (const size of ['a4', 'letter'] as const) {
      const blocks = buildBlocks({ ...small, theme: { ...small.theme, pageSize: size } }, template);
      expect(paginate(blocks, usableHeight(size, 'normal')).length).toBe(1);
    }
    const big = fullDoc();
    const many = Array.from({ length: 60 }, (_, i) => ({
      id: `e${i}`,
      role: `Role ${i}`,
      organization: `Org ${i}`,
      start: { y: 2000 + (i % 20) },
      bullets: [rt.bullets([`Achievement ${i} `.repeat(12)])],
    }));
    big.sections = [{ ...makeSection('experience'), experience: many }];
    const counts = (['a4', 'letter'] as const).map(
      (size) =>
        paginate(
          buildBlocks({ ...big, theme: { ...big.theme, pageSize: size } }, template),
          usableHeight(size, 'normal')
        ).length
    );
    expect(counts[0]).toBeGreaterThanOrEqual(4);
    expect(counts[1]).toBeGreaterThanOrEqual(4);
    // Letter is shorter than A4, so it never needs fewer pages.
    expect(counts[1]).toBeGreaterThanOrEqual(counts[0]);
  });

  it('DOCX page size follows A4 vs Letter', async () => {
    const template = await loadTemplate('universal-minimal');
    for (const [size, w] of [
      ['a4', '11906'],
      ['letter', '12240'],
    ] as const) {
      const doc = fullDoc();
      doc.theme.pageSize = size;
      const blob = await buildDocx(doc, template);
      const zip = await JSZip.loadAsync(await blob.arrayBuffer());
      const xml = await zip.file('word/document.xml')!.async('text');
      expect(xml).toContain(`w:w="${w}"`);
    }
  });
});

describe('M2: import size/type caps', () => {
  it('sniffs magic bytes, not extensions', () => {
    expect(sniffImportKind(new TextEncoder().encode('%PDF-1.7'))).toBe('pdf');
    expect(sniffImportKind(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0, 0]))).toBe('zip');
    expect(sniffImportKind(new TextEncoder().encode('  {"a":1}'))).toBe('json');
    expect(sniffImportKind(new TextEncoder().encode('MZ\x90\x00'))).toBeNull();
  });

  it('rejects a renamed non-PDF and an oversize PDF before parsing', async () => {
    const fake = new File(['not a pdf at all'], 'resume.pdf');
    await expect(importFile(fake)).rejects.toThrow(/contents are not/);
    const big = new File([new Uint8Array(IMPORT_LIMITS.pdfBytes + 1)], 'resume.pdf');
    await expect(importFile(big)).rejects.toThrow(/import limit/);
  });

  it('rejects a ZIP renamed .docx and a DOCX without document.xml', async () => {
    const zip = new JSZip();
    zip.file('hello.txt', 'hi');
    const buf = await zip.generateAsync({ type: 'arraybuffer' });
    await expect(importFile(new File([buf], 'resume.docx'))).rejects.toThrow(/not a Word/);
    await expect(importFile(new File(['plain text'], 'resume.docx'))).rejects.toThrow(
      /contents are not/
    );
  });

  it('caps ZIP entry count and uncompressed size', async () => {
    const zip = new JSZip();
    for (let i = 0; i <= IMPORT_LIMITS.zipEntries; i++) zip.file(`f${i}.txt`, 'x');
    expect(() => assertZipWithinLimits(zip, 'ZIP')).toThrow(/import limit/);
    const bomb = new JSZip();
    bomb.file('big.bin', new Uint8Array(1024));
    // Simulate a central directory declaring a huge expansion.
    const entry = bomb.files['big.bin'] as unknown as { _data: { uncompressedSize: number } };
    entry._data = { uncompressedSize: IMPORT_LIMITS.zipUncompressedBytes + 1 };
    expect(() => assertZipWithinLimits(bomb, 'ZIP')).toThrow(/expands to/);
  });

  it('rejects oversize JSON and unsupported types with plain messages', async () => {
    const big = new File(['{'.padEnd(IMPORT_LIMITS.jsonBytes + 1, ' ')], 'resume.json');
    await expect(importFile(big)).rejects.toThrow(/import limit/);
    await expect(importFile(new File(['x'], 'resume.exe'))).rejects.toThrow(/Unsupported/);
  });

  it('caps JSON Resume arrays with a warning', () => {
    const work = Array.from({ length: 250 }, (_, i) => ({ name: `Org ${i}`, position: 'R' }));
    const result = importJsonResume({ basics: { name: 'A' }, work });
    const exp = result.doc.sections.find((s) => s.kind === 'experience');
    expect(exp?.experience?.length).toBe(IMPORT_LIMITS.jsonArrayItems);
    expect(result.warnings.join(' ')).toMatch(/only the first/);
  });

  it('caps backup collections, photos and KDF parameters', async () => {
    const tooMany = JSON.stringify({
      format: BACKUP_FORMAT,
      version: 1,
      resumes: Array.from({ length: 201 }, () => ({})),
    });
    expect(() => parseBackup(tooMany)).toThrow(/more than 200 resumes/);
    const badPhoto = JSON.stringify({
      format: BACKUP_FORMAT,
      version: 1,
      resumes: [],
      photos: [{ id: 'p', resumeId: 'r', kind: 'original', mime: 'text/html', base64: 'AA==' }],
    });
    expect(() => parseBackup(badPhoto)).toThrow(/not an image/);
    await expect(
      decryptBackup(
        {
          format: ENCRYPTED_FORMAT,
          version: 1,
          kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: 999_999_999, salt: 'AA==' },
          cipher: { name: 'AES-GCM', iv: 'AA==' },
          data: 'AA==',
        },
        'password123'
      )
    ).rejects.toThrow(/cannot safely open/);
  });
});
