import { defineTemplate } from '../define';
import { makeSample, extraSection } from '../sample-helpers';

export default defineTemplate({
  id: 'two-page-senior',
  name: 'Senior Two-Page',
  profession: 'Senior Professional',
  category: 'General',
  atsSafe: false,
  columns: 2,
  supportsPhoto: false,
  layout: 'label-column',
  header: 'split',
  heading: 'rule-under',
  sideSections: ['skills', 'languages'],
  fontPair: 'playfair-worksans',
  tokens: { accent: '#713f12', palettes: ['#713f12', '#1e3a5f', '#334155', '#581c87'] },
  sectionOrder: ['summary', 'experience', 'education', 'certifications', 'skills', 'languages'],
  why: 'Senior careers do not fit one page honestly. This layout is paced for exactly two pages: a measured label column for skills and languages, and room in the main column for a long record — leadership scope, budgets and outcomes — without shrinking type to fit.',
  sample: () =>
    makeSample({
      templateId: 'two-page-senior',
      name: 'Richard Alvarez',
      headline: 'Operations Director — Multi-Site Services',
      email: 'richard.alvarez@example.com',
      phone: '+1 555 010 9900',
      location: 'Chicago, IL, United States',
      summary:
        'Operations director with 18 years across multi-site service businesses. Currently accountable for 14 sites, 260 staff and a $22M operating budget (fictional figures); known for turning around underperforming regions without burning out the teams who run them.',
      experience: [
        {
          role: 'Operations Director',
          org: 'Meridian Service Group (fictional)',
          location: 'Chicago, IL',
          start: [2019, 5],
          current: true,
          bullets: [
            'Direct 14 sites and 260 staff; budget $22M with EBITDA up 4 points in three years (fictional figures)',
            'Standardised scheduling and stock systems across all sites, cutting overtime 15%',
            'Lead the senior team: 5 regional managers, monthly operating reviews, annual succession plans',
          ],
        },
        {
          role: 'Regional Operations Manager',
          org: 'Example Hospitality Services (fictional)',
          location: 'Milwaukee, WI',
          start: [2014, 2],
          end: [2019, 4],
          bullets: [
            'Turned around the group’s weakest region: last to first on quality scores in 18 months',
            'Opened 3 new sites on time and on budget, hiring and training 70 staff',
          ],
        },
        {
          role: 'Site Manager',
          org: 'Northgate Facilities (fictional)',
          location: 'Chicago, IL',
          start: [2009, 6],
          end: [2014, 1],
          bullets: [
            'Ran a single flagship site: 45 staff, top-decile customer scores four years running',
            'Negotiated supplier contracts saving 11% on annual consumables',
          ],
        },
      ],
      education: [
        {
          institution: 'Example Business School (fictional)',
          area: 'Business Administration',
          studyType: 'MBA',
          start: [2007],
          end: [2009],
        },
        {
          institution: 'Example State University (fictional)',
          area: 'Management',
          studyType: 'BBA',
          start: [2002],
          end: [2006],
        },
      ],
      skillGroups: [
        {
          name: 'Leadership',
          skills: ['Multi-site operations', 'P&L ownership', 'Turnaround management', 'Succession planning'],
        },
        {
          name: 'Commercial',
          skills: ['Supplier negotiation', 'Budgeting & forecasting', 'Quality systems', 'Change programmes'],
        },
      ],
      extraSections: [
        extraSection('languages', 'Languages', {
          languages: [
            { id: 'ts1', language: 'English', fluency: 'Native' },
            { id: 'ts2', language: 'Spanish', fluency: 'Professional working proficiency' },
          ],
        }),
      ],
    }),
});
