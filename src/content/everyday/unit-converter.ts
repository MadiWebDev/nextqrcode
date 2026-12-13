import { p, ul, ol, note, table, type ToolContent } from './types';

export const content: ToolContent = {
  path: '/unit-converter',
  name: 'Unit Converter',
  title: 'Unit Converter: Length, Weight, Temperature, Area, Volume, Speed and Data',
  description:
    'Convert length, weight, temperature, volume, area, speed, time and data storage units, including marla, kanal, tola and maund. Uses exact international definitions and shows every conversion at once.',
  badge: 'Everyday Tool',
  appCategory: 'UtilitiesApplication',
  lead: `Pick a measurement type, enter a value and choose the units. You see the converted result and a full list of equivalents in every unit of that type, using exact international definitions, plus the South Asian land and weight units many people need: marla, kanal, tola, seer and maund.`,
  reviewed: 'December 2026',
  sections: [
    {
      id: 'what-it-converts',
      title: 'What this unit converter covers',
      blocks: [
        p(
          `The converter handles eight kinds of measurement. For each one you can choose any pair of units, swap them with one click and see the value expressed in every other unit of the same type at the same time, which saves repeated lookups when you are comparing several systems.`
        ),
        ul(
          `Length: millimetre, centimetre, metre, kilometre, inch, foot, yard, mile and nautical mile.`,
          `Weight and mass: milligram, gram, kilogram, tonne, ounce, pound, stone, and the traditional South Asian tola, seer and maund.`,
          `Volume: millilitre, litre, cubic metre, teaspoon, tablespoon, fluid ounce, cup, and both the US and UK gallon.`,
          `Area: square metre, square kilometre, square foot, square yard, acre, hectare, and the marla and kanal used in land transactions in Pakistan.`,
          `Temperature: Celsius, Fahrenheit and Kelvin.`,
          `Speed: metres per second, kilometres per hour, miles per hour, knots and feet per second.`,
          `Time: seconds, minutes, hours, days, weeks and years.`,
          `Data storage: bytes up to terabytes in both the decimal (kilobyte, megabyte) and binary (kibibyte, mebibyte) conventions.`
        ),
        p(
          `The factors behind the tool are exact international definitions wherever they exist. An inch is defined as exactly 25.4 millimetres, a pound as exactly 0.45359237 kilograms and a mile as exactly 1,609.344 metres, so the converter does not accumulate rounding error from approximate rules of thumb. Results are shown with up to ten significant digits and then trimmed of unnecessary zeros, so you can read them quickly while still keeping enough precision for engineering and cooking alike.`
        ),
        note(
          `The calculations run entirely in your browser. Nothing you type is uploaded or stored.`
        ),
      ],
    },
    {
      id: 'how-conversion-works',
      title: 'How unit conversion works',
      blocks: [
        p(
          `Almost every unit conversion is a multiplication by a fixed factor. If one inch equals 2.54 centimetres, then to convert inches to centimetres you multiply by 2.54, and to go the other way you divide by 2.54. The converter uses a slightly more general method that works for any pair of units: each unit in a category is stored as its size relative to a base unit, such as the metre for length or the kilogram for mass. To convert from unit A to unit B, it multiplies by A's size in base units, then divides by B's size in base units.`
        ),
        p(
          `For example, to convert 5 miles into kilometres, a mile is 1,609.344 metres and a kilometre is 1,000 metres, so the result is 5 × 1,609.344 ÷ 1,000 = 8.04672 kilometres. Because every unit goes through the same base, you do not need a separate formula for every pair, and adding a new unit means adding one number.`
        ),
        p(
          `You can use the same idea on paper, which is called dimensional analysis. Write the quantity as a fraction and multiply by conversion fractions that equal one, arranged so that unwanted units cancel. Converting 90 kilometres per hour into metres per second becomes 90 km/h × 1,000 m/km × 1 h/3,600 s, which equals 25 m/s. Checking that units cancel to leave what you want is the best defence against mistakes, because an answer in the wrong unit is immediately visible.`
        ),
        p(
          `Temperature is the exception, because Celsius, Fahrenheit and Kelvin do not share the same zero point. Converting between them needs an addition or subtraction as well as a multiplication, which is why the tool treats temperature separately.`
        ),
      ],
    },
    {
      id: 'length',
      title: 'Length and distance: metric, imperial and nautical',
      blocks: [
        p(
          `The metric system measures length in metres, based on the distance light travels in a tiny fraction of a second, and scales by powers of ten: a kilometre is 1,000 metres, and a millimetre is one thousandth of a metre. Almost every country uses it for everyday measurement, and science uses it everywhere. The United States, and to varying degrees the United Kingdom, still use inches, feet, yards and miles in daily life, so conversions between the two systems are common in shopping, travel, construction and sport.`
        ),
        p(
          `Since 1959 the imperial units have been defined in terms of metric ones: one yard is exactly 0.9144 metres, one foot is exactly 0.3048 metres and one inch is exactly 25.4 millimetres. A mile is 5,280 feet, which is exactly 1,609.344 metres. The nautical mile, used in aviation and shipping, is exactly 1,852 metres, originally derived from one minute of latitude, and a knot is one nautical mile per hour.`
        ),
        table(
          ['From', 'To', 'Multiply by'],
          ['inches', 'centimetres', '2.54'],
          ['feet', 'metres', '0.3048'],
          ['yards', 'metres', '0.9144'],
          ['miles', 'kilometres', '1.609344'],
          ['kilometres', 'miles', '0.621371'],
          ['nautical miles', 'kilometres', '1.852']
        ),
        p(
          `Everyday examples help to build a feel for the sizes. A standard door is about 2 metres or 6 feet 7 inches tall. A football pitch is roughly 100 metres, close to 110 yards. A marathon is 42.195 kilometres, or about 26.2 miles. If a height is given as 5 feet 9 inches, convert in two steps: 5 × 12 + 9 = 69 inches, and 69 × 2.54 = 175.26 centimetres. The converter handles decimal feet, so 5.75 feet is 175.26 centimetres as well.`
        ),
        p(
          `A footnote for surveyors: in the United States there was also a slightly different survey foot, about two parts per million longer than the international foot. It was retired for general use at the end of 2022 but still appears in older land records. For ordinary conversions the difference is far below anything you would notice.`
        ),
      ],
    },
    {
      id: 'weight',
      title: 'Weight and mass, including tola, seer and maund',
      blocks: [
        p(
          `Strictly speaking, mass measures how much matter an object contains, while weight is the force of gravity on it. In daily life people use the word weight for both, and the units kilogram and pound are units of mass. The converter uses them in that everyday sense.`
        ),
        p(
          `One pound is exactly 0.45359237 kilograms, so a kilogram is about 2.2046 pounds. There are 16 ounces in a pound, and an ounce is exactly 28.349523125 grams. In Britain and Ireland, people often state body weight in stones: one stone is 14 pounds, or 6.35 kilograms, so a person who weighs 11 stone and 7 pounds weighs 161 pounds, or about 73 kilograms.`
        ),
        table(
          ['Unit', 'In kilograms', 'Notes'],
          ['1 pound', '0.45359237', 'Exact'],
          ['1 ounce', '0.028349523', 'Exact: 1/16 pound'],
          ['1 stone', '6.35029318', '14 pounds'],
          ['1 tola', '0.011663804', 'About 11.664 grams; used for gold and silver'],
          ['1 seer', '0.933105', 'About 933 grams; 1/40 of a maund'],
          ['1 maund', '37.3242', '40 seer; about 82.3 pounds']
        ),
        p(
          `In Pakistan and India, traditional units remain in everyday use for gold and for agricultural produce. A tola is about 11.664 grams and is the standard unit for quoting the price of gold, so a quoted price per tola is easy to convert to a price per gram by dividing by 11.664. The older maund, divided into 40 seers, is used for crops such as wheat and cotton. Different regions and periods used different maund sizes, and the figure in this tool, 37.3242 kilograms, is the standardised value that came into use with the metric transition in Pakistan. If you are working with a contract that refers to a local maund, check what weight it assumes.`
        ),
        p(
          `For cooking, grams are more precise than cups. A cup of flour can weigh anywhere between 120 and 150 grams depending on how it is scooped, which is why many recipes now list weights. When a recipe from the United States gives ounces, remember that it may mean either ounces of weight or fluid ounces of volume, a frequent source of confusion.`
        ),
      ],
    },
    {
      id: 'temperature',
      title: 'Temperature: Celsius, Fahrenheit and Kelvin',
      blocks: [
        p(
          `The three common scales are defined by different reference points. On the Celsius scale, water freezes at 0 degrees and boils at 100 degrees at standard atmospheric pressure. On the Fahrenheit scale, used mainly in the United States, those points are 32 and 212 degrees. The Kelvin scale, used in science, starts at absolute zero, the lowest possible temperature, and its degrees are the same size as Celsius degrees, so kelvin equals Celsius plus 273.15.`
        ),
        table(
          ['To convert', 'Formula'],
          ['Celsius to Fahrenheit', '°F = °C × 9/5 + 32'],
          ['Fahrenheit to Celsius', '°C = (°F − 32) × 5/9'],
          ['Celsius to Kelvin', 'K = °C + 273.15'],
          ['Kelvin to Celsius', '°C = K − 273.15'],
          ['Fahrenheit to Kelvin', 'K = (°F − 32) × 5/9 + 273.15']
        ),
        p(
          `Useful reference points: 0 °C is 32 °F, 20 °C is 68 °F, normal human body temperature of about 37 °C is 98.6 °F, 100 °C is 212 °F, and minus 40 is the same on both scales. A mental shortcut for rough conversions from Celsius to Fahrenheit is to double the number and add 30; for 20 °C that gives 70 °F, close to the exact 68 °F.`
        ),
        p(
          `Because the zero points differ, you cannot convert a temperature difference the same way as a temperature. A rise of 10 degrees Celsius is a rise of 18 degrees Fahrenheit, because only the scaling applies. Mixing the two up leads to errors in weather reports, laboratory notes and heating calculations.`
        ),
        table(
          ['Oven setting (°C)', 'Approx. °F', 'Description'],
          ['150', '300', 'Slow, for long baking'],
          ['180', '356', 'Moderate, standard for cakes and biscuits'],
          ['200', '392', 'Hot, for roasting and pastry'],
          ['220', '428', 'Very hot, for pizza and bread']
        ),
        p(
          `Fan-assisted ovens typically need a temperature about 20 °C lower than conventional ones, so check the manufacturer's guidance rather than relying on a conversion alone.`
        ),
      ],
    },
    {
      id: 'volume',
      title: 'Volume and cooking measures',
      blocks: [
        p(
          `Volume units are the most confusing group, because the same name can mean different amounts in different countries. The US gallon is exactly 3.785411784 litres, while the imperial gallon used in the United Kingdom is exactly 4.54609 litres, about 20 percent bigger. The US fluid ounce is 29.5735 millilitres and the imperial fluid ounce is 28.4131 millilitres. A US pint holds 16 US fluid ounces, but an imperial pint holds 20 imperial ounces, so a pint of beer in Britain is larger than a US pint.`
        ),
        table(
          ['Measure', 'Millilitres (US)', 'Notes'],
          ['1 teaspoon', '4.93', 'Often rounded to 5 ml in recipes'],
          ['1 tablespoon', '14.79', 'Often rounded to 15 ml; Australia uses 20 ml'],
          ['1 fluid ounce', '29.57', 'US customary'],
          ['1 cup', '236.59', 'Metric cups in some countries are exactly 250 ml'],
          ['1 pint (16 fl oz)', '473.18', 'Imperial pint is 568.26 ml'],
          ['1 gallon', '3,785.41', 'Imperial gallon is 4,546.09 ml']
        ),
        p(
          `When a recipe or a fuel economy figure comes from abroad, check which system it uses before converting. A car that does 30 miles per US gallon does about 36 miles per imperial gallon, which is why fuel economy figures from the two countries are not directly comparable. In cooking, rounding teaspoon and tablespoon sizes to 5 and 15 millilitres is fine for most recipes, but accuracy matters for baking and for medicines. For liquid medicine, always use the measuring device supplied with it and follow the dose on the label or from a health professional rather than converting from household spoons.`
        ),
      ],
    },
    {
      id: 'area-and-land',
      title: 'Area and land: square feet, acres, marla and kanal',
      blocks: [
        p(
          `Area units are the squares of length units, so converting them involves squared factors. One square foot is 0.3048 × 0.3048 = 0.09290304 square metres, and one square yard, which is nine square feet, is 0.83612736 square metres. A hectare is 10,000 square metres, and an acre is exactly 4,046.8564224 square metres, which is 43,560 square feet.`
        ),
        p(
          `Land in Pakistan is commonly measured in marla and kanal. By the standard used in most revenue records, a marla is 272.25 square feet, which is 25.2929 square metres or 30.25 square yards, and a kanal is 20 marla, which is 5,445 square feet, 505.857 square metres or 605 square yards. Eight kanal make one acre. These figures are the standard values used by the converter.`
        ),
        table(
          ['Unit', 'Square feet', 'Square metres', 'Square yards'],
          ['1 marla', '272.25', '25.29', '30.25'],
          ['5 marla', '1,361.25', '126.46', '151.25'],
          ['10 marla', '2,722.5', '252.93', '302.5'],
          ['1 kanal (20 marla)', '5,445', '505.86', '605'],
          ['8 kanal = 1 acre', '43,560', '4,046.86', '4,840']
        ),
        note(
          `Marla sizes are not identical everywhere. Some housing schemes, cities and provinces use a different marla, for example 225 square feet in certain areas, and local authorities may define plot sizes in their own terms. For any purchase, rely on the area written on the title documents and ask the relevant authority which standard applies, rather than on a generic conversion.`
        ),
        p(
          `If you are comparing a plot priced per marla with another priced per square foot, convert both to the same unit first. A plot at a million per marla is about 3,673 per square foot, and a million per kanal is about 184 per square foot, so the unit changes the price by a factor of twenty.`
        ),
      ],
    },
    {
      id: 'speed-time-data',
      title: 'Speed, time and digital storage',
      blocks: [
        p(
          `Speed combines a length and a time unit. To convert kilometres per hour to metres per second, divide by 3.6, and to go the other way multiply by 3.6. A speed of 100 km/h is 27.8 m/s, or 62.1 miles per hour. One mile per hour is exactly 0.44704 metres per second. A knot is a nautical mile per hour, about 1.852 km/h, so 20 knots is a little over 37 km/h.`
        ),
        p(
          `In the time converter, a year is taken as 365.2425 days, the average length of a Gregorian calendar year, so a year is 31,556,952 seconds. Calendar months vary in length, so they are not offered as a fixed unit. If you need an exact number of days between two dates, use a date calculator, not a conversion factor.`
        ),
        p(
          `Digital storage has a special trap. Manufacturers of drives and networks use decimal prefixes: a kilobyte is 1,000 bytes, a megabyte is 1,000,000 bytes and a gigabyte is 1,000,000,000 bytes. Operating systems and memory use powers of two: a kibibyte is 1,024 bytes, a mebibyte is 1,024 squared and a gibibyte is 1,073,741,824 bytes. Some operating systems report binary sizes while labelling them with the decimal symbols, which is why a drive sold as 500 GB shows up as about 465.7 GB on screen. Nothing is missing; the two systems count differently. Use the GB row for the size on the box and the GiB row for what the computer displays.`
        ),
        table(
          ['Unit', 'Bytes', 'Convention'],
          ['1 KB', '1,000', 'Decimal (SI)'],
          ['1 KiB', '1,024', 'Binary (IEC)'],
          ['1 MB', '1,000,000', 'Decimal'],
          ['1 MiB', '1,048,576', 'Binary'],
          ['1 GB', '1,000,000,000', 'Decimal'],
          ['1 GiB', '1,073,741,824', 'Binary'],
          ['1 TB', '1,000,000,000,000', 'Decimal; about 0.909 TiB']
        ),
        p(
          `Network speeds are measured in bits per second, not bytes, and there are eight bits in a byte. A 100 megabit per second connection therefore transfers at most 12.5 megabytes per second, and real-world speeds are lower because of protocol overhead.`
        ),
      ],
    },
    {
      id: 'costly-mistakes',
      title: 'When unit mistakes become expensive',
      blocks: [
        p(
          `Unit confusion is not just a classroom problem. In 1999, NASA's Mars Climate Orbiter was lost after one team's software produced thrust data in pound-force seconds while another team's software expected newton-seconds. The mismatch of about a factor of 4.45 caused the spacecraft to approach Mars on a trajectory too low, and it was destroyed in the atmosphere. In 1983, an Air Canada Boeing 767, later nicknamed the Gimli Glider, ran out of fuel mid-flight because the fuel load had been calculated using pounds in place of kilograms. The crew managed a successful emergency landing at a disused airfield, but the incident became a standard case study in measurement safety.`
        ),
        p(
          `Everyday versions of the same error happen all the time: medication doses mixed up between milligrams and micrograms, recipes ruined by confusing tablespoons and teaspoons, furniture ordered in the wrong size because inches were read as centimetres, or a property bought on the assumption of the wrong marla size. A few habits prevent most of them.`
        ),
        ol(
          `Always write the unit next to the number, and never leave it out of notes, messages or spreadsheets.`,
          `Convert everything to one system before comparing or adding quantities.`,
          `Estimate the answer first. A person who is 1.75 metres tall is not 175 feet or 0.175 miles, and a quick check catches a misplaced decimal.`,
          `Check which variant of a unit applies, such as US or UK gallon, decimal or binary megabyte, or the local marla.`,
          `Keep extra digits during calculation and round only the final answer.`,
          `For safety-critical tasks such as medicine, construction or fuel, use the original source's units and have someone double-check.`
        ),
      ],
    },
    {
      id: 'quick-reference',
      title: 'Handy conversions to remember',
      blocks: [
        table(
          ['Quantity', 'Approximate equivalent'],
          ['1 inch', '2.54 cm'],
          ['1 foot', '30.48 cm'],
          ['1 metre', '3.281 feet'],
          ['1 kilometre', '0.6214 miles'],
          ['1 kilogram', '2.2046 pounds'],
          ['1 pound', '453.6 grams'],
          ['1 litre', '0.2642 US gallons, 1.76 UK pints'],
          ['1 US gallon', '3.785 litres'],
          ['1 acre', '0.4047 hectares'],
          ['1 hectare', '2.471 acres'],
          ['100 km/h', '62.14 mph'],
          ['0 °C / 100 °C', '32 °F / 212 °F']
        ),
        p(
          `For quick mental estimates, remember that a kilometre is about five eighths of a mile, a kilogram is a little over two pounds, a litre is a little more than a US quart, and 30 centimetres is about a foot. Use the converter when accuracy matters, and use the estimates to sanity-check what it tells you.`
        ),
      ],
    },
  ],
  faqs: [
    {
      q: 'How accurate is the converter?',
      a: `It uses exact international definitions where they exist, such as 25.4 mm per inch and 0.45359237 kg per pound, and shows up to ten significant digits. Regional units such as the marla and maund use commonly adopted values, which can differ by region.`,
    },
    {
      q: 'How many square feet are in a marla?',
      a: `In the standard used in most Pakistani revenue records, one marla is 272.25 square feet, and a kanal is 20 marla or 5,445 square feet. Some areas use different sizes, so confirm with the documents for your plot.`,
    },
    {
      q: 'How do I convert Celsius to Fahrenheit?',
      a: `Multiply by 9/5 and add 32. For example, 25 °C is 25 × 1.8 + 32 = 77 °F. The converter does this when you choose the temperature tab.`,
    },
    {
      q: 'What is the difference between a US and UK gallon?',
      a: `A US gallon is 3.785 litres and an imperial gallon is 4.546 litres, about 20 percent larger. Fuel economy and recipes need to specify which one is meant.`,
    },
    {
      q: 'Why does my 1 TB drive show less space?',
      a: `Manufacturers count a terabyte as 1,000,000,000,000 bytes, while many operating systems count in binary units of 1,024. 1 TB is about 0.909 TiB, so about 931 GiB, which is what the system displays.`,
    },
    {
      q: 'What is a tola?',
      a: `A tola is a traditional South Asian unit of weight used mainly for gold and silver, equal to about 11.664 grams.`,
    },
    {
      q: 'How do I convert km/h to m/s?',
      a: `Divide by 3.6. For example 90 km/h is 25 m/s. To convert m/s to km/h, multiply by 3.6.`,
    },
    {
      q: 'Does it convert currency?',
      a: `No. Exchange rates change constantly and need a live data source. This tool converts physical units that have fixed definitions.`,
    },
    {
      q: 'Is anything sent to a server?',
      a: `No. All conversions are calculated in your browser, and nothing you enter is stored.`,
    },
  ],
};
