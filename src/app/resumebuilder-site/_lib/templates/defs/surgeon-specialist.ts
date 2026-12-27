import { defineTemplate } from '../define';
import { makeSample, extraSection } from '../sample-helpers';

export default defineTemplate({
  id: 'surgeon-specialist',
  name: 'Surgical Specialist',
  profession: 'Surgeon / Specialist',
  category: 'Healthcare',
  atsSafe: true,
  columns: 1,
  supportsPhoto: false,
  layout: 'single',
  header: 'monogram',
  heading: 'rule-under',
  fontPair: 'lora-plex',
  tokens: { accent: '#334155', palettes: ['#334155', '#7c2d12', '#0f766e', '#1d4ed8'] },
  sectionOrder: ['summary', 'certifications', 'experience', 'education', 'publications', 'skills'],
  why: 'Hospital credentialing committees verify fellowship, licence and operative volume before reading anything else. A restrained single column leads with registration and fellowships, then operative experience and publications in the order appointments panels expect.',
  sample: () =>
    makeSample({
      templateId: 'surgeon-specialist',
      name: 'Dr Priya Raman',
      headline: 'Consultant General Surgeon',
      email: 'priya.raman@example.com',
      phone: '+91 98000 00000',
      location: 'Bengaluru, India',
      region: 'south-asia',
      summary:
        'Consultant general surgeon with 11 years of operative practice, including 6 as a consultant. Performs 400+ procedures a year across elective and emergency lists, with a special interest in laparoscopic hernia and gallbladder surgery and audited outcomes below national benchmark complication rates.',
      experience: [
        {
          role: 'Consultant General Surgeon',
          org: 'City Institute of Medical Sciences (fictional)',
          location: 'Bengaluru',
          start: [2019, 4],
          current: true,
          bullets: [
            'Lead surgeon for elective general surgery: 400+ cases a year, day-case rate 78%',
            'Run the emergency laparotomy rota and the weekly surgical audit meeting',
            'Supervise 4 residents; structured theatre teaching rated excellent in trainee feedback',
          ],
        },
        {
          role: 'Senior Resident, General Surgery',
          org: 'Example Teaching Hospital (fictional)',
          location: 'Chennai',
          start: [2015, 6],
          end: [2019, 3],
          bullets: [
            'First assistant and primary operator across colorectal, HPB and trauma lists',
            'Set up the department’s prospective complications register',
          ],
        },
      ],
      education: [
        {
          institution: 'Example Medical University (fictional)',
          area: 'General Surgery',
          studyType: 'MS',
          start: [2012],
          end: [2015],
        },
        {
          institution: 'Example Medical University (fictional)',
          area: 'Medicine & Surgery',
          studyType: 'MBBS',
          start: [2006],
          end: [2011],
        },
      ],
      skillGroups: [
        {
          name: 'Operative',
          skills: [
            'Laparoscopic cholecystectomy',
            'Hernia repair (open & lap)',
            'Emergency laparotomy',
            'Endoscopy',
          ],
        },
        {
          name: 'Clinical practice',
          skills: ['Surgical audit', 'MDT leadership', 'Consent & risk communication', 'Trainee supervision'],
        },
      ],
      extraSections: [
        extraSection('certifications', 'Registration & Fellowships', {
          certifications: [
            {
              id: 'sg1',
              name: 'Medical Council Registration',
              issuer: 'Example State Medical Council (fictional)',
              credentialId: 'MED-000000',
            },
            {
              id: 'sg2',
              name: 'Fellowship in Minimal Access Surgery',
              issuer: 'Example College of Surgeons (fictional)',
            },
          ],
        }),
        extraSection('publications', 'Selected Publications', {
          publications: [
            {
              id: 'sg3',
              title: 'Day-case laparoscopic cholecystectomy: a 3-year unit audit',
              publisher: 'Example Journal of Surgery (fictional)',
            },
            {
              id: 'sg4',
              title: 'Reducing surgical-site infection in emergency laparotomy',
              publisher: 'Example Surgical Review (fictional)',
            },
          ],
        }),
      ],
    }),
});
