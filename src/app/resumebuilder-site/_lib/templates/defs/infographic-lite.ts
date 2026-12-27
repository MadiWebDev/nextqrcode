import { defineTemplate } from '../define';
import { makeSample, extraSection } from '../sample-helpers';

export default defineTemplate({
  id: 'infographic-lite',
  name: 'Infographic Lite',
  profession: 'General — Visual',
  category: 'General',
  atsSafe: false,
  columns: 1,
  supportsPhoto: true,
  layout: 'cards',
  header: 'split',
  heading: 'plain-caps',
  skillsStyle: 'bars',
  fontPair: 'grotesk-inter',
  tokens: { accent: '#7c3aed', palettes: ['#7c3aed', '#db2777', '#0e7490', '#ea580c'] },
  sectionOrder: ['summary', 'skills', 'experience', 'education'],
  why: 'A light visual design for handing directly to a person — at a fair, in a portfolio, across a counter. Skill bars are always paired with the level written out as text (for example “4/5”), so the information survives printing, parsing and screen readers; use an ATS-safe template for online applications.',
  sample: () =>
    makeSample({
      templateId: 'infographic-lite',
      name: 'Lena Fischer',
      headline: 'Marketing Coordinator — Events & Social',
      email: 'lena.fischer@example.com',
      phone: '+49 171 000 0000',
      location: 'Hamburg, Germany',
      region: 'eu',
      summary:
        'Marketing coordinator with 4 years across events and social media for consumer brands. Grew a fictional client’s community from 8k to 31k followers, and runs event logistics end-to-end — venue, suppliers, promotion and the day itself.',
      experience: [
        {
          role: 'Marketing Coordinator',
          org: 'Brightline Studio (fictional)',
          location: 'Hamburg',
          start: [2022, 2],
          current: true,
          bullets: [
            'Plan and promote 12+ events a year, from 40-guest launches to a 600-person open day',
            'Grew a client community from 8,000 to 31,000 followers in 18 months with a weekly content system',
            'Coordinate designers, printers and venues against one shared production calendar',
          ],
        },
        {
          role: 'Social Media Assistant',
          org: 'Example Retail Group (fictional)',
          location: 'Hamburg',
          start: [2020, 7],
          end: [2022, 1],
          bullets: [
            'Scheduled and published daily content across 3 brand accounts',
            'Answered community messages within the team’s 2-hour response standard',
          ],
        },
      ],
      education: [
        {
          institution: 'Example Media Academy (fictional)',
          area: 'Marketing Communications',
          studyType: 'BA',
          start: [2017],
          end: [2020],
        },
      ],
      skillGroups: [],
      extraSections: [
        extraSection('skills', 'Skills', {
          skillGroups: [
            {
              id: 'il-g1',
              name: 'Content & social',
              skills: [
                { id: 'il-s1', name: 'Social media planning', level: 5 },
                { id: 'il-s2', name: 'Short-form video', level: 4 },
                { id: 'il-s3', name: 'Copywriting', level: 4 },
                { id: 'il-s4', name: 'Email campaigns', level: 3 },
              ],
            },
            {
              id: 'il-g2',
              name: 'Events & tools',
              skills: [
                { id: 'il-s5', name: 'Event logistics', level: 5 },
                { id: 'il-s6', name: 'Design tools (example suite)', level: 3 },
                { id: 'il-s7', name: 'Analytics dashboards', level: 3 },
              ],
            },
          ],
        }),
      ],
    }),
});
