import { p, ul, ol, note, table, type ToolContent } from './types';

export const content: ToolContent = {
  path: '/emi-calculator',
  name: 'EMI Loan Calculator',
  title: 'EMI Calculator: Monthly Loan Instalment, Interest and Schedule',
  description:
    'Calculate the monthly instalment (EMI), total interest and full repayment schedule for a car, home, personal or business loan. Try extra monthly payments to see how much interest you can save.',
  badge: 'Finance Calculator',
  appCategory: 'FinanceApplication',
  lead: `Enter the loan amount, annual interest rate and term to see your monthly instalment, total interest, total repayment and a year-by-year schedule. Add an optional extra monthly payment to see how many months and how much interest it saves.`,
  reviewed: 'December 2026',
  sections: [
    {
      id: 'what-is-emi',
      title: 'What an EMI is and what it includes',
      blocks: [
        p(
          `EMI stands for equated monthly instalment. It is the fixed amount you pay your lender every month until a loan is fully repaid. Each instalment has two parts: a portion that repays the amount you borrowed (the principal) and a portion that pays the lender for lending it (the interest). The total stays the same from the first month to the last, but the split between the two changes every month. Early instalments are mostly interest; late instalments are mostly principal.`
        ),
        p(
          `That shifting split surprises many borrowers. On a loan of 2,500,000 at 14 percent annual interest over five years, the monthly instalment is about 58,171. In the first month, roughly 29,167 of that pays interest and only about 29,004 reduces the balance. By the final months, almost the entire instalment is principal. The reason is simple: interest is charged on the balance still owed, and that balance is largest at the start.`
        ),
        p(
          `This calculator uses the standard reducing-balance method, which is how most bank loans, car loans and mortgages are quoted. Interest is calculated each month on the outstanding balance, and the monthly rate is the annual rate divided by twelve. The instalment is found with the usual formula, explained in the next section. The result is a full amortisation schedule: a table that lists, for every month, how much of your payment went to interest, how much to principal and what balance remained.`
        ),
        p(
          `An EMI figure usually covers only principal and interest. It does not include processing or documentation fees, insurance, taxes, early-settlement charges, late-payment penalties or the cost of maintaining a vehicle or property. When you compare offers, ask for the full list of charges and the annual percentage rate or total cost of financing, not only the quoted rate.`
        ),
      ],
    },
    {
      id: 'formula',
      title: 'The EMI formula, step by step',
      blocks: [
        p(
          `The formula for a reducing-balance loan is EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan amount, r is the monthly interest rate expressed as a decimal, and n is the number of monthly instalments.`
        ),
        p(
          `Take a loan of 1,000,000 at 12 percent a year for three years. The monthly rate r is 12 ÷ 12 ÷ 100 = 0.01, and n is 36. Raising 1.01 to the 36th power gives about 1.4308. The numerator is 1,000,000 × 0.01 × 1.4308 = 14,308, and the denominator is 1.4308 − 1 = 0.4308. The EMI is therefore 14,308 ÷ 0.4308, which is about 33,214. Over 36 months you pay 1,195,715 in total, of which 195,715 is interest.`
        ),
        p(
          `If the interest rate is zero, the formula would divide by zero, so the calculator simply divides the loan amount by the number of months. In practice a genuinely zero-interest loan usually has other costs hidden in fees or in a higher price for the item financed, so read the terms carefully.`
        ),
        ol(
          `Convert the annual rate to a monthly decimal rate: annual percent ÷ 12 ÷ 100.`,
          `Count the number of monthly payments: years × 12.`,
          `Work out (1 + r) raised to the power n.`,
          `Multiply the principal by r and by that power, then divide by the power minus one.`,
          `For each month, interest = opening balance × r, principal repaid = EMI − interest, and the new balance = opening balance − principal repaid.`
        ),
        p(
          `The same arithmetic produces the schedule shown by the calculator. Because lenders round to whole currency units or to two decimals at each step, your lender's statement can differ from ours by a small amount, particularly in the final instalment.`
        ),
      ],
    },
    {
      id: 'how-term-and-rate-matter',
      title: 'How the term and the interest rate change what you pay',
      blocks: [
        p(
          `Three numbers drive the cost of a loan: the amount, the rate and the term. Changing the rate or the term can move the total cost by hundreds of thousands, even when the monthly instalment looks affordable. The comparison below uses a loan of 2,500,000 and shows the effect of changing one variable at a time. Every figure is calculated with the same formula as the tool.`
        ),
        table(
          ['Rate', 'Term', 'Monthly EMI', 'Total interest', 'Total repaid'],
          ['14%', '3 years', '85,444', '575,987', '3,075,987'],
          ['14%', '5 years', '58,171', '990,238', '3,490,238'],
          ['14%', '7 years', '46,850', '1,435,402', '3,935,402'],
          ['11%', '5 years', '54,356', '761,363', '3,261,363'],
          ['17%', '5 years', '62,131', '1,227,886', '3,727,886']
        ),
        p(
          `Two lessons stand out. First, stretching the term lowers the monthly instalment but raises the total cost. Moving from three years to seven reduces the EMI from about 85,444 to about 46,850, which feels like relief, but the interest more than doubles, from roughly 576,000 to roughly 1,435,000. Second, small rate differences compound into large sums. A three-point lower rate on the five-year loan saves about 229,000 in interest compared with 14 percent, and a three-point higher rate costs about 238,000 more.`
        ),
        p(
          `The same pattern shows up on larger, longer loans. A 10,000,000 home loan at 9 percent costs roughly 101,427 a month over 15 years, 89,973 over 20, 83,920 over 25 and 80,462 over 30. The monthly saving from extending beyond 25 years is small, but the total interest climbs from about 8.3 million over 15 years to about 19.0 million over 30.`
        ),
        p(
          `A useful way to choose a term is to decide the largest monthly payment you can carry comfortably, then pick the shortest term whose EMI fits inside it. If the payment only works at the longest possible term, the loan may be too large for your budget.`
        ),
      ],
    },
    {
      id: 'extra-payments',
      title: 'Paying extra: how prepayments save interest',
      blocks: [
        p(
          `Because interest is charged on the outstanding balance, any money you pay beyond the scheduled instalment reduces the balance immediately and therefore reduces all future interest. This is the most reliable way for an ordinary borrower to cut the cost of a loan.`
        ),
        p(
          `The tool's optional extra monthly payment field shows the effect. On the 2,500,000 loan at 14 percent over five years, adding 10,000 to every instalment finishes the loan in 49 months instead of 60, and cuts interest from about 990,238 to about 781,594, a saving of roughly 208,644. You pay about 17 percent more each month and finish 11 months earlier.`
        ),
        p(`Before relying on prepayment, check three things with your lender:`),
        ul(
          `Whether early or partial payments are allowed, and whether any penalty applies. Some lenders charge a percentage of the amount prepaid or of the outstanding balance, especially in the first years of the loan.`,
          `Whether extra money is applied to principal straight away. Some lenders hold it as an advance against future instalments, which does not reduce interest the same way.`,
          `Whether a prepayment shortens the term or reduces the instalment. Shortening the term saves more interest; lowering the instalment improves cash flow but saves less.`
        ),
        p(
          `Prepayment is not always the best use of spare cash. If your loan rate is lower than what you can safely earn elsewhere, or if you have no emergency savings, building a cash buffer first can be wiser. A sensible order for many households is: keep an emergency fund, repay the most expensive debt such as credit cards first, then prepay loans by interest rate, highest first.`
        ),
      ],
    },
    {
      id: 'flat-vs-reducing',
      title: 'Flat rate versus reducing balance: avoid a costly misunderstanding',
      blocks: [
        p(
          `Some lenders and dealers quote a flat rate. With a flat rate, interest is calculated on the original loan amount for the full term, regardless of how much you have already repaid. A flat rate of 10 percent on a 1,000,000 loan for three years means interest of 300,000, making the total 1,300,000, or about 36,111 a month.`
        ),
        p(
          `That looks like 10 percent, but you are repaying principal every month, so on average you owe far less than 1,000,000. The equivalent reducing-balance rate for these payments is about 17.9 percent a year, nearly double the headline figure. When comparing offers, convert any flat-rate quote to a reducing-balance equivalent, or ask for the annual percentage rate. You can do this with the calculator: enter the loan amount and term, then adjust the rate until the EMI matches the quoted instalment.`
        ),
        p(
          `In some countries, regulators require lenders to disclose an effective annual rate so that borrowers can compare products fairly. In others, practices vary widely. Whatever the rules, the safest habit is to compare the total amount you will repay across offers of the same size and term.`
        ),
      ],
    },
    {
      id: 'loan-types',
      title: 'Using the calculator for different types of loan',
      blocks: [
        p(
          `The mathematics is the same for most instalment loans, but the practical details differ.`
        ),
        ul(
          `Home loans and mortgages usually have long terms of 15 to 30 years and interest rates that may be fixed for a period or may move with a benchmark rate. The calculator assumes a rate that stays constant, so treat it as a baseline and test higher rates to see how a rise would affect your payment.`,
          `Car loans typically run three to seven years. Lenders often require a down payment, so enter the amount financed rather than the vehicle price. Remember insurance and registration costs, which are separate.`,
          `Personal loans are usually unsecured, carry higher rates and shorter terms. Compare the total repayment across lenders, not just the monthly figure.`,
          `Education loans may have a grace period during which no payments are due, but interest can still accrue. The calculator does not model grace periods, so add the accrued interest to the amount if you want to estimate the repayment phase.`,
          `Business loans may include fees and seasonal repayment structures. The calculator shows a level instalment, so use it only as a first estimate.`
        ),
        p(
          `In markets where interest-based lending is avoided for religious reasons, Islamic banks offer financing structures such as murabaha (cost-plus sale), diminishing musharakah (declining partnership) and ijarah (leasing). The monthly payments under these contracts are calculated differently from conventional interest, though the payment amount is often benchmarked against market rates. The calculator can still help you compare the total cost: enter the financed amount, the term and the effective rate implied by the bank's quote, then check the monthly payment against the bank's offer. Ask your provider to explain how the profit rate is determined and how early settlement is treated.`
        ),
        p(
          `Credit cards and revolving credit lines do not follow a fixed schedule, so this calculator does not apply to them. For card debt, a large minimum payment shortens repayment, but the better rule is to pay the full statement balance each month if you can.`
        ),
      ],
    },
    {
      id: 'how-much-can-i-afford',
      title: 'How much loan can you afford?',
      blocks: [
        p(
          `Lenders have their own affordability rules, but you should have yours too. A common guideline is that total monthly debt payments, including the new loan, should stay below about 35 to 40 percent of your gross monthly income, and many financial planners suggest staying well below that. The lower your income stability, the more cautious you should be.`
        ),
        p(`A practical method:`),
        ol(
          `List your stable monthly income after tax and your essential spending: food, housing, utilities, transport, education and health.`,
          `Subtract essentials and existing debt payments to see what remains. Keep part of that for savings and unexpected costs.`,
          `Decide what share of the remainder can go to the new EMI, and use the calculator to find the loan amount and term that fit it.`,
          `Stress-test the result. Try a rate two or three points higher, and ask how you would manage if income fell by 10 or 20 percent for a few months.`,
          `Keep at least three months of essential expenses in an emergency fund after paying any down payment and fees.`
        ),
        p(
          `If the loan only works under optimistic assumptions, consider a smaller loan, a larger down payment, a cheaper asset or a delay while you save.`
        ),
        note(
          `This page provides general information and arithmetic, not financial advice. Loan terms, taxes and regulations differ between countries and lenders. For a decision involving significant sums, speak to a qualified adviser and read the lender's written loan agreement.`
        ),
      ],
    },
    {
      id: 'read-the-schedule',
      title: 'How to read the repayment schedule',
      blocks: [
        p(
          `Below the results, the tool shows a yearly summary and, on request, a month-by-month schedule. The yearly table shows how much principal and interest you pay in each year and the balance remaining at the year's end. You will see interest paid decline each year while principal paid rises, even though your total yearly payments are constant.`
        ),
        p(
          `The balance column is useful for planning. If you expect to sell a car or property, or to refinance, the balance in a given year tells you how much you would owe at that time. The balance falls slowly at first, which is why selling or refinancing early in the loan can leave less equity than people expect.`
        ),
        p(
          `The monthly table is useful when you want to check a lender's statement or decide the best time to make a lump-sum payment. A lump sum made earlier saves more interest than the same amount made later, because it removes more months of interest charges.`
        ),
      ],
    },
    {
      id: 'refinancing-mistakes',
      title: 'Refinancing and common borrowing mistakes',
      blocks: [
        p(
          `Refinancing means replacing an existing loan with a new one, usually to get a lower rate or a different term. It can save money, but it is not free. The new loan may carry processing fees, valuation and legal charges, and the old loan may charge an early-settlement fee. A lower rate only pays off if the savings in interest over the time you will actually keep the loan exceed those one-off costs. To test an offer, use the calculator twice: once with your current balance, remaining term and rate, and once with the new terms, then subtract the one-off charges from the difference in total repayment. Remember that restarting a long term can lower the instalment while raising the total cost, so compare on the same remaining term.`
        ),
        p(`Several mistakes recur among borrowers, and most are avoidable.`),
        ul(
          `Choosing a loan by the monthly figure alone. A low EMI achieved through a very long term can be the most expensive option.`,
          `Forgetting that a variable rate can rise. Stress-test the payment at a higher rate before committing.`,
          `Borrowing the maximum a lender will approve. Approval limits are set by the lender's risk, not by your comfort.`,
          `Ignoring the down payment and fees. Money needed on day one reduces the emergency cushion you should still have afterwards.`,
          `Skipping the schedule. Knowing the balance in each year helps if you sell, refinance or face a change of income.`,
          `Taking several loans at once. Each new instalment reduces flexibility, and lenders weigh total obligations, not one loan at a time.`,
          `Missing payments because of a lack of automation. A late fee and a damaged repayment record cost more than the minor inconvenience of setting up an automatic transfer.`
        ),
        p(
          `If you do struggle to pay, speak to the lender early. Many offer restructuring, a temporary reduction or an extended term, and these options are usually easier to arrange before arrears build up than after. Keep any agreement in writing.`
        ),
      ],
    },
    {
      id: 'checklist',
      title: 'A checklist before you sign a loan agreement',
      blocks: [
        ul(
          `Confirm the loan amount, the interest rate and whether it is fixed or variable. If it is variable, ask what benchmark it follows and how often it resets.`,
          `Ask for the total cost of borrowing including all fees, and the annual percentage rate where disclosed.`,
          `Check the processing, documentation, valuation and insurance charges, and whether they are paid up front or added to the loan.`,
          `Read the prepayment and early-settlement terms.`,
          `Understand the late-payment charges and what happens after a missed instalment.`,
          `Check whether you must buy bundled products such as insurance from a particular provider.`,
          `Keep copies of the signed agreement and the repayment schedule.`,
          `Use this calculator to compare at least three offers side by side on total repayment, not just the monthly figure.`
        ),
        p(
          `Finally, set up automatic payments from an account with enough funds, and keep a small buffer there. Missed or late payments can add fees and may affect your credit record in countries where lenders report to a credit bureau.`
        ),
      ],
    },
  ],
  faqs: [
    {
      q: 'How is EMI calculated?',
      a: `EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan amount, r is the monthly interest rate as a decimal and n is the number of monthly instalments. The calculator applies this formula and then builds the repayment schedule month by month.`,
    },
    {
      q: 'Why is most of my early EMI interest?',
      a: `Interest is charged on the outstanding balance, which is highest at the start. As you repay principal, the balance and therefore the interest portion shrink, and a larger share of each fixed instalment goes to principal.`,
    },
    {
      q: 'Is a shorter or longer loan term better?',
      a: `A shorter term has a higher monthly instalment but a much lower total cost. A longer term lowers the instalment but increases total interest. Choose the shortest term whose payment you can afford comfortably.`,
    },
    {
      q: 'Does the calculator work for floating-rate loans?',
      a: `It assumes a constant rate, so it gives an exact answer only for fixed-rate loans. For a floating rate, run the calculation at several plausible rates to see the range of payments you might face.`,
    },
    {
      q: 'What is the difference between flat and reducing-balance interest?',
      a: `Flat interest is charged on the original amount for the whole term, while reducing-balance interest is charged on what you still owe. A flat rate is usually much more expensive than the same number quoted as a reducing-balance rate.`,
    },
    {
      q: 'Will prepaying reduce my interest?',
      a: `Yes, if the lender applies the extra payment to principal. Use the extra payment field to see the months and interest saved, and check the lender for any prepayment charges.`,
    },
    {
      q: 'Can I use this for Islamic financing?',
      a: `You can use it to estimate the instalment if you know the profit rate and term, but contracts such as murabaha and diminishing musharakah are structured differently. Rely on the provider's contract and ask them to explain the calculation.`,
    },
    {
      q: 'Are fees and insurance included?',
      a: `No. The calculator covers principal and interest only. Add any fees or insurance that your lender charges to compare the true cost of different offers.`,
    },
    {
      q: 'Is my data stored?',
      a: `No. The calculation happens in your browser and nothing you enter is sent to a server or saved.`,
    },
  ],
};
