import { defineTemplate } from '../define';
import { makeSample, extraSection } from '../sample-helpers';

export default defineTemplate({
  id: 'early-childhood-educator',
  name: 'Little Steps',
  profession: 'Early-Childhood Educator',
  category: 'Education',
  atsSafe: false,
  columns: 1,
  supportsPhoto: true,
  layout: 'cards',
  header: 'centered',
  heading: 'overline',
  fontPair: 'source-inter',
  tokens: { accent: '#db2777', palettes: ['#db2777', '#ea580c', '#0f766e', '#7c3aed'] },
  sectionOrder: ['summary', 'experience', 'education', 'skills', 'certifications'],
  why: 'Nursery and kindergarten hiring managers read for warmth, patience and safeguarding awareness before anything else. Soft card sections and a friendly centred header signal the classroom personality while keeping qualifications and first-aid certificates easy to find.',
  sample: () =>
    makeSample({
      templateId: 'early-childhood-educator',
      name: 'Amelia Hart',
      headline: 'Early-Childhood Educator — Kindergarten',
      email: 'amelia.hart@example.com',
      phone: '+44 7700 900000',
      location: 'Bristol, United Kingdom',
      region: 'uk-ie',
      summary:
        'Early-childhood educator with 5 years in kindergarten and nursery settings. Builds calm, play-rich classrooms where children settle quickly; known for detailed observation notes that parents and the next teacher actually use.',
      experience: [
        {
          role: 'Kindergarten Educator',
          org: 'Sunshine Corner Kindergarten (fictional)',
          location: 'Bristol',
          start: [2021, 9],
          current: true,
          bullets: [
            'Lead educator for a class of 18 children aged 4–5, planning play-based learning across 6 activity areas',
            'Introduced a visual morning routine that cut settling-in tears for new starters within two weeks',
            'Keep learning journals for every child, shared with parents each term',
          ],
        },
        {
          role: 'Nursery Practitioner',
          org: 'Example Little Acorns Nursery (fictional)',
          location: 'Bath',
          start: [2019, 6],
          end: [2021, 8],
          bullets: [
            'Supported key children aged 2–4 with daily observations against early-years milestones',
            'Ran the garden and messy-play areas, including risk assessments for outdoor sessions',
          ],
        },
      ],
      education: [
        {
          institution: 'Example College of Education (fictional)',
          area: 'Early Childhood Studies',
          studyType: 'BA (Hons)',
          start: [2016],
          end: [2019],
        },
      ],
      skillGroups: [
        {
          name: 'Classroom practice',
          skills: [
            'Play-based planning',
            'Observation & assessment',
            'Phonics support',
            'Behaviour routines',
          ],
        },
        {
          name: 'Care & safety',
          skills: ['Safeguarding', 'Paediatric first aid', 'Food hygiene', 'Parent communication'],
        },
      ],
      extraSections: [
        extraSection('certifications', 'Certifications', {
          certifications: [
            { id: 'ec1', name: 'Paediatric First Aid', issuer: 'Example First Aid Trust (fictional)' },
            {
              id: 'ec2',
              name: 'Safeguarding Children — Level 2',
              issuer: 'Example Training Board (fictional)',
            },
          ],
        }),
      ],
    }),
});
