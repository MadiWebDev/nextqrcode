import { defineTemplate } from '../define';
import { makeSample, extraSection } from '../sample-helpers';

export default defineTemplate({
  id: 'welder-fabricator',
  name: 'Arc & Steel',
  profession: 'Welder / Fabricator',
  category: 'Skilled trades',
  atsSafe: false,
  columns: 2,
  supportsPhoto: true,
  layout: 'sidebar-left',
  header: 'band',
  heading: 'dot-leader',
  sideSections: ['skills', 'certifications'],
  fontPair: 'grotesk-inter',
  tokens: { accent: '#c2410c', palettes: ['#c2410c', '#334155', '#166534', '#1d4ed8'] },
  sectionOrder: ['summary', 'experience', 'education', 'skills', 'certifications'],
  why: 'Fabrication shops check tickets, positions and processes (MIG, TIG, stick) before they look at anything else. The sidebar carries weld processes and current certifications, while the main column proves production work, tolerances and first-pass quality.',
  sample: () =>
    makeSample({
      templateId: 'welder-fabricator',
      name: 'Derek Boone',
      headline: 'Welder / Fabricator — MIG & TIG',
      email: 'derek.boone@example.com',
      phone: '+1 555 010 7788',
      location: 'Pittsburgh, PA, United States',
      summary:
        'Welder-fabricator with 9 years in structural and pressure work. Coded in MIG and TIG on carbon and stainless, reads fabrication drawings fluently, and holds a 98% first-pass rate on inspected joints over the last three years.',
      experience: [
        {
          role: 'Welder / Fabricator',
          org: 'Ironbridge Fabrication (fictional)',
          location: 'Pittsburgh, PA',
          start: [2019, 3],
          current: true,
          bullets: [
            'Fabricate and weld structural assemblies from drawings: cutting, fit-up, MIG/TIG welding and finishing',
            'First-pass inspection rate 98% across X-ray and dye-pen tested joints',
            'Train 2 apprentices on TIG root technique and grinder safety',
          ],
        },
        {
          role: 'Welder',
          org: 'Example Shipyard Services (fictional)',
          location: 'Erie, PA',
          start: [2016, 5],
          end: [2019, 2],
          bullets: [
            'Stick and flux-core welding on hull repair and refit work, all positions',
            'Worked to tight dry-dock schedules with zero lost-time injuries',
          ],
        },
      ],
      education: [
        {
          institution: 'Example Technical Institute (fictional)',
          area: 'Welding Technology',
          studyType: 'Certificate',
          start: [2015],
          end: [2016],
        },
      ],
      skillGroups: [
        {
          name: 'Processes',
          skills: ['MIG (GMAW)', 'TIG (GTAW)', 'Stick (SMAW)', 'Flux-core', 'Plasma cutting'],
        },
        {
          name: 'Workshop',
          skills: ['Drawing reading', 'Fit-up & jig work', 'Overhead crane', 'Forklift licence'],
        },
      ],
      extraSections: [
        extraSection('certifications', 'Welding Certifications', {
          certifications: [
            {
              id: 'wf1',
              name: 'Coded Welder — Structural Steel',
              issuer: 'Example Welding Society (fictional)',
              credentialId: 'WLD-000000',
            },
            {
              id: 'wf2',
              name: 'Coded Welder — Pipe, TIG Root',
              issuer: 'Example Welding Society (fictional)',
              credentialId: 'WLD-000001',
            },
          ],
        }),
      ],
    }),
});
