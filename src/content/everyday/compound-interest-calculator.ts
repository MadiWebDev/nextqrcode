import { p, ul, ol, note, table, type ToolContent } from './types';

export const content: ToolContent = {
  path: '/compound-interest-calculator',
  name: 'Compound Interest Calculator',
  title: 'Compound Interest Calculator with Monthly Contributions and Inflation',
  description:
    'See how savings or investments grow with compound interest. Add a starting amount, monthly contributions, a rate, a time horizon, different compounding frequencies and an optional inflation adjustment.',
  badge: 'Finance Calculator',
  appCategory: 'FinanceApplication',
  lead: `Enter a starting amount, a monthly contribution, an annual rate and a number of years to see what compounding can do. The tool shows the future value, how much came from your own money and how much from interest, a year-by-year table and, optionally, the result in today's purchasing power.`,
  reviewed: 'December 2026',
  sections: [
    {
      id: 'what-is-compound-interest',
      title: 'What compound interest is',
      blocks: [
        p(
          `Compound interest means earning interest on your interest. With simple interest, you earn a fixed amount each period calculated only on the original deposit. With compound interest, the interest earned in each period is added to the balance, and the next period's interest is calculated on that larger balance. Over short periods the difference is small. Over long periods it becomes enormous, which is why the effect is sometimes described as the most powerful force in personal finance, a phrase often attributed, without solid evidence, to famous people. Whoever said it, the arithmetic is real.`
        ),
        p(
          `Consider 100,000 invested at 8 percent a year for ten years. With simple interest you earn 8,000 each year and finish with 180,000. With annual compounding the balance after the first year is 108,000, after the second year 116,640, and after ten years about 215,892. The extra 35,892 is interest earned on previously earned interest. Stretch the period to twenty years and simple interest gives 260,000 while compounding gives about 466,096; at thirty years, 340,000 against about 1,006,266. The gap widens faster each year, because compounding is exponential and simple interest is linear.`
        ),
        p(
          `The same idea works against you with debt. A credit card balance that compounds at a high rate grows quickly if only minimum payments are made, which is why paying off high-interest debt is often the best guaranteed return available to a household. The formulas on this page apply equally to savings, investments and borrowing, though loans with fixed instalments are better analysed with our EMI calculator.`
        ),
        note(
          `This page explains arithmetic and illustrates scenarios. It is general education, not personal financial advice or a prediction of any investment's returns. Consider speaking to a qualified adviser before making major financial decisions.`
        ),
      ],
    },
    {
      id: 'formula',
      title: 'The compound interest formulas',
      blocks: [
        p(
          `For a single deposit with no further contributions, the future value is FV = P × (1 + r/n)^(n × t), where P is the starting amount, r is the annual interest rate as a decimal, n is the number of times interest is compounded per year and t is the number of years.`
        ),
        p(
          `With regular contributions, each deposit has its own growth period, and the total is the sum of all of them. The tool does this month by month: it converts the annual rate and the compounding frequency into an equivalent monthly growth factor, multiplies the balance by that factor and then adds the month's contribution. Contributions are assumed to be made at the end of each month. Making them at the start of each month would give a slightly higher result.`
        ),
        p(
          `A worked example: 10,000 saved at the end of every month for ten years at 8 percent compounded monthly. The monthly rate is 0.08 ÷ 12 = 0.6667 percent. The future value of this stream of deposits is 10,000 × ((1.006667^120 − 1) ÷ 0.006667), which is about 1,829,460. You contributed 1,200,000 yourself, and about 629,460 is interest, around a third of the final balance.`
        ),
        table(
          ['Symbol', 'Meaning', 'Example'],
          ['P', 'Starting amount', '100,000'],
          ['r', 'Annual rate as a decimal', '0.08 for 8%'],
          ['n', 'Compounding periods per year', '12 for monthly'],
          ['t', 'Years', '10'],
          ['FV', 'Future value', '221,964 (monthly compounding)']
        ),
        p(
          `Because the effective growth per month is (1 + r/n)^(n/12) − 1, the tool handles quarterly, daily and other frequencies correctly even though contributions are monthly.`
        ),
      ],
    },
    {
      id: 'frequency',
      title: 'Does compounding frequency matter?',
      blocks: [
        p(
          `The more often interest is compounded, the more you earn, but the effect is smaller than most people expect. Take 100,000 at a nominal 8 percent for ten years:`
        ),
        table(
          ['Compounding', 'Value after 10 years', 'Effective annual yield'],
          ['Annually', '215,892', '8.00%'],
          ['Semi-annually', '219,112', '8.16%'],
          ['Quarterly', '220,804', '8.24%'],
          ['Monthly', '221,964', '8.30%'],
          ['Daily', '222,535', '8.33%'],
          ['Continuously (limit)', '222,554', '8.33%']
        ),
        p(
          `Moving from annual to monthly compounding adds about 6,000 on 100,000 over a decade, but going from monthly to daily adds only about 570 more. There is a mathematical ceiling, called continuous compounding, given by P × e^(r × t), and even daily compounding is almost indistinguishable from it. In practice, the interest rate and the time you stay invested matter far more than the compounding schedule.`
        ),
        p(
          `This is where two terms come in. The nominal rate, often called APR or the stated annual rate, is the headline figure. The effective annual yield, called APY or EAR, includes compounding within the year. A deposit offering 12 percent compounded monthly has an effective yield of about 12.68 percent. When comparing savings products, compare the effective yield, not the nominal rate. When comparing loans, the opposite concern applies: a lender may quote a lower nominal rate with frequent compounding, and the effective cost will be higher than it first looks.`
        ),
      ],
    },
    {
      id: 'time-and-contributions',
      title: 'Time, rate and contributions: which matters most?',
      blocks: [
        p(
          `Three levers determine the result: how much you put in, how long it grows, and the rate. Time has the most surprising influence. Because growth is exponential, the final years of an investment contribute much more than the early ones.`
        ),
        p(
          `Suppose someone saves 10,000 a month at 8 percent. After ten years the balance is about 1.83 million. After 25 years it is about 9.51 million, and after 35 years about 22.94 million. The person who starts 10 years earlier and contributes for 35 years rather than 25 ends up with 2.4 times as much, although they paid in only 40 percent more in total (4.2 million against 3 million). The difference is entirely the extra decade of compounding at the end.`
        ),
        table(
          ['Monthly contribution', 'Years', 'Rate', 'Total put in', 'Future value'],
          ['10,000', '10', '8%', '1,200,000', '1,829,460'],
          ['10,000', '25', '8%', '3,000,000', '9,510,264'],
          ['10,000', '35', '8%', '4,200,000', '22,938,825'],
          ['1,000', '10', '7%', '120,000', '173,085'],
          ['1,000', '20', '7%', '240,000', '520,927'],
          ['1,000', '30', '7%', '360,000', '1,219,971']
        ),
        p(
          `The rate also matters a great deal over long periods. A lump sum of 100,000 left for twenty years with monthly compounding grows to about 222,258 at 4 percent, 331,020 at 6 percent, 492,680 at 8 percent, 732,807 at 10 percent and 1,089,255 at 12 percent. A few percentage points of difference multiplies the result several times over two decades. This is why fees matter: an investment charging an extra 1 percent a year might reduce a thirty-year balance at 7 percent from about 1.22 million to about 1.0 million on 1,000 monthly contributions, a loss of roughly 18 percent of the final value, from a fee that sounds small.`
        ),
        p(
          `The practical lesson is that the single best strategy for most people is simple: start early, contribute regularly, avoid unnecessary fees, and stay invested through the ups and downs, rather than searching for a magic rate.`
        ),
      ],
    },
    {
      id: 'inflation',
      title: 'Inflation: the difference between nominal and real growth',
      blocks: [
        p(
          `A balance growing in currency terms is not the same as growing in purchasing power. If prices rise over time, each unit of money buys less. The optional inflation field in the calculator adjusts the future value into today's money by dividing by (1 + inflation)^years.`
        ),
        p(
          `For example, 100,000 growing at 8 percent for ten years reaches 215,892, but if prices rise 5 percent a year, that sum buys what about 132,539 buys today. The real rate of return is approximately the nominal rate minus inflation, and exactly (1 + nominal) ÷ (1 + inflation) − 1. Here that is 1.08 ÷ 1.05 − 1, about 2.86 percent, not the 3 percent you get by subtracting. The difference between nominal and real figures is especially important in countries where inflation has been high, because a savings account with a rate below the inflation rate is losing value in real terms even though the balance goes up.`
        ),
        ul(
          `Compare any return with the inflation rate you expect over the same period.`,
          `For long-term goals such as retirement or a child's education, plan in today's money, and use the real figure.`,
          `Consider the effect on your contributions too. If your income rises with inflation, you can increase contributions each year, which the calculator does not model, so treat its result as conservative in that respect.`,
          `Inflation is uncertain. Test two or three values, such as a low, central and high case.`
        ),
      ],
    },
    {
      id: 'rule-of-72',
      title: 'Quick estimates: the rule of 72 and the rule of 114',
      blocks: [
        p(
          `Mental shortcuts help you check the calculator and make quick comparisons. The rule of 72 says that dividing 72 by the annual percentage rate gives the approximate number of years for money to double. At 8 percent that is 9 years, and the exact figure is 9.006. At 6 percent it is 12 years against an exact 11.9, and at 12 percent it is 6 years against 6.1. The rule works well for rates between about 4 and 15 percent. The related rule of 114 estimates tripling time, and the rule of 144 estimates quadrupling time.`
        ),
        p(
          `You can run the rule backwards too. If you want your money to double in 6 years, you need about 12 percent a year. If inflation runs at 6 percent, prices double in about 12 years, and the purchasing power of idle cash halves in the same time.`
        ),
        p(
          `These approximations ignore regular contributions and taxes, and they assume a steady rate. For any actual plan, use the calculator.`
        ),
      ],
    },
    {
      id: 'savings-vs-investing',
      title: 'Savings accounts, fixed deposits and investments: what is different?',
      blocks: [
        p(
          `The calculator assumes a steady annual rate, which describes a fixed-rate savings product reasonably well, and is only an illustration for a market investment.`
        ),
        ul(
          `Savings accounts and term deposits typically have lower rates but low risk and predictable growth. Their rates can change over time, and tax may be deducted from the interest.`,
          `Government savings schemes and bonds have their own rules about payout frequency and whether interest compounds. Some pay out interest regularly instead of reinvesting it, in which case you do not get compounding unless you reinvest the payouts yourself.`,
          `Shares, funds and similar investments do not deliver a smooth rate. A long-run average return might be 7 percent, but individual years range from large losses to large gains. The final outcome depends on the sequence of returns, not just the average.`,
          `Retirement and pension accounts may offer tax advantages and employer contributions. If an employer matches part of your contribution, that match is an immediate, guaranteed gain that you can model by adding it to the monthly contribution.`,
          `Islamic finance products, such as profit-sharing accounts or Shariah-compliant funds, pay returns structured as profit, not interest. The arithmetic of growth is the same if you enter the expected annual profit rate, but the actual profit depends on the underlying business and is not guaranteed.`
        ),
        p(
          `Always check whether a rate quoted by a provider is nominal or effective, whether it is guaranteed, how long it applies, and what fees and taxes will reduce it. Enter a net rate, after expected fees and taxes, for a more realistic illustration.`
        ),
      ],
    },
    {
      id: 'plan',
      title: 'Using the calculator to plan a goal',
      blocks: [
        p(
          `The calculator works forwards: you enter contributions and it shows the outcome. To plan a target amount, treat it as a search. Pick a monthly contribution, check the future value, and adjust until it reaches your goal. Then test how sensitive the answer is.`
        ),
        ol(
          `Define the goal and the date: for example, a university fund of 5,000,000 in 15 years.`,
          `Decide on a cautious rate. Use a lower rate than the best case, and compare at least two rates, for instance 6 and 10 percent.`,
          `Enter any existing savings as the starting amount.`,
          `Adjust the monthly contribution until the future value meets your target, then look at the inflation-adjusted figure to see whether the target is still enough in today's money.`,
          `Look at the yearly table and check that the monthly amount fits your budget with room for emergencies.`,
          `Review once a year. Update your contributions if your income rises, and revisit your assumptions if rates or goals change.`
        ),
        p(
          `For example, a goal of 2,500,000 in 15 years at an assumed 10 percent needs a contribution of about 6,000 a month with nothing saved today, which reaches roughly 2.49 million. With a starting 100,000 plus 5,000 a month, you would reach about 2.52 million. These are illustrations; confirm any plan with the real terms of the product you choose.`
        ),
        p(
          `Before investing for growth, many advisers suggest building an emergency fund of three to six months of essential expenses in an accessible savings account, and paying off expensive debt first. The guaranteed saving from clearing a 25 percent card balance beats any investment return you can reasonably expect.`
        ),
      ],
    },
    {
      id: 'scenarios',
      title: 'Three scenarios that show how compounding behaves',
      blocks: [
        p(
          `Numbers make the principle concrete. Each of the following was calculated with the same method as the tool.`
        ),
        p(
          `Scenario one: starting early. A person saves 5,000 a month at an assumed 10 percent a year. After 25 years the balance is about 6.63 million, of which 1.5 million was contributed. After 35 years it is about 18.98 million, of which only 2.1 million was contributed. The extra ten years added just 600,000 of contributions but about 12.3 million of balance, because the money already in the account keeps compounding. Someone who contributes only half as much, 2,500 a month, for the full 35 years ends up with about 9.49 million, more than someone who contributes twice as much for only 25 years.`
        ),
        p(
          `Scenario two: raising your contribution. With 10,000 a month at 8 percent for ten years the balance is about 1.83 million. Raising the contribution by 10 percent to 11,000 raises the final balance by exactly 10 percent to about 2.01 million. Contributions scale linearly: double the monthly amount and you double the result. That is a useful contrast with the rate and the time, which have exponential effects.`
        ),
        p(
          `Scenario three: where the growth comes from. In the first year of saving 10,000 a month at 8 percent, the balance grows by about 124,500, of which 120,000 is your own deposits and only about 4,500 is interest. In the thirty-fifth year the same account grows by about 1.87 million, of which just 120,000 is deposits and roughly 1.75 million is interest. Early on, saving does the work. Later, compounding does. This is also why interrupting contributions early in a plan costs less than interrupting the investment itself: withdrawing a large sum late forfeits many years of exponential growth.`
        ),
      ],
    },
    {
      id: 'mistakes',
      title: 'Common mistakes when using compound interest projections',
      blocks: [
        ul(
          `Using an optimistic rate. A projection at 15 percent looks wonderful and may be unrealistic. Plan on a conservative rate and treat anything above it as a bonus.`,
          `Forgetting inflation, fees and taxes. All three reduce what you keep. Enter a net rate or use the inflation field.`,
          `Confusing nominal and effective rates. Check which is quoted, particularly when comparing savings products.`,
          `Stopping contributions during market falls. Regular investing buys more units when prices are low, and stopping removes that advantage.`,
          `Chasing high advertised returns. Very high promised returns, especially if guaranteed, are a classic sign of fraud. Check that any provider is licensed by the relevant regulator before depositing money.`,
          `Assuming past performance repeats. Historical averages describe the past; they are not guarantees about the future.`,
          `Ignoring liquidity. Money locked away for years cannot cover an emergency, so keep an accessible reserve.`
        ),
        p(
          `If a projection is encouraging, the next step is not to trust it blindly but to ask what must be true for it to happen: the rate, the discipline and the time. Then decide whether those assumptions are realistic for you.`
        ),
      ],
    },
    {
      id: 'limits',
      title: 'What this calculator does not include',
      blocks: [
        ul(
          `Taxes on interest, dividends or gains, which differ by country and product.`,
          `Fees, such as account charges, fund management fees and transaction costs.`,
          `Changes in rate over time. The rate is held constant for the whole period.`,
          `Contributions that grow each year or stop and restart. Only a level monthly contribution is modelled, made at the end of the month.`,
          `Withdrawals during the period.`,
          `Market risk. Real investment returns are uncertain and may be negative in any year.`
        ),
        p(
          `Use the results to understand the shape of compounding and compare scenarios, not to promise yourself a specific outcome. A realistic approach is to run a low, medium and high scenario and plan on the low one.`
        ),
      ],
    },
  ],
  faqs: [
    {
      q: 'What is the formula for compound interest?',
      a: `FV = P × (1 + r/n)^(n × t), where P is the principal, r the annual rate as a decimal, n the compounding periods per year and t the years. With monthly contributions, the tool applies the growth factor month by month and adds each contribution.`,
    },
    {
      q: 'What is the difference between simple and compound interest?',
      a: `Simple interest is calculated only on the original amount, while compound interest is calculated on the original amount plus the interest already earned. Over long periods, compounding produces much higher balances.`,
    },
    {
      q: 'Does compounding more often make a big difference?',
      a: `A little. Moving from annual to monthly compounding at 8 percent adds about 3 percent to a ten-year result, while moving from monthly to daily adds less than 1 percent. The rate and the time horizon matter much more.`,
    },
    {
      q: 'What is the difference between APR and APY?',
      a: `APR is the nominal annual rate without compounding within the year. APY, or effective annual yield, includes the effect of compounding. 12 percent compounded monthly has an APY of about 12.68 percent.`,
    },
    {
      q: 'Are contributions made at the start or end of the month?',
      a: `At the end of each month. Contributions at the start of the month would produce a slightly higher result.`,
    },
    {
      q: 'How does inflation affect the result?',
      a: `Inflation reduces what your future balance can buy. Enter an expected inflation rate to see the result in today's money, which is the future value divided by (1 + inflation) raised to the number of years.`,
    },
    {
      q: 'Can I use this for loans or credit cards?',
      a: `The growth mathematics is the same, but loans with fixed repayments are better analysed with an EMI calculator. For credit cards, the balance compounds against you, so paying more than the minimum matters.`,
    },
    {
      q: 'Is the result guaranteed?',
      a: `No. It assumes a constant rate. Real investment returns vary and can be negative, and fees and taxes will reduce the outcome.`,
    },
    {
      q: 'Is my data saved?',
      a: `No. Everything is calculated in your browser, and nothing is uploaded or stored.`,
    },
  ],
};
