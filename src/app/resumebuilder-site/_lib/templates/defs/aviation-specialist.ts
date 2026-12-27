import { defineTemplate } from '../define';
import { makeSample, extraSection } from '../sample-helpers';

export default defineTemplate({
  id: 'aviation-specialist',
  name: 'Flight Line',
  profession: 'Aviation Mechanic / Pilot',
  category: 'Aviation',
  atsSafe: false,
  columns: 2,
  supportsPhoto: true,
  layout: 'sidebar-right',
  header: 'underline-accent',
  heading: 'side-tab',
  sideSections: ['skills', 'certifications', 'languages'],
  fontPair: 'grotesk-inter',
  tokens: { accent: '#1d4ed8', palettes: ['#1d4ed8', '#0e7490', '#334155', '#b45309'] },
  sectionOrder: ['summary', 'certifications', 'experience', 'education', 'skills', 'languages'],
  why: 'Aviation hiring is licence-driven: type ratings, licence category and hours are checked before experience is read. The sidebar carries licences and type approvals in one block, and the main column keeps line and base maintenance history in strict date order.',
  sample: () =>
    makeSample({
      templateId: 'aviation-specialist',
      name: 'Sarah Lindqvist',
      headline: 'Aircraft Maintenance Engineer — Line & Base',
      email: 'sarah.lindqvist@example.com',
      phone: '+46 70 000 00 00',
      location: 'Stockholm, Sweden',
      region: 'eu',
      summary:
        'Licensed aircraft maintenance engineer with 9 years on narrow-body fleets. Holds fictional type approvals for two common narrow-body families, leads a line team of 5, and has released 2,000+ turnarounds with a personal reliability record the station is proud of.',
      experience: [
        {
          role: 'Licensed Aircraft Engineer (Line)',
          org: 'Nordic Air Maintenance (fictional)',
          location: 'Stockholm Arlanda',
          start: [2020, 6],
          current: true,
          bullets: [
            'Certifying line maintenance and defect rectification on a 40-aircraft narrow-body station',
            'Lead a team of 5 mechanics across night turnarounds; on-time release rate 99.2%',
            'Borescope inspections and APU change support with base maintenance',
          ],
        },
        {
          role: 'Aircraft Mechanic',
          org: 'Example Regional MRO (fictional)',
          location: 'Gothenburg',
          start: [2016, 3],
          end: [2020, 5],
          bullets: [
            'Base maintenance C-checks: structural repair, landing-gear and flight-control rigging',
            'Completed type course and OJT logbook under supervision of certifying staff',
          ],
        },
      ],
      education: [
        {
          institution: 'Example Aviation Technical School (fictional)',
          area: 'Aircraft Maintenance Engineering',
          studyType: 'Diploma',
          start: [2013],
          end: [2016],
        },
      ],
      skillGroups: [
        {
          name: 'Maintenance',
          skills: ['Line maintenance', 'Borescope inspection', 'Defect rectification', 'Technical records'],
        },
        {
          name: 'Systems',
          skills: ['Hydraulics', 'Pneumatics', 'Flight controls', 'Avionics basics (example systems)'],
        },
      ],
      extraSections: [
        extraSection('certifications', 'Licences & Type Approvals', {
          certifications: [
            {
              id: 'av1',
              name: 'Aircraft Maintenance Licence — Category B1',
              issuer: 'Example Civil Aviation Authority (fictional)',
              credentialId: 'AML-000000',
            },
            {
              id: 'av2',
              name: 'Type Approval — Narrow-Body Family A (fictional type)',
              issuer: 'Example Part-147 School (fictional)',
            },
          ],
        }),
        extraSection('languages', 'Languages', {
          languages: [
            { id: 'av3', language: 'Swedish', fluency: 'Native' },
            { id: 'av4', language: 'English', fluency: 'Fluent — aviation technical English' },
          ],
        }),
      ],
    }),
});
