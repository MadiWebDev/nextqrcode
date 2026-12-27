import { defineTemplate } from '../define';
import { makeSample, extraSection } from '../sample-helpers';

export default defineTemplate({
  id: 'school-principal',
  name: 'Head of School',
  profession: 'School Principal / Administrator',
  category: 'Education',
  atsSafe: false,
  columns: 2,
  supportsPhoto: false,
  layout: 'label-column',
  header: 'rule-double',
  heading: 'numbered',
  sideSections: ['skills', 'languages'],
  fontPair: 'garamond-helvetica',
  tokens: { accent: '#1e3a5f', palettes: ['#1e3a5f', '#581c87', '#334155', '#7c2d12'] },
  sectionOrder: [
    'summary',
    'experience',
    'education',
    'certifications',
    'memberships',
    'skills',
    'languages',
  ],
  why: 'School boards and district panels appoint on instructional leadership, budgets handled and measurable school improvement. A formal label-column layout with numbered sections reads like the board papers principals are judged by, and keeps governance credentials prominent.',
  sample: () =>
    makeSample({
      templateId: 'school-principal',
      name: 'Margaret Ellison',
      headline: 'School Principal — Secondary Education',
      email: 'margaret.ellison@example.com',
      phone: '+1 555 010 2233',
      location: 'Austin, TX, United States',
      summary:
        'Secondary school principal with 14 years in education and 6 as a head of school. Led a 900-student campus through an accreditation review with commendations, raised graduation rates 9 points, and manages an annual operating budget with clean audits.',
      experience: [
        {
          role: 'Principal',
          org: 'Northgate Secondary School (fictional)',
          location: 'Austin, TX',
          start: [2019, 7],
          current: true,
          bullets: [
            'Lead 84 staff and 900 students; graduation rate up from 81% to 90% over four cohorts',
            'Run an annual budget of $6.2M (fictional figure) with three consecutive clean external audits',
            'Introduced a coaching cycle for department heads that lifted classroom-observation scores across all subjects',
          ],
        },
        {
          role: 'Assistant Principal',
          org: 'Example Unified School District (fictional)',
          location: 'Austin, TX',
          start: [2015, 7],
          end: [2019, 6],
          bullets: [
            'Owned timetabling, discipline systems and the new-teacher induction programme for 3 schools',
            'Coordinated the district safeguarding review and rewrote the reporting handbook',
          ],
        },
      ],
      education: [
        {
          institution: 'Example State University (fictional)',
          area: 'Educational Leadership',
          studyType: 'MEd',
          start: [2011],
          end: [2013],
        },
        {
          institution: 'Example State University (fictional)',
          area: 'English Literature',
          studyType: 'BA',
          start: [2003],
          end: [2007],
        },
      ],
      skillGroups: [
        {
          name: 'Leadership',
          skills: ['Instructional leadership', 'Budget management', 'Accreditation', 'Staff coaching'],
        },
        {
          name: 'Administration',
          skills: ['Safeguarding systems', 'Timetabling', 'Board reporting', 'Community engagement'],
        },
      ],
      extraSections: [
        extraSection('memberships', 'Memberships', {
          entries: [
            {
              id: 'sp1',
              title: 'Member',
              organization: 'Example Association of School Leaders (fictional)',
              bullets: [],
            },
            {
              id: 'sp2',
              title: 'Fellow',
              organization: 'Example Institute of Education Management (fictional)',
              bullets: [],
            },
          ],
        }),
      ],
    }),
});
