import { defineTemplate } from '../define';
import { makeSample, extraSection } from '../sample-helpers';

export default defineTemplate({
  id: 'lab-technician',
  name: 'Laboratory Precision',
  profession: 'Lab Technician',
  category: 'Healthcare',
  atsSafe: false,
  columns: 2,
  supportsPhoto: true,
  layout: 'two-column',
  header: 'left',
  heading: 'numbered',
  sideSections: ['skills', 'certifications'],
  fontPair: 'source-inter',
  tokens: { accent: '#0e7490', palettes: ['#0e7490', '#166534', '#334155', '#7c2d12'] },
  sectionOrder: ['summary', 'experience', 'education', 'skills', 'certifications'],
  why: 'Laboratory managers hire on analyser platforms, quality systems and sample throughput. Numbered sections keep the record auditable, and the side column lists instruments and accreditations so a lab manager can match you to a bench in one pass.',
  sample: () =>
    makeSample({
      templateId: 'lab-technician',
      name: 'Jonas Weber',
      headline: 'Medical Laboratory Technician — Haematology',
      email: 'jonas.weber@example.com',
      phone: '+49 170 000 0000',
      location: 'Munich, Germany',
      region: 'eu',
      summary:
        'Medical laboratory technician with 6 years in hospital haematology and biochemistry. Processes 300+ samples a day across automated lines, owns IQC/EQC documentation for two benches, and trains new technicians on analyser maintenance.',
      experience: [
        {
          role: 'Laboratory Technician, Haematology',
          org: 'City Diagnostics Laboratory (fictional)',
          location: 'Munich',
          start: [2020, 5],
          current: true,
          bullets: [
            'Run and maintain high-throughput haematology analysers; 300+ samples a day with a critical-value call rate under target',
            'Own internal QC and external QA documentation for two benches through two accreditation cycles',
            'Cut repeat-test rate 18% by reworking sample-rejection criteria with phlebotomy teams',
          ],
        },
        {
          role: 'Laboratory Assistant',
          org: 'Example Community Hospital Laboratory (fictional)',
          location: 'Augsburg',
          start: [2018, 3],
          end: [2020, 4],
          bullets: [
            'Received, centrifuged and aliquoted samples; maintained cold-chain logs',
            'Prepared reagents and performed daily analyser start-up checks',
          ],
        },
      ],
      education: [
        {
          institution: 'Example School of Medical Technology (fictional)',
          area: 'Medical Laboratory Technology',
          studyType: 'Diploma',
          start: [2015],
          end: [2018],
        },
      ],
      skillGroups: [
        {
          name: 'Benches & analysers',
          skills: ['Haematology analysers', 'Biochemistry lines', 'Microscopy', 'Blood grouping'],
        },
        {
          name: 'Quality & safety',
          skills: ['IQC / EQC records', 'ISO 15189 awareness', 'LIS data entry', 'Biohazard handling'],
        },
      ],
      extraSections: [
        extraSection('certifications', 'Certifications', {
          certifications: [
            {
              id: 'lt1',
              name: 'State-Recognised Medical Laboratory Technician',
              issuer: 'Example Health Professions Board (fictional)',
            },
            {
              id: 'lt2',
              name: 'Laboratory Safety & Biosafety Level 2',
              issuer: 'Example Safety Institute (fictional)',
            },
          ],
        }),
      ],
    }),
});
