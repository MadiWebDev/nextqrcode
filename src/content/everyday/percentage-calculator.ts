import { p, ul, ol, note, table, type ToolContent } from './types';

export const content: ToolContent = {
  path: '/percentage-calculator',
  name: 'Percentage Calculator',
  title: 'Percentage Calculator: Percent Of, Change, Increase and Reverse',
  description:
    'Five percentage calculators in one page: percent of a number, what percent one number is of another, percentage change, adding a percentage, and finding the original before a percentage. With worked examples.',
  badge: 'Math Calculator',
  appCategory: 'EducationalApplication',
  lead: `Work out a percentage of a number, what share one value is of another, the percentage change between two values, a price after a percentage increase or discount, and the original amount before a percentage was added. Every result updates as you type.`,
  reviewed: 'December 2026',
  sections: [
    {
      id: 'five-calculators',
      title: 'The five calculations on this page',
      blocks: [
        p(
          `Most percentage questions in daily life fall into five patterns. The calculators above are set up for each pattern, with sample numbers filled in so you can see the idea immediately. Change the numbers, and the result updates as you type.`
        ),
        ol(
          `Percent of a number: "What is 15 percent of 200?" Used for tips, commissions, taxes, discounts and shares. The answer is 30.`,
          `What percent is one number of another: "30 is what percent of 120?" Used for test scores, completion rates, market share and budget shares. The answer is 25 percent.`,
          `Percentage change: "Change from 80 to 100." Used for price changes, salary raises, population growth and comparing results between two periods. The answer is a 25 percent increase.`,
          `Increase or decrease by a percentage: "250 increased by 20 percent." Used for adding sales tax or markup, applying a raise or subtracting a discount using a negative percentage. The answer is 300.`,
          `Reverse percentage: "What was the original if 120 is the amount after a 20 percent increase?" Used for removing tax from a total or finding the price before a markup. The answer is 100.`
        ),
        p(
          `Each one has a short formula, explained in the sections below, with worked examples and the mistakes most people make. If you only need an answer, use the tool. If you want to be able to do it yourself, the formulas are simple enough to do on paper or with the calculator on your phone.`
        ),
        note(
          `All calculations are done in your browser. The numbers you type are never uploaded or stored.`
        ),
      ],
    },
    {
      id: 'what-percent-means',
      title: 'What "percent" actually means',
      blocks: [
        p(
          `The word percent comes from the Latin per centum, meaning "by the hundred". A percentage is a fraction whose denominator is 100. So 25 percent means 25 out of every 100, which is the fraction 25/100, the decimal 0.25 and the simplified fraction 1/4. Converting between these forms is the first skill in percentage work.`
        ),
        table(
          ['Percent', 'Decimal', 'Fraction', 'Quick mental method'],
          ['1%', '0.01', '1/100', 'Move the decimal point two places left'],
          ['5%', '0.05', '1/20', 'Half of 10 percent'],
          ['10%', '0.10', '1/10', 'Move the decimal point one place left'],
          ['12.5%', '0.125', '1/8', 'Halve, halve, halve'],
          ['20%', '0.20', '1/5', 'Divide by 5, or double 10 percent'],
          ['25%', '0.25', '1/4', 'Divide by 4'],
          ['33.3%', '0.333', '1/3', 'Divide by 3'],
          ['50%', '0.50', '1/2', 'Halve it'],
          ['75%', '0.75', '3/4', 'Divide by 4, then multiply by 3'],
          ['100%', '1.00', '1', 'The whole amount'],
          ['150%', '1.50', '3/2', 'The whole plus half again']
        ),
        p(
          `To turn a percentage into a decimal, divide by 100: 18 percent is 0.18. To turn a decimal into a percentage, multiply by 100: 0.065 is 6.5 percent. A percentage can exceed 100. A price at 150 percent of its original is one and a half times the original, and a quantity that has grown by 200 percent has tripled, because the increase equals twice the starting amount.`
        ),
        p(
          `A percentage is always a share of something, called the base or the whole. The same percentage of two different bases gives two different amounts: 10 percent of 50 is 5, while 10 percent of 5,000 is 500. Most percentage errors come from confusing which number is the base, so it is worth asking in every problem: "percent of what?"`
        ),
      ],
    },
    {
      id: 'percent-of',
      title: 'How to find a percentage of a number',
      blocks: [
        p(
          `Formula: result = (percent ÷ 100) × number. For 15 percent of 200, divide 15 by 100 to get 0.15 and multiply by 200 to get 30.`
        ),
        p(
          `In everyday life, you often want an approximate answer quickly. The standard trick is to start with 10 percent, which is easy because you just shift the decimal point, then build up from there. To find 15 percent of a restaurant bill of 4,850: 10 percent is 485, half of that, 5 percent, is 242.5, and the total is 727.5. For 18 percent, take 10 percent (485), add 5 percent (242.5), then add roughly 3 percent (about 145.5), giving about 873. For 20 percent, double the 10 percent figure to get 970.`
        ),
        table(
          ['Tip rate', 'On a bill of 4,850', 'Mental route'],
          ['10%', '485', 'Move the decimal'],
          ['15%', '727.50', '10% plus half of that'],
          ['18%', '873', '20% minus 2% (970 − 97)'],
          ['20%', '970', 'Double the 10% figure']
        ),
        p(
          `Typical uses of this calculation include working out a sales tax amount, a commission on a sale, an interest charge for one period, the portion of a budget allocated to a category, the discount on a sale item and the salary increase promised by an employer. In each case the structure is the same: a rate applied to a base amount.`
        ),
        p(
          `A common mistake is to use the wrong base. A 15 percent commission on a sale of 200 is 30, but a 15 percent commission calculated on the profit rather than the price will be smaller. Always check what the percentage applies to in the contract or the quote.`
        ),
      ],
    },
    {
      id: 'what-percent-is',
      title: 'How to find what percent one number is of another',
      blocks: [
        p(
          `Formula: percent = (part ÷ whole) × 100. For 30 out of 120, divide 30 by 120 to get 0.25 and multiply by 100 to get 25 percent.`
        ),
        p(
          `This is the calculation behind test scores, completion rates, conversion rates, budget shares and survey results. A student who scores 68 out of 80 has 68 ÷ 80 = 0.85, which is 85 percent. A shop that receives 4,000 visitors and makes 120 sales has a conversion rate of 3 percent.`
        ),
        p(
          `When combining scores with different weights, do not simply average the percentages. If coursework counts for 30 percent of a grade and you scored 72, a project counts 20 percent and you scored 85, and the exam counts 50 percent and you scored 64, the weighted result is 0.3 × 72 + 0.2 × 85 + 0.5 × 64 = 70.6 percent. A plain average of 72, 85 and 64 would give about 73.7, which overstates the result because the lowest score has the largest weight.`
        ),
        p(
          `Be careful when the "whole" is not obvious. If a report says that 40 percent of employees are women and 15 percent of employees work part time, you cannot find the share of employees who are both part-time and women by multiplying, unless the two characteristics are independent, which is rarely stated. Percentages of different groups cannot be combined without knowing the underlying counts.`
        ),
      ],
    },
    {
      id: 'percentage-change',
      title: 'Percentage change, increase and decrease',
      blocks: [
        p(
          `Formula: change percent = (new − old) ÷ |old| × 100. From 80 to 100, the difference is 20, which is 25 percent of 80, so the change is +25 percent. From 100 to 80, the difference is −20, which is 20 percent of 100, so the change is −20 percent.`
        ),
        p(
          `Notice that the two directions give different percentages. This asymmetry causes real confusion in prices, investments and statistics. A share price that falls 50 percent must rise 100 percent to return to its starting point. A worker who takes a 10 percent pay cut and later receives a 10 percent raise ends up at 99 percent of the original salary, because the raise applies to the smaller number. As a general rule, the larger the fall, the larger the rise needed to recover.`
        ),
        table(
          ['Fall', 'Rise needed to recover'],
          ['10%', '11.1%'],
          ['20%', '25%'],
          ['33.3%', '50%'],
          ['50%', '100%'],
          ['75%', '300%'],
          ['90%', '900%']
        ),
        p(
          `Increases and decreases combined are also not additive. If a price rises 20 percent and then falls 20 percent, it ends at 0.96 of the original, a net fall of 4 percent, because 1.2 × 0.8 = 0.96. The same logic applies to growth over several periods: 5 percent growth every year for 10 years yields a total increase of about 62.9 percent, not 50, because each year's growth applies to a larger base. Growth of 10 percent per year for three years gives 1.1 × 1.1 × 1.1 = 1.331, a total increase of 33.1 percent.`
        ),
        p(
          `If the old value is zero, percentage change is undefined, because you cannot take a percentage of zero. In reports, this case is usually described in absolute terms or marked "not applicable". A negative old value also produces confusing results, so for quantities that can be negative, such as profit and loss, state the absolute change rather than a percentage.`
        ),
        p(
          `Finally, distinguish percent from percentage points. If an interest rate rises from 4 percent to 6 percent, it has risen by 2 percentage points, which is a 50 percent increase in the rate. News reports regularly mix these up, and the difference matters: a "2 percent rise" could mean either.`
        ),
      ],
    },
    {
      id: 'add-subtract',
      title: 'Adding a percentage: tax, markup, discounts and raises',
      blocks: [
        p(
          `Formula: new value = number × (1 + percent ÷ 100). To add 20 percent to 250, multiply by 1.20 to get 300. To subtract a percentage, use a negative: 250 reduced by 20 percent is 250 × 0.80 = 200.`
        ),
        p(
          `The multiplier method is quick and avoids calculating the percentage amount separately. Add 18 percent sales tax? Multiply by 1.18. Apply a 30 percent discount? Multiply by 0.70. Give an 8 percent raise to a salary of 120,000? Multiply by 1.08 to get 129,600.`
        ),
        p(
          `Discounts stack differently from what many shoppers expect. Two successive discounts of 30 percent and then 20 percent do not make 50 percent off. The first leaves 70 percent of the price and the second takes 20 percent of that, leaving 0.70 × 0.80 = 0.56 of the original, which is a total discount of 44 percent. Whenever a store advertises "extra 20 percent off already reduced prices", multiply the multipliers to find the real total.`
        ),
        ul(
          `Sales tax or VAT added to a net price: price × (1 + rate).`,
          `Discount from a list price: price × (1 − discount rate).`,
          `Markup on cost: cost × (1 + markup rate).`,
          `Annual salary after a raise: salary × (1 + raise rate).`,
          `Price after inflation of 6 percent for one year: price × 1.06.`
        ),
        p(
          `For the effect of inflation over time, repeat the multiplier. At 6 percent a year for five years, prices rise by a factor of about 1.338. Put the other way, the purchasing power of a fixed amount of cash falls to about 75 percent of its original value, a loss of about 25 percent.`
        ),
      ],
    },
    {
      id: 'reverse',
      title: 'Reverse percentages: finding the original amount',
      blocks: [
        p(
          `Formula: original = final ÷ (1 + percent ÷ 100). If 120 is the result after adding 20 percent, the original was 120 ÷ 1.20 = 100.`
        ),
        p(
          `This is the most commonly misunderstood percentage calculation. Many people try to find the original by subtracting the percentage from the final amount: 20 percent of 120 is 24, so they conclude that the original was 96. That is wrong, because the 20 percent was calculated on the original amount, not on the final amount. Divide by the multiplier instead.`
        ),
        p(
          `The classic use is removing tax from a tax-inclusive price. If a price of 11,800 includes 18 percent tax, the price before tax is 11,800 ÷ 1.18 = 10,000, and the tax is 1,800. A quick shortcut for the tax portion is the final price × rate ÷ (100 + rate), which also gives 1,800. The rate of 18 percent is used here only as an example; actual tax rates differ between countries and goods, and change over time, so use the rate that applies to you.`
        ),
        p(
          `Reverse calculations also apply to sale prices. If a jacket costs 3,500 after a 30 percent discount, its original price was 3,500 ÷ 0.70 = 5,000. In the tool, enter the discounted price and use a negative percentage, minus 30, to get this result.`
        ),
      ],
    },
    {
      id: 'business',
      title: 'Percentages in business: margin, markup and conversion',
      blocks: [
        p(
          `Two terms are routinely confused in pricing: markup and margin. Markup is the percentage added to the cost to arrive at the selling price. Margin is the share of the selling price that is profit. Suppose an item costs 80 and sells for 100. The profit is 20. The markup is 20 ÷ 80 = 25 percent, while the margin is 20 ÷ 100 = 20 percent. A seller who wants a 20 percent margin cannot simply add 20 percent to costs; adding 20 percent to an item that costs 80 gives 96, which has a margin of only about 16.7 percent. To reach a 20 percent margin, the markup must be 25 percent.`
        ),
        table(
          ['Desired margin', 'Markup required on cost'],
          ['10%', '11.1%'],
          ['20%', '25%'],
          ['25%', '33.3%'],
          ['30%', '42.9%'],
          ['40%', '66.7%'],
          ['50%', '100%']
        ),
        p(
          `Other common business percentages include the conversion rate (sales divided by visitors), churn (customers lost in a period divided by customers at the start), growth rate (the change in revenue between periods), and the share of costs in each category. When reading any of these, ask what the denominator is and whether it is comparable across periods. A conversion rate that doubles because traffic quality improved is different from one that doubles because the denominator fell.`
        ),
      ],
    },
    {
      id: 'common-errors',
      title: 'Common percentage mistakes and how to avoid them',
      blocks: [
        ul(
          `Using the wrong base. Always identify the number the percentage refers to. "20 percent more than 100" is 120, but "20 percent less than 120" is 96, not 100.`,
          `Adding percentages that apply to different bases. A 10 percent rise in one quarter and 10 percent in the next is 21 percent in total, not 20.`,
          `Treating a drop and a rise of the same percentage as cancelling out. They do not, as the table of recovery percentages shows.`,
          `Mixing up percent and percentage points. State which one you mean, especially for rates.`,
          `Rounding too early. Keep full precision through intermediate steps and round only the final result.`,
          `Forgetting that a percentage change from a very small base can look dramatic. A rise from 2 to 6 cases is a 200 percent increase but may still be a tiny absolute change.`,
          `Reading percentages without the underlying numbers. A claim such as "50 percent more likely" means little without knowing the baseline risk.`
        ),
        p(
          `A good habit is to estimate before calculating. If you are finding 18 percent of 4,850, you should expect something a little under 20 percent, which is 970, so an answer near 873 is plausible and an answer of 87 or 8,730 is clearly wrong. A quick sanity check catches decimal-point slips, which are by far the most common source of error.`
        ),
      ],
    },
    {
      id: 'rule-of-72',
      title: 'A handy shortcut: the rule of 72',
      blocks: [
        p(
          `The rule of 72 estimates how long it takes for a quantity to double at a given annual growth rate: divide 72 by the rate. At 6 percent growth, doubling takes about 12 years; at 8 percent, about 9 years; at 12 percent, about 6 years. The exact figures are 11.9, 9.0 and 6.1 years, so the rule is accurate to within a fraction of a year for typical rates.`
        ),
        p(
          `It works in either direction. If prices are rising at 4 percent a year, the cost of living doubles in about 18 years. If you want your savings to double in nine years, you need roughly 8 percent growth. The rule is an approximation for compound growth with a steady rate; it does not account for taxes, fees or varying returns, and it is not a forecast of any investment.`
        ),
        p(
          `For a precise answer, use the exact formula: years = ln(2) ÷ ln(1 + rate). For compound interest and savings projections, a dedicated compound interest calculator lets you add regular contributions and see the year-by-year growth.`
        ),
      ],
    },
  ],
  faqs: [
    {
      q: 'How do I calculate a percentage of a number?',
      a: `Divide the percentage by 100 and multiply by the number. For example, 15 percent of 200 is 0.15 × 200 = 30.`,
    },
    {
      q: 'How do I find the percentage change between two numbers?',
      a: `Subtract the old value from the new value, divide by the old value, and multiply by 100. A positive result is an increase and a negative result is a decrease.`,
    },
    {
      q: 'Why does a 50 percent fall need a 100 percent rise to recover?',
      a: `Because the rise applies to the smaller, reduced amount. If 100 falls by 50 percent to 50, a rise of 50 percent only gets it back to 75. You need to add 50, which is 100 percent of the new value.`,
    },
    {
      q: 'How do I remove tax from a price that includes tax?',
      a: `Divide the total by 1 plus the tax rate as a decimal. If the rate is 18 percent, divide by 1.18. The difference between the total and the result is the tax.`,
    },
    {
      q: 'What is the difference between markup and margin?',
      a: `Markup is profit as a percentage of cost, and margin is profit as a percentage of the selling price. An item costing 80 and sold for 100 has a 25 percent markup and a 20 percent margin.`,
    },
    {
      q: 'Do two discounts add up?',
      a: `No. Successive discounts multiply. A 30 percent discount followed by a 20 percent discount leaves 0.70 × 0.80 = 56 percent of the price, a total discount of 44 percent.`,
    },
    {
      q: 'What is the difference between percent and percentage points?',
      a: `Percentage points describe the arithmetic difference between two percentages, while percent describes a relative change. A rate rising from 4 percent to 6 percent is up 2 percentage points, or 50 percent.`,
    },
    {
      q: 'Can a percentage be more than 100?',
      a: `Yes. 150 percent means one and a half times the base amount, and an increase of 200 percent means the quantity has tripled.`,
    },
    {
      q: 'Why can I not calculate percentage change from zero?',
      a: `Because any percentage of zero is zero, the formula would divide by zero. In that case, describe the change in absolute terms instead.`,
    },
  ],
};
