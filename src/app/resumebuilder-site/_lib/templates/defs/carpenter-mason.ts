import { defineTemplate } from '../define';
import { makeSample, extraSection } from '../sample-helpers';

export default defineTemplate({
  id: 'carpenter-mason',
  name: 'Timber & Stone',
  profession: 'Carpenter / Mason',
  category: 'Skilled trades',
  atsSafe: false,
  columns: 1,
  supportsPhoto: true,
  layout: 'timeline',
  header: 'band',
  heading: 'boxed',
  fontPair: 'georgia-arial',
  tokens: { accent: '#92400e', palettes: ['#92400e', '#3f6212', '#334155', '#7c2d12'] },
  sectionOrder: ['summary', 'experience', 'education', 'skills', 'certifications'],
  why: 'Carpenters and masons are hired on project history: what was built, in what materials, and whether it finished on time. A timeline presents projects as a body of work, with materials and finishes named the way site agents and homeowners ask about them.',
  sample: () =>
    makeSample({
      templateId: 'carpenter-mason',
      name: 'Tomasz Nowak',
      headline: 'Carpenter & Mason — Renovation Specialist',
      email: 'tomasz.nowak@example.com',
      phone: '+48 600 000 000',
      location: 'Kraków, Poland',
      region: 'eu',
      summary:
        'Carpenter-mason with 12 years in renovation and heritage repair. Combines structural masonry with finish carpentry, so one tradesperson carries a room from brickwork to skirting; known for clean sites and honest schedules.',
      experience: [
        {
          role: 'Carpenter / Mason (self-employed)',
          org: 'Nowak Building Crafts (fictional)',
          location: 'Kraków',
          start: [2018, 4],
          current: true,
          bullets: [
            'Renovated 30+ apartments and 4 townhouses: brick and block repair, lintels, plaster, then full finish carpentry',
            'Built bespoke wardrobes, staircases and kitchens measured, made and fitted on site',
            'Heritage work: lime mortar repointing and stone repair on two listed facades',
          ],
        },
        {
          role: 'Mason',
          org: 'Example Construction Group (fictional)',
          location: 'Kraków',
          start: [2013, 5],
          end: [2018, 3],
          bullets: [
            'Block and brick laying on housing developments, 90–110 units a year pace with a 4-person gang',
            'Read setting-out drawings and worked to line, level and plumb tolerances',
          ],
        },
      ],
      education: [
        {
          institution: 'Example Building Trade School (fictional)',
          area: 'Construction — Masonry & Carpentry',
          studyType: 'Vocational Certificate',
          start: [2010],
          end: [2013],
        },
      ],
      skillGroups: [
        {
          name: 'Masonry',
          skills: [
            'Brick & block laying',
            'Lime mortar / heritage repair',
            'Stone dressing',
            'Plastering & rendering',
          ],
        },
        {
          name: 'Carpentry',
          skills: ['Finish carpentry', 'Staircases', 'Roof framing', 'Bespoke joinery', 'Door hanging'],
        },
      ],
      extraSections: [
        extraSection('certifications', 'Certifications', {
          certifications: [
            {
              id: 'cm1',
              name: 'Master Craftsman Certificate — Masonry',
              issuer: 'Example Chamber of Crafts (fictional)',
            },
            {
              id: 'cm2',
              name: 'Working at Height & Scaffold Safety',
              issuer: 'Example Safety Training (fictional)',
            },
          ],
        }),
      ],
    }),
});
