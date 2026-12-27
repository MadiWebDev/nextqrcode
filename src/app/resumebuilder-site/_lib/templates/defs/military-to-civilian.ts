import { defineTemplate } from '../define';
import { makeSample, extraSection } from '../sample-helpers';

export default defineTemplate({
  id: 'military-to-civilian',
  name: 'Service to Civilian',
  profession: 'Military-to-Civilian',
  category: 'General',
  atsSafe: true,
  columns: 1,
  supportsPhoto: false,
  layout: 'single',
  header: 'underline-accent',
  heading: 'rule-under',
  fontPair: 'source-inter',
  tokens: { accent: '#3f6212', palettes: ['#3f6212', '#334155', '#1d4ed8', '#7c2d12'] },
  sectionOrder: ['summary', 'experience', 'skills', 'education', 'certifications'],
  why: 'Civilian recruiters cannot read rank, postings or service jargon — and their systems cannot either. This template translates service into civilian job language: leadership becomes team size and budget, postings become roles and outcomes, in one ATS-safe column.',
  sample: () =>
    makeSample({
      templateId: 'military-to-civilian',
      name: 'James Okafor',
      headline: 'Operations & Logistics Coordinator (formerly Army Logistics Sergeant)',
      email: 'james.okafor@example.com',
      phone: '+44 7700 900111',
      location: 'Manchester, United Kingdom',
      region: 'uk-ie',
      summary:
        'Logistics specialist with 10 years of military service, now moving to civilian operations. Ran supply and transport for a 120-person unit, accountable for equipment worth £4M (fictional figure), with a record of zero lost shipments across three overseas deployments.',
      experience: [
        {
          role: 'Logistics Team Leader (Sergeant)',
          org: 'Example Army Logistics Corps (fictional)',
          location: 'United Kingdom & overseas postings',
          start: [2019, 1],
          end: [2025, 6],
          bullets: [
            'Led a team of 12 running stores, transport and rations for a 120-person unit',
            'Accountable for £4M of equipment (fictional figure): 100% stock accuracy in two annual audits',
            'Planned and moved 300+ tonnes of freight by road and air with zero lost shipments',
          ],
        },
        {
          role: 'Supply Specialist (Corporal)',
          org: 'Example Army Logistics Corps (fictional)',
          location: 'United Kingdom',
          start: [2015, 3],
          end: [2018, 12],
          bullets: [
            'Processed 200+ supply demands a week in the unit stores; trained 4 junior soldiers',
            'Introduced a barcode check-in that cut issue errors by a third',
          ],
        },
      ],
      education: [
        {
          institution: 'Example Defence Logistics School (fictional)',
          area: 'Supply Chain Management',
          studyType: 'Advanced Diploma (service qualification)',
          start: [2017],
          end: [2018],
        },
      ],
      skillGroups: [
        {
          name: 'Operations',
          skills: [
            'Team leadership (12 staff)',
            'Inventory & stock control',
            'Transport planning',
            'Risk assessment',
          ],
        },
        {
          name: 'Transferable',
          skills: [
            'Working under pressure',
            'Clear written orders & briefs',
            'HGV driving (service licence)',
            'First aid at work',
          ],
        },
      ],
      extraSections: [
        extraSection('certifications', 'Certifications', {
          certifications: [
            { id: 'mc1', name: 'First Aid at Work', issuer: 'Example First Aid Provider (fictional)' },
            {
              id: 'mc2',
              name: 'IOSH Managing Safely (civilian conversion)',
              issuer: 'Example Safety Institute (fictional)',
            },
          ],
        }),
      ],
    }),
});
