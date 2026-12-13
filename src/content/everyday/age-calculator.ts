import { p, ul, ol, note, table, type ToolContent } from './types';

export const content: ToolContent = {
  path: '/age-calculator',
  name: 'Age Calculator',
  title: 'Age Calculator: Exact Age in Years, Months, Days and Hours',
  description:
    'Find your exact age in years, months and days, total days and hours lived, the weekday you were born and a countdown to your next birthday. Works for any date, including age on a past or future date.',
  badge: 'Date Calculator',
  appCategory: 'UtilitiesApplication',
  lead: `Enter a date of birth and the date you want to calculate for. You get exact age in years, months and days, the total number of months, weeks, days and hours, the day of the week you were born and how long until your next birthday.`,
  reviewed: 'December 2026',
  sections: [
    {
      id: 'what-it-shows',
      title: 'What the age calculator shows',
      blocks: [
        p(
          `The calculator turns two dates into a precise measurement of elapsed time. The first date is the date of birth. The second, which defaults to today but can be changed, is the date at which you want to know the age. That second field is what makes the tool useful beyond curiosity: you can find out how old someone was at a historical event, how old a child will be on the first day of school, or whether a person will meet an age requirement on a particular cut-off date.`
        ),
        ul(
          `Exact age: years, months and days, using calendar arithmetic, the way age is normally stated on forms and in conversation.`,
          `Totals: the whole number of months, weeks, days and hours between the two dates. These are handy for milestones and for children, whose age is often given in months or weeks.`,
          `Day of birth: the weekday on which the person was born. Many people know the date but not the day.`,
          `Next birthday: the date, the weekday, the age that will be reached and the number of days remaining.`
        ),
        p(
          `The calculation uses the Gregorian calendar, the civil calendar used in most of the world, and counts whole calendar days. It does not depend on time zone or on the time of day, because it works with dates alone. This keeps results stable: your age does not change by one day depending on where you happen to be when you check.`
        ),
        note(`The dates you enter stay in your browser and are not sent or saved anywhere.`),
      ],
    },
    {
      id: 'how-age-is-calculated',
      title: 'How age in years, months and days is calculated',
      blocks: [
        p(
          `Calculating an age sounds like simple subtraction, but calendar months have different lengths, so the method needs care. The standard approach subtracts the birth date from the target date in three columns, year, month and day, and borrows when a column goes negative, much like subtraction on paper.`
        ),
        ol(
          `Subtract the years: target year minus birth year.`,
          `Subtract the months: target month minus birth month.`,
          `Subtract the days: target day minus birth day.`,
          `If the day result is negative, borrow a month: reduce the month result by one and add the number of days in the month before the target date.`,
          `If the month result is now negative, borrow a year: reduce the year result by one and add 12 to the months.`
        ),
        p(
          `Consider someone born on 20 August 1990, and a target date of 5 March 2026. Years: 2026 − 1990 = 36. Months: 3 − 8 = −5. Days: 5 − 20 = −15. The day result is negative, so borrow a month: months becomes −6 and days becomes −15 plus the days in February 2026, which is 28, giving 13. The month result is still negative, so borrow a year: years becomes 35 and months becomes −6 + 12 = 6. The age is 35 years, 6 months and 13 days. You can check this by counting forward: 20 August 1990 plus 35 years is 20 August 2025; six months later is 20 February 2026; and 13 days after that is 5 March 2026.`
        ),
        p(
          `The days borrowed come from the month before the target date, not the month of birth. This is the convention used by most date libraries and most official age calculations, and it is what the tool uses. Other conventions exist, which means two programs can occasionally disagree by a day or two in the "days" part, particularly when the birth day is the 29th, 30th or 31st. The years and months, and the total number of days, are unaffected.`
        ),
      ],
    },
    {
      id: 'leap-years',
      title: 'Leap years and 29 February birthdays',
      blocks: [
        p(
          `A calendar year is not exactly 365 days. The Earth takes about 365.2422 days to orbit the Sun, so the Gregorian calendar adds a leap day, 29 February, in most years divisible by four. To keep the calendar aligned over centuries, it skips the leap day in years divisible by 100 unless they are also divisible by 400. So 2000 and 2024 were leap years, while 1900 and 2100 are not. Across a full 400-year cycle there are 146,097 days, which averages 365.2425 days per year.`
        ),
        p(
          `People born on 29 February, sometimes called leaplings or leapers, have a birthday that exists only in leap years, roughly one in four. For the age calculation itself, there is no ambiguity: a leapling born in 2000 is 24 years old on 29 February 2024 and 25 on 1 March 2025 at the latest. The question is when they officially turn a year older in non-leap years, and that depends on local convention. Some people and organisations celebrate on 28 February, others on 1 March. Different countries and legal contexts make different choices about when a leapling reaches a legal age such as 18, so check the rule that applies to your situation instead of assuming.`
        ),
        p(
          `This tool shows the next birthday of a 29 February birth on 1 March in non-leap years. The exact age in years, months and days follows the same borrowing method as for any other date.`
        ),
        p(
          `Leap years also explain why the number of days in a given number of years changes. Ten years can contain 3,652 or 3,653 days, depending on how many leap days fall in the span. If you are counting days between two dates for a contract, a pregnancy or a legal deadline, always use a date calculation rather than multiplying years by 365.`
        ),
      ],
    },
    {
      id: 'milestones',
      title: 'Totals and milestones: days, weeks, hours and more',
      blocks: [
        p(
          `Expressing age in other units can be surprisingly meaningful. Babies are measured in weeks and months, athletes and trainers sometimes track training age, and many people enjoy milestones like their 10,000th day. The calculator shows total months, weeks, days and hours, based on whole calendar days.`
        ),
        table(
          ['Milestone', 'Approximate age', 'Notes'],
          [
            '1,000 days',
            '2 years, 9 months',
            'The point at which many children are entering toddlerhood',
          ],
          ['10,000 days', 'about 27.4 years', 'Divide 10,000 by 365.2425'],
          ['20,000 days', 'about 54.8 years', 'A midlife milestone'],
          ['25,000 days', 'about 68.4 years', 'Close to common retirement ages'],
          ['1 billion seconds', 'about 31.7 years', 'Roughly 11,574 days'],
          ['1 million hours', 'about 114 years', 'Beyond any verified human lifespan']
        ),
        p(
          `To find the date of a day milestone, add the number of days to the date of birth. For example, someone born on 15 May 1990 reaches one billion seconds, 11,574 days and about 2 hours, in January 2022. Because seconds depend on the exact time of birth, the tool works in days, so this is the one milestone you may need to refine by the hour.`
        ),
        p(
          `Totals also help with practical planning. A parent can express a baby's age in weeks, which is how health services usually track growth in the first months. A coach can calculate the exact age on the first day of a season. A student planning a gap year can count the days until an eligibility date. If your count seems a day out, check whether you are counting the start day, the end day, both or neither, because the tool counts the difference between the two dates, so the day of birth itself is day zero.`
        ),
      ],
    },
    {
      id: 'age-on-a-date',
      title: 'Calculating age on a specific date',
      blocks: [
        p(
          `Many official requirements are tied to age on a cut-off date rather than today. School admission, sports categories, scholarships, competitions, voting registration and some insurance products often define eligibility as "aged X on or before date Y". The second date field lets you check this exactly.`
        ),
        p(
          `Take a school that admits children who are five years old by 31 March. A child born on 12 April 2021 will be 4 years, 11 months and 19 days old on 31 March 2026, so they would not qualify that year, while a child born on 31 March 2021 would turn exactly five on the cut-off day and would qualify. Because the rule is stated by date, a difference of one day can change the outcome, so it is worth running the numbers rather than estimating.`
        ),
        p(`The same approach answers historical and planning questions:`),
        ul(
          `How old was a historical figure at a famous event? Enter their birth date and the event date.`,
          `How old will a child be on the day of an exam, a wedding or a trip next year?`,
          `How long has someone been in a job or marriage? Treat the start date as the birth date.`,
          `How old is a building, a business or a tree, if you know the date it was founded or planted?`
        ),
        p(
          `If you need the result for an official form, always compare against the rule on the form itself. Some forms ask for age on the day of application, others on 1 January or on a stated date, and some count completed years while others count years started. The calculator reports completed years, which is the usual meaning of age in English-speaking countries and in most legal systems.`
        ),
      ],
    },
    {
      id: 'cultural-differences',
      title: 'Other ways of counting age and other calendars',
      blocks: [
        p(
          `Not everyone counts age the same way. Traditionally in parts of East Asia, a person was considered one year old at birth, because the time in the womb was counted, and gained a year on the lunar new year rather than on their birthday. A baby born in December could therefore be two years old a few weeks later. South Korea, where this system was most widely used, changed its civil and administrative rules in June 2023 so that the international system of counting completed years is the standard for legal and official purposes, although traditional counting still appears in casual conversation. If you are dealing with documents from an older source or from a region that uses other conventions, check which system was used.`
        ),
        p(
          `Calendars differ as well. The Islamic Hijri calendar is lunar, with twelve months of 29 or 30 days making a year of about 354 days, roughly 11 days shorter than a Gregorian year. A person's age counted in Hijri years is therefore a little larger: someone who is 50 Gregorian years old is about 51.5 in Hijri years. The Hijri date of birth is used in some official records in Muslim-majority countries. Other calendars, such as the Persian solar Hijri, the Hebrew, the Chinese and the Indian national calendars, have their own rules. This tool accepts Gregorian dates only. If you only have a date in another calendar, convert it to Gregorian first, using an authoritative converter, and be aware that the Islamic calendar's start of month depends on moon sighting in some places.`
        ),
        p(
          `Finally, date formats cause avoidable mistakes. The text 03/04/2026 means 3 April in much of the world and 4 March in the United States. The date picker in this tool avoids the problem by using your browser's own format and an unambiguous internal representation. When copying dates from documents, double-check the order of day and month, especially for dates where both numbers are 12 or below.`
        ),
      ],
    },
    {
      id: 'children-and-babies',
      title: 'Age for babies and young children',
      blocks: [
        p(
          `For infants, age is usually expressed in weeks and then months, because development changes rapidly in the first two years. A baby born 100 days ago is about 14 weeks old and 3 months and a few days. The totals shown by the tool, weeks and months, give you these figures directly.`
        ),
        p(
          `Parents of premature babies sometimes hear about corrected age or adjusted age. This is the age the child would be if they had been born on their due date, and clinicians may use it when assessing development in the first couple of years. You can estimate it by calculating the baby's age from the due date rather than the birth date, but the interpretation of milestones belongs to the child's doctor or health visitor, not to a calculator. Use the tool for the arithmetic and ask your healthcare provider about what the number means for your child.`
        ),
        p(
          `Vaccination schedules, school entry and many childcare policies are also defined by age on a date. For these, use the age-on-a-date feature, and confirm the rule with the relevant clinic, school or agency, since local rules differ and change.`
        ),
      ],
    },
    {
      id: 'practical-uses',
      title: 'Practical uses for exact age',
      blocks: [
        ul(
          `Forms and applications that ask for age on the date of application.`,
          `Insurance, pensions and savings products whose terms depend on age at a certain date.`,
          `Sports and competitions with age groups, where age on a fixed date, often the start of the season, decides the category.`,
          `Planning retirement: find the date you reach a particular age, and the number of days remaining.`,
          `Genealogy and history: work out ages in historical records, remembering that records may use different calendars or conventions.`,
          `Pets and animals: age in years, months and days helps with vet schedules. The popular rule that one dog year equals seven human years is a myth, because dogs age faster in early life and the rate varies by size and breed; ask your vet for guidance.`,
          `Celebrations: count down to a birthday or anniversary, and find which weekday it falls on.`
        ),
        p(
          `For legal purposes, such as proving age to a government agency, do not rely on an online calculator. Use the official documents and the agency's own rules. The tool is meant for quick, accurate arithmetic and planning, not as a legal determination.`
        ),
      ],
    },
    {
      id: 'date-differences',
      title: 'Beyond age: counting the time between any two dates',
      blocks: [
        p(
          `Because the arithmetic is the same, you can use the tool for any elapsed-time question, not just a person's age. A few rules of thumb prevent the most common errors.`
        ),
        ul(
          `Inclusive or exclusive. The difference between 1 June and 10 June is 9 days. If a rental, hotel stay or contract counts both the first and the last day, it is 10 days. Always check how the document counts.`,
          `Adding months is ambiguous at month ends. One month after 31 January is not a clearly defined date, since February has fewer days. Systems usually pick the last day of February, but you should check the convention for any legal or financial deadline.`,
          `Business days differ from calendar days. The tool counts every calendar day. For deadlines that exclude weekends and public holidays, count the working days separately, and remember that holidays differ by country and region.`,
          `Time of day matters for hours. This tool reports hours as whole days multiplied by 24, so it does not account for the time of birth or daylight saving changes. For precise durations in hours or minutes, use a tool that accepts times and time zones.`,
          `Rounding. Statements such as "about 3 years" are rounded for readability. For anything where one day matters, use the exact years, months and days.`
        ),
        p(
          `For recurring dates, such as anniversaries, the same borrowing logic gives the number of years completed. A company founded on 1 September 2011 turns 15 on 1 September 2026, and on 30 November 2026 it is 15 years, 2 months and 29 days old. Use the next-birthday countdown to plan a celebration, and the totals to report progress in a report or a newsletter.`
        ),
      ],
    },
    {
      id: 'accuracy-tips',
      title: 'Tips for accurate results',
      blocks: [
        ol(
          `Enter the birth date exactly as it appears on an official document, in the order day, month, year as shown by the date picker.`,
          `Check the "calculate age on" date. If you changed it earlier, reset it to today for current age.`,
          `If the result looks one day off, remember that the day count is a difference between dates. Counting both end dates inclusively would add one.`,
          `For people born near midnight in another time zone, the civil date on the birth certificate is the one to use.`,
          `For dates before 1582, when the Gregorian calendar was introduced, different countries used the Julian calendar for centuries. The tool applies Gregorian rules to all dates, so results for early historical dates may differ from contemporary records.`,
          `Do not use the totals as a legal measure of time. Contracts often define periods by their own rules.`
        ),
        p(
          `If you want the age of an event or a company rather than a person, enter its start date as the birth date. The wording will say "age", but the arithmetic is the same: elapsed years, months and days between two dates.`
        ),
      ],
    },
  ],
  faqs: [
    {
      q: 'How do you calculate age from a date of birth?',
      a: `Subtract the birth year, month and day from the target date's year, month and day. If the days are negative, borrow the length of the previous month; if the months are negative, borrow a year. The result is the age in completed years, months and days.`,
    },
    {
      q: 'Does the calculator account for leap years?',
      a: `Yes. Total days are counted using real calendar dates, so leap days are included. For 29 February birthdays, the next birthday in a non-leap year is shown as 1 March.`,
    },
    {
      q: 'Can I calculate age on a past or future date?',
      a: `Yes. Change the "calculate age on" field to any date on or after the date of birth, which is useful for eligibility cut-offs and planning.`,
    },
    {
      q: 'Why do two age calculators sometimes differ by a day?',
      a: `The difference usually comes from how the days part is borrowed when the birth day is later in the month than the target day, especially for the 29th to 31st. Total days and the years and months are the same.`,
    },
    {
      q: 'Is Hijri age different from Gregorian age?',
      a: `Yes. The Hijri year is about 11 days shorter, so Hijri age is slightly larger over time. This tool uses Gregorian dates only, so convert Hijri dates first.`,
    },
    {
      q: 'What is the day of the week I was born?',
      a: `The result panel shows the weekday for the date of birth you enter, calculated from the Gregorian calendar.`,
    },
    {
      q: 'Is my date of birth stored?',
      a: `No. The calculation runs in your browser and nothing is uploaded or saved.`,
    },
    {
      q: 'Can I use this for official or legal age proof?',
      a: `No. It is a convenience tool. For official purposes, rely on documents such as a birth certificate and on the rules of the agency that requires the proof.`,
    },
  ],
};
