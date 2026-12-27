import { defineTemplate } from '../define';
import { makeSample, extraSection } from '../sample-helpers';

export default defineTemplate({
  id: 'chemical-petroleum-engineer',
  name: 'Process & Plant',
  profession: 'Chemical / Petroleum Engineer',
  category: 'Engineering',
  atsSafe: false,
  columns: 2,
  supportsPhoto: false,
  layout: 'sidebar-right',
  header: 'split',
  heading: 'numbered',
  sideSections: ['skills', 'certifications'],
  fontPair: 'grotesk-inter',
  tokens: { accent: '#9a3412', palettes: ['#9a3412', '#0e7490', '#334155', '#166534'] },
  sectionOrder: ['summary', 'experience', 'projects', 'education', 'skills', 'certifications'],
  why: 'Process and petroleum roles are screened on plant scale, simulation tools and safety method (HAZOP, LOPA) before personality. Numbered sections and a technical sidebar put unit operations, codes and chartered status where a discipline lead scans for them.',
  sample: () =>
    makeSample({
      templateId: 'chemical-petroleum-engineer',
      name: 'Omar Haddad',
      headline: 'Chemical Process Engineer — Petrochemicals',
      email: 'omar.haddad@example.com',
      phone: '+971 50 000 0000',
      location: 'Abu Dhabi, United Arab Emirates',
      region: 'gulf',
      summary:
        'Chemical engineer with 8 years across petrochemical and refining units. Debottlenecked a distillation train to +12% throughput, led HAZOP studies for two revamps, and works daily in Aspen HYSYS and HTRI.',
      experience: [
        {
          role: 'Senior Process Engineer',
          org: 'Delta Petrochemicals (fictional)',
          location: 'Abu Dhabi',
          start: [2020, 2],
          current: true,
          bullets: [
            'Own process design for a 450 ktpa olefins unit (fictional scale): PFDs, P&IDs, equipment sizing and relief calculations',
            'Debottlenecking study lifted train throughput 12% with no new major equipment',
            'Chair HAZOP and LOPA sessions for management-of-change packages',
          ],
        },
        {
          role: 'Process Engineer',
          org: 'Example Gulf Refining Co. (fictional)',
          location: 'Jubail',
          start: [2016, 8],
          end: [2020, 1],
          bullets: [
            'Built and maintained HYSYS models for crude and vacuum units used in turnaround planning',
            'Cut steam consumption 6% by re-sequencing heat-exchanger cleaning',
          ],
        },
      ],
      education: [
        {
          institution: 'Example University of Petroleum (fictional)',
          area: 'Chemical Engineering',
          studyType: 'BEng',
          start: [2012],
          end: [2016],
        },
      ],
      skillGroups: [
        {
          name: 'Process tools',
          skills: ['Aspen HYSYS', 'Aspen Plus', 'HTRI', 'PipeFlo (example)', 'AutoCAD P&ID'],
        },
        {
          name: 'Standards & safety',
          skills: ['HAZOP / LOPA', 'API RP 14C awareness', 'ASME VIII sizing', 'Relief-system design'],
        },
      ],
      extraSections: [
        extraSection('certifications', 'Professional Status & Certifications', {
          certifications: [
            {
              id: 'cp1',
              name: 'Chartered Engineer (CEng)',
              issuer: 'Example Institution of Chemical Engineers (fictional)',
            },
            {
              id: 'cp2',
              name: 'HAZOP Leader Training',
              issuer: 'Example Process Safety Institute (fictional)',
            },
          ],
        }),
      ],
    }),
});
