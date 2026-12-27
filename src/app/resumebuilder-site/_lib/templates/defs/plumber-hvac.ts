import { defineTemplate } from '../define';
import { makeSample, extraSection } from '../sample-helpers';

export default defineTemplate({
  id: 'plumber-hvac',
  name: 'Flow & Air',
  profession: 'Plumber / HVAC Technician',
  category: 'Skilled trades',
  atsSafe: true,
  columns: 1,
  supportsPhoto: true,
  layout: 'single',
  header: 'photo-left',
  heading: 'dot-leader',
  fontPair: 'source-inter',
  tokens: { accent: '#0369a1', palettes: ['#0369a1', '#c2410c', '#166534', '#334155'] },
  sectionOrder: ['summary', 'certifications', 'experience', 'education', 'skills'],
  why: 'Facilities firms and homeowners alike check licences, gas and refrigerant tickets, and call-out experience first. A clean single column keeps certifications directly under the summary and stays readable by the applicant systems larger contractors use.',
  sample: () =>
    makeSample({
      templateId: 'plumber-hvac',
      name: 'Marcus Reed',
      headline: 'Plumber & HVAC Technician',
      email: 'marcus.reed@example.com',
      phone: '+1 555 010 3344',
      location: 'Denver, CO, United States',
      summary:
        'Licensed plumber and HVAC technician with 8 years across residential service and light commercial work. Handles 6–8 call-outs a day, from boiler faults to full bathroom rough-ins, with a first-visit fix rate of 9 in 10.',
      experience: [
        {
          role: 'Plumber / HVAC Technician',
          org: 'RapidFlow Plumbing & Heating (fictional)',
          location: 'Denver, CO',
          start: [2020, 1],
          current: true,
          bullets: [
            'Service, repair and install boilers, furnaces and split AC systems across 400+ regular customers',
            'First-visit fix rate 90%; callbacks under 2% for two consecutive years',
            'Rough-in and finish plumbing for bathroom remodels, 2–3 per month',
          ],
        },
        {
          role: 'Plumbing Apprentice → Journeyman',
          org: 'Example Mechanical Contractors (fictional)',
          location: 'Boulder, CO',
          start: [2016, 6],
          end: [2019, 12],
          bullets: [
            'Completed apprenticeship on new-build housing: soil, vent and water lines for 120 homes',
            'Assisted on commercial plant-room installs and pressure testing',
          ],
        },
      ],
      education: [
        {
          institution: 'Example Trade School (fictional)',
          area: 'Plumbing & Heating Technology',
          studyType: 'Diploma',
          start: [2014],
          end: [2016],
        },
      ],
      skillGroups: [
        {
          name: 'Plumbing',
          skills: [
            'Boiler service & repair',
            'Bathroom rough-in',
            'Leak detection',
            'Drain jetting',
            'Press-fit & solder',
          ],
        },
        {
          name: 'HVAC',
          skills: ['Split AC install', 'Furnace diagnostics', 'Refrigerant handling', 'Ductwork basics'],
        },
      ],
      extraSections: [
        extraSection('certifications', 'Licences & Certifications', {
          certifications: [
            {
              id: 'ph1',
              name: 'Journeyman Plumber Licence',
              issuer: 'Example State Licensing Board (fictional)',
              credentialId: 'PLB-000000',
            },
            {
              id: 'ph2',
              name: 'Refrigerant Handling Certificate',
              issuer: 'Example Environmental Agency Training (fictional)',
            },
          ],
        }),
      ],
    }),
});
