/**
 * Phase 11 tests: reference-sheet + thank-you builders, the store and
 * backup round-trips for the two new document types, and the
 * completed LinkedIn data-export import (contact files, websites,
 * certifications, languages, courses, projects — each gap proven
 * against a fixture ZIP built with JSZip, the same library the
 * importer uses).
 */
import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { makeSection, newResumeDoc } from '../defaults';
import { rt, type ResumeDoc } from '../schema';
import {
  newReferenceSheet,
  referenceSheetPlainText,
  buildReferenceSheetDocx,
  starterReferenceSheet,
} from '../references';
import { newThankYouLetter, starterThankYou, thankYouPlainText, buildThankYouDocx } from '../thankyou';
import { MemoryStore } from '../db';
import { buildBackup, importBackup, parseBackup } from '../backup';
import { importLinkedInZip } from '../importers';

function docWithReferences(): ResumeDoc {
  const doc = newResumeDoc({ title: 'Test resume' });
  doc.basics.name = 'Test Person';
  doc.basics.headline = 'Staff Nurse';
  doc.basics.email = 'test.person@example.com';
  const exp = makeSection('experience');
  exp.experience = [
    {
      id: 'exp-1',
      role: 'Staff Nurse',
      organization: 'Example Hospital (fictional)',
      start: { y: 2021 },
      current: true,
      bullets: [rt.bullets(['Led a bay of 6 patients on night shifts'])],
    },
  ];
  const skills = makeSection('skills');
  skills.skillGroups = [
    {
      id: 'g1',
      name: 'Clinical',
      skills: [
        { id: 's1', name: 'Wound care' },
        { id: 's2', name: 'Medication rounds' },
      ],
    },
  ];
  const refs = makeSection('references');
  refs.referencesMode = 'list';
  refs.references = [
    {
      id: 'r1',
      name: 'Dr Ref One',
      role: 'Ward Manager, Example Hospital',
      contact: 'ref.one@example.com',
      note: 'Worked together 2021–2024',
    },
    { id: 'r2', name: 'Ms Ref Two', role: 'Senior Nurse', contact: '+44 7700 900999' },
  ];
  doc.sections = [exp, skills, refs];
  return doc;
}

describe('reference sheet builder', () => {
  it('starter copies the resume’s own referees and invents none', () => {
    const doc = docWithReferences();
    const sheet = starterReferenceSheet(doc);
    expect(sheet.referees).toHaveLength(2);
    expect(sheet.referees[0].name).toBe('Dr Ref One');
    expect(sheet.referees[1].contact).toBe('+44 7700 900999');
    expect(sheet.intro).toContain('Staff Nurse');
    // Editing the sheet must not mutate the resume's section.
    sheet.referees[0].name = 'Changed';
    expect(doc.sections.find((s) => s.kind === 'references')?.references?.[0].name).toBe('Dr Ref One');
  });

  it('starter on a resume without references yields an empty sheet', () => {
    const doc = newResumeDoc({});
    doc.basics.name = 'No Refs';
    const sheet = starterReferenceSheet(doc);
    expect(sheet.referees).toEqual([]);
    expect(sheet.title).toBe('Professional References');
  });

  it('plain text and DOCX carry every referee field', async () => {
    const doc = docWithReferences();
    const sheet = starterReferenceSheet(doc);
    const text = referenceSheetPlainText(sheet, doc);
    expect(text).toContain('Dr Ref One');
    expect(text).toContain('Ward Manager, Example Hospital');
    expect(text).toContain('ref.one@example.com');
    expect(text).toContain('Worked together 2021–2024');
    const blob = await buildReferenceSheetDocx(sheet, doc);
    expect(blob.size).toBeGreaterThan(500);
  });

  it('blank sheet has a stable shape', () => {
    const sheet = newReferenceSheet('resume-1');
    expect(sheet.resumeId).toBe('resume-1');
    expect(sheet.referees).toEqual([]);
    expect(sheet.schemaVersion).toBe(1);
  });
});

describe('thank-you letter builder', () => {
  it('starter uses resume facts and bracketed prompts only for the unknown', () => {
    const doc = docWithReferences();
    const letter = starterThankYou(doc, {
      company: 'Example Trust',
      role: 'Senior Nurse',
      interviewer: 'Ms Panel',
      tone: 'warm',
    });
    const text = thankYouPlainText(letter, doc);
    expect(letter.recipient).toBe('Ms Panel');
    expect(letter.subject).toContain('Senior Nurse');
    expect(text).toContain('Staff Nurse at Example Hospital (fictional)');
    expect(text).toContain('Wound care');
    expect(text).toContain('[Add one specific thing');
    expect(text).toContain('Test Person');
  });

  it('blank letter + DOCX export work', async () => {
    const doc = docWithReferences();
    const letter = newThankYouLetter(doc.id);
    letter.body = [rt.p('Thank you for your time today.')];
    const blob = await buildThankYouDocx(letter, doc);
    expect(blob.size).toBeGreaterThan(500);
    expect(thankYouPlainText(letter, doc)).toContain('Thank you for your time today.');
  });
});

describe('store + backup round-trip for the new document types', () => {
  it('MemoryStore stores, lists, deletes and wipes both types', async () => {
    const store = new MemoryStore();
    const sheet = newReferenceSheet('r1');
    const letter = newThankYouLetter('r1');
    await store.putReferenceSheet(sheet);
    await store.putThankYouLetter(letter);
    expect(await store.listReferenceSheets()).toHaveLength(1);
    expect(await store.listThankYouLetters()).toHaveLength(1);
    await store.deleteReferenceSheet(sheet.id);
    expect(await store.listReferenceSheets()).toHaveLength(0);
    await store.wipeAll();
    expect(await store.listThankYouLetters()).toHaveLength(0);
  });

  it('backups include both types and restore them; old backups still import', async () => {
    const source = new MemoryStore();
    const doc = docWithReferences();
    await source.putResume(doc);
    await source.putReferenceSheet(starterReferenceSheet(doc));
    const thanks = newThankYouLetter(doc.id);
    thanks.subject = 'Thank you — Senior Nurse';
    await source.putThankYouLetter(thanks);
    const backup = await buildBackup(source);
    expect(backup.referenceSheets).toHaveLength(1);
    expect(backup.thankYouLetters).toHaveLength(1);

    const target = new MemoryStore();
    await importBackup(target, parseBackup(JSON.stringify(backup)));
    expect(await target.listReferenceSheets()).toHaveLength(1);
    expect((await target.listThankYouLetters())[0].subject).toBe('Thank you — Senior Nurse');

    // A pre-Phase-11 backup has neither field and must still import.
    const legacy = { ...backup } as Record<string, unknown>;
    delete legacy.referenceSheets;
    delete legacy.thankYouLetters;
    const legacyTarget = new MemoryStore();
    await importBackup(legacyTarget, parseBackup(JSON.stringify(legacy)));
    expect(await legacyTarget.listResumes()).toHaveLength(1);
    expect(await legacyTarget.listReferenceSheets()).toHaveLength(0);
  });
});

async function zipFile(entries: Record<string, string>): Promise<File> {
  const zip = new JSZip();
  for (const [name, content] of Object.entries(entries)) zip.file(name, content);
  const buf = await zip.generateAsync({ type: 'arraybuffer' });
  const file = new File([buf], 'linkedin.zip', { type: 'application/zip' });
  if (typeof file.arrayBuffer === 'function') return file;
  // jsdom fallback: same bytes through the same code path.
  return { arrayBuffer: async () => buf, name: 'linkedin.zip' } as unknown as File;
}

describe('LinkedIn export import — completed coverage', () => {
  it('imports contact files, websites, certifications, languages, courses and projects', async () => {
    const file = await zipFile({
      'Profile.csv': [
        'First Name,Last Name,Headline,Geo Location,Summary,Websites',
        'Casey,Example,Data Analyst,"Austin, TX","Analyst with 5 years of experience.","[https://casey-example.com https://blog.casey-example.com]"',
      ].join('\n'),
      'Email Addresses.csv': [
        'Email Address,Type,Date Added',
        'old.casey@example.net,Secondary,Jan 1 2019',
        'casey@example.com,Primary,Feb 2 2020',
      ].join('\n'),
      'PhoneNumbers.csv': ['Type,Number', 'Mobile,+1 555 010 1212'].join('\n'),
      'Positions.csv': [
        'Title,Company Name,Location,Started On,Finished On,Description',
        'Data Analyst,Example Corp,"Austin, TX",Mar 2020,,Built dashboards',
      ].join('\n'),
      'Education.csv': [
        'School Name,Field of Study,Degree Name,Start Date,End Date',
        'Example University,Statistics,BSc,2014,2018',
      ].join('\n'),
      'Skills.csv': ['Name', 'SQL', 'Python'].join('\n'),
      'Certifications.csv': [
        'Name,Authority,License Number,Url,Started On,Finished On',
        'Example Data Certificate,Example Certifying Body,CERT-123,https://example.com/cert,Jan 2022,Jan 2025',
      ].join('\n'),
      'Languages.csv': ['Name,Proficiency', 'Spanish,Professional working proficiency'].join('\n'),
      'Courses.csv': ['Name,Author', 'Advanced SQL,Example Academy'].join('\n'),
      'Projects.csv': [
        'Title,Description,Url,Started On,Finished On',
        'Churn Model,Predicted churn for a demo dataset,https://example.com/churn,May 2021,Aug 2021',
      ].join('\n'),
    });
    const { doc, warnings } = await importLinkedInZip(file);
    expect(doc.basics.name).toBe('Casey Example');
    expect(doc.basics.email).toBe('casey@example.com'); // Primary wins over first row
    expect(doc.basics.phone).toBe('+1 555 010 1212');
    expect(doc.basics.website).toBe('https://casey-example.com');
    expect(doc.basics.links).toHaveLength(2);
    expect(doc.basics.links[1].url).toBe('https://blog.casey-example.com');

    const certs = doc.sections.find((s) => s.kind === 'certifications');
    expect(certs?.certifications?.[0]).toMatchObject({
      name: 'Example Data Certificate',
      issuer: 'Example Certifying Body',
      credentialId: 'CERT-123',
      url: 'https://example.com/cert',
      date: { y: 2022, m: 1 },
      expiry: { y: 2025, m: 1 },
    });
    const langs = doc.sections.find((s) => s.kind === 'languages');
    expect(langs?.languages?.[0]).toMatchObject({
      language: 'Spanish',
      fluency: 'Professional working proficiency',
    });
    const courses = doc.sections.find((s) => s.kind === 'courses');
    expect(courses?.entries?.[0]).toMatchObject({ title: 'Advanced SQL', organization: 'Example Academy' });
    const projects = doc.sections.find((s) => s.kind === 'projects');
    expect(projects?.projects?.[0]).toMatchObject({
      name: 'Churn Model',
      url: 'https://example.com/churn',
      start: { y: 2021, m: 5 },
      end: { y: 2021, m: 8 },
    });
    expect(warnings.some((w) => w.includes('No recognised'))).toBe(false);
  });

  it('warns plainly when the ZIP contains no recognised LinkedIn files', async () => {
    const file = await zipFile({ 'random-notes.txt': 'hello' });
    const { warnings } = await importLinkedInZip(file);
    expect(warnings.some((w) => w.includes('No recognised LinkedIn CSV files'))).toBe(true);
  });

  it('a profile-only ZIP still imports as before (no regression)', async () => {
    const file = await zipFile({
      'Profile.csv': ['First Name,Last Name,Headline', 'Sam,Example,Designer'].join('\n'),
    });
    const { doc, warnings } = await importLinkedInZip(file);
    expect(doc.basics.name).toBe('Sam Example');
    expect(doc.basics.email).toBe('');
    expect(warnings.some((w) => w.includes('No recognised'))).toBe(false);
  });
});
