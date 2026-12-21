import type { Article } from '../articles';
import { art } from './helper';

export const batch73: Article[] = [
  art(
    'qr-payments-in-bangladesh',
    'QR Payments in Bangladesh: How They Work and How to Accept Them',
    'qr payments in bangladesh',
    'What a merchant in Bangladesh needs to accept QR payments: provider choice, printed codes, confirmations, and common pitfalls.',
    'Business & Regional',
    '5 min read',
    '2027-01-11',
    `
A QR payment in Bangladesh is a scan-to-pay flow: the merchant presents a code, the customer scans it with a bank or wallet app, and the payment is confirmed in the app. You do not need a card terminal for this to work, which is why it suits small shops, market stalls, cafes, and service counters. A code fixed to the counter keeps payments moving in a crowded shop. Before you print anything, it helps to understand the exact steps, what the customer sees, and how you will confirm each payment.

### How a QR payment works in Bangladesh

The flow has the same four steps in almost every setting:

1. **The merchant shows a code.** This can be a printed code fixed to the counter, a code on a small stand, or a code generated for one specific sale with the amount already filled in.
2. **The customer scans it.** The customer opens their bank or wallet app, points the camera at the code, and the app reads the payment details.
3. **The customer checks and confirms.** The app shows the payee name and the amount. The customer confirms the payment, often with a PIN, fingerprint, or face check.
4. **Both sides see a confirmation.** The customer sees a success screen, and the merchant checks their own confirmation before handing over the goods.

Two details make the difference between a smooth till and a disputed sale. First, a code with the amount already filled in removes the most common error, which is the customer typing the wrong amount. Second, the merchant should confirm the payment in their own app or on their own receipt record, not only by glancing at the customer phone screen. A customer screen can be faked or can show an older payment, so your own confirmation is the one that counts.

Connectivity matters too. If the shop connection drops, a payment can look sent on the customer side while the merchant side has not updated yet. Agree on a routine in advance: wait for your own confirmation, keep a written note of the reference if one is shown, and have a fallback ready, such as asking the customer to wait a moment or to try again.

### Setting up QR payments in Bangladesh

Follow these steps in order, and test with a small real payment before you rely on the code for a full day of trade:

1. **Choose your provider.** This is usually your bank, a wallet app, or a payment provider that serves your customers. Ask which QR options it supports, what the customer sees, and how merchant confirmations arrive.
2. **Complete verification.** Most providers ask for business or identity details before issuing a merchant code. Gather the documents first so the application is not left half finished.
3. **Get your merchant code.** Ask for a code that shows your business name as the payee. A code that shows a bare account number or an unfamiliar name will make customers hesitate.
4. **Decide between a fixed code and per-sale codes.** A fixed printed code suits a counter where customers enter the amount. A per-sale code with the amount filled in suits invoices, deliveries, and higher-value sales where a typo would be costly.
5. **Print and place it.** Print at a size that scans comfortably from a normal standing distance, keep the code flat and glare-free, and place it where the customer naturally stands to pay.
6. **Run a live test.** Pay yourself a small amount with a different phone, check that the merchant confirmation arrives, and confirm the money lands in the expected account.
7. **Train anyone who takes payments.** Everyone at the till should know the confirmation routine, the fallback when a confirmation is slow, and how to handle a customer who says the payment went through but your side shows nothing.
8. **Reconcile daily.** Compare the day QR receipts against your provider statement. A short daily check catches a missing or duplicated payment while the details are still fresh.

### Where QR payments fit best in Bangladesh

QR payments suit sales where the customer is standing in front of you and the amount is clear. Counter sales, market stalls, cafes, and small service counters are the natural fit, because the customer can scan, confirm, and collect in one short sequence. They also suit invoices and deliveries: a code on the invoice lets the customer pay from their phone without a return visit, and a code on a delivery note covers payment on handover.

They suit less well where the amount is not known until late, where several people share one till, or where the customer needs a formal receipt from a separate system. In those cases, keep QR as one option alongside your existing method, and decide in advance which method is the default for each sale type. A mixed setup works when staff know the rule; it fails when every sale becomes a negotiation about how to pay.

If you serve both local customers and visitors, label the code clearly. A short line such as the business name plus the words scan to pay, in the languages your customers actually read, prevents the most common confusion: a customer scanning a code that belongs to the neighbouring stall.

### Putting this into practice

Pick one counter, one code, and one confirmation routine, and run it for a week. Print the code at the size you will actually use, test it with two different phones, and write down the exact steps staff should follow when a confirmation is slow. At the end of the week, compare the QR receipts against your statement and fix whatever caused the most friction before you roll the setup out to other tills.

### Common mistakes to avoid

The most common mistake is trusting the customer phone screen alone. A screenshot or an older confirmation can look convincing, so always check your own merchant confirmation before handing over goods. The next most common mistake is a code that shows the wrong payee name, which makes careful customers refuse to pay and sends others to the wrong account. Test the code yourself before it goes public. Finally, do not let the printed code fade, curl, or sit behind glare: a code that fails three times in a row will push customers back to cash.

### Quick checklist

- Your merchant code shows your business name as the payee.
- The code is printed large enough to scan from a normal standing distance.
- The code sits flat, glare-free, and clear of folds or stickers.
- You have tested a live payment and confirmed it in your own account.
- Staff know the confirmation routine and the slow-confirmation fallback.
- Per-sale codes with the amount filled in are used for higher-value sales.
- QR receipts are reconciled against your provider statement every day.

### Related tools and guides

- [loyalty card QR code generator](/loyalty-card-qr-code-generator)
- [salon QR suite](/salon-qr-suite)
- [QR expiry checker](/qr-expiry-checker)
- [Pakistan payment QR guide](/pakistan-payment-qr)
- [QR scanner](/qr-scanner)
- [QR size calculator](/qr-size-calculator)
- [printed QR tester](/printed-qr-tester)
`,
    [
      {
        question: 'Should the amount be filled in, or should the customer type it?',
        answer:
          'A filled-in amount is safer for anything above a trivial sum, because it removes typing errors. A blank-amount code suits a counter where the customer pays the same small price each time, but it relies on the customer entering the amount correctly. Where your provider supports per-sale codes, use them for invoices, deliveries, and higher-value sales.',
      },
      {
        question: 'What if the internet connection drops during a payment?',
        answer:
          'Wait for your own merchant confirmation before treating the sale as complete, and keep a written note of any reference the customer can show. A payment can look sent on the customer side while the merchant side has not updated yet. Agree a fallback in advance, such as asking the customer to wait a moment, retrying, or using another payment method.',
      },
      {
        question: 'Do QR payments work for deliveries?',
        answer:
          'Yes, a code on the delivery note or invoice lets the customer pay on handover. A per-sale code with the amount filled in works best here, because the courier does not need to handle cash or a terminal. Make sure the courier knows to check the merchant confirmation before leaving, not only the customer screen.',
      },
    ]
  ),
  { ...art(
    'qr-payments-in-nepal',
    'QR Payments in Nepal: How They Work and How to Accept Them',
    'qr payments in nepal',
    'Set up QR payments in Nepal with confidence, from your first merchant code to a reliable daily confirmation routine.',
    'Business & Regional',
    '14 min read',
    '2027-01-11',
    `
A customer at your shop in Kathmandu, Pokhara, or a smaller town asks to pay by scanning the code on your counter, and you want to say yes without wondering whether the money will actually reach you. QR payments in Nepal are now a familiar sight in shops, cafes, pharmacies, and market stalls, but the part many merchants are unsure about is the setup behind the sticker: who issues the code, how you know a payment is really yours, and what can go wrong. This general-information guide for small merchants explains how the system works, why your bank or wallet provider must issue your merchant code, how to verify every payment, display the code so it scans first time, and reconcile the day's takings. It does not replace your provider's own terms.

### 1. How a QR payment actually works

A merchant QR code is a machine-readable instruction, not money by itself. When a customer scans it with a banking app or a mobile wallet app, the app reads the merchant details the provider encoded, displays the name of the business being paid, and asks the customer to confirm, sometimes after typing the amount. The payment then moves through the provider and the payment systems behind those apps, and you receive confirmation through the channel your provider gave you — typically a merchant app, a notification, or a record you can check. The printed square is only the front door: the merchant account, registered business name, settlement, and refund process all live with the provider. Two identical-looking codes can behave completely differently — one tied to your verified merchant account, the other a personal, old, or someone else's code.

### 2. Your bank or wallet provider must issue the code

In Nepal, customers commonly pay with bank mobile apps and wallet services such as eSewa and Khalti, and interoperability services such as FonePay-style networks are designed so that a code from one participating provider can be scanned by customers of others. The details of which apps can scan which codes, and under what conditions, are set by the providers and can change, so confirm them when you sign up rather than assuming. What does not change is the principle: the merchant code that settles into your account is issued after you register as a merchant with a bank or wallet provider. Registration links the code to your business name, your settlement account, and the provider's rules.

A generic QR generator cannot create that link: it encodes a web address or text, but cannot open a merchant account, verify your identity, or make a bank settle funds to you. Anyone selling a ready-made payment code without a provider account behind it is a warning sign. Start with your business bank and the wallet providers your customers use, and compare offers in writing before printing anything.

### 3. Choosing a provider: questions to ask

Ask every provider the same questions and keep the written answers. Which customer apps can scan your merchant code — only that provider's app, or other banks' and wallets' apps too? How will you be notified of a successful payment, and how quickly does the money reach your bank account or wallet balance, including on weekends and public holidays? What are the fees, if any, for receiving payments, for settlement, or for maintaining the merchant account, stated in writing rather than quoted from memory? Fees, limits, and terms differ between providers and change over time, so this guide deliberately does not state figures: get current numbers from the provider and compare them against your typical transaction size. What documents are needed to register — citizenship, business registration, tax details, bank account information? How do refunds work when a customer overpays, pays twice, or returns goods? What support is available when a payment appears stuck during a busy hour, and in what language? How do you change your settlement account or trading name later, and how do you get a replacement code if the printed one is damaged?

Match the answers to how you trade: a tea stall needs fast confirmation on a possibly shared phone; a pharmacy cares about matching payments to bills; a delivery business needs payment on handover; a guesthouse takes larger payments where full confirmation matters more than speed. Note where the code will be used, who checks payments, and what happens when that person is away.

### 4. Fixed-amount codes versus amount-filled codes

A printed counter code usually identifies your business and lets the customer type the amount. It is simple, works without any screen or printer, and suits variable amounts — a shop counter, a market stall, a repair workshop. Its weakness is human error: a customer can type the wrong amount, add an extra digit, or pay the bill of the person ahead of them, so staff checking matters. An amount-filled code is generated for one transaction, often shown on a screen or printed on a bill, with the amount already set by the system. That removes typing mistakes and makes matching payments to orders easier, but it needs equipment, power, and usually a connection at the moment of sale.

Many merchants use both: a printed counter code for walk-in sales, and amount-filled codes or provider payment links on invoices. Either way, the code must come from your merchant account and the payee name on the customer's phone must match your trading name exactly. If a customer says the name is not your business, stop and investigate before accepting more payments on that code. Where your provider gives you a payment link for invoices, you can turn that link into a printable code with our [URL QR code generator](/url-qr-code-generator), but the link itself must come from the provider; for invoice paperwork generally, our [invoice payment QR generator](/invoice-payment-qr-generator) helps you present payment details clearly alongside the bill.

### 5. Displaying the code so it scans first time

Place the code where customers naturally pause, at counter or eye height, facing the customer, away from glare, steam, and direct sunlight, and not behind scratched or fogged plastic. Print it large enough for the scanning distance: a counter code scanned from about half a metre should be several centimetres across, and larger is safer for older phone cameras and dim shop lighting. Keep strong contrast — dark modules on a plain white background — and preserve the blank quiet zone around all four sides. Do not crop that margin to fit a frame, stretch the square into a rectangle, or place your own logo over the centre unless the provider issued the code that way, because covering modules can break scanning or, worse, make customers unsure the code is genuine.

Use matte lamination or a rigid stand, not glossy covering that reflects lights into the camera. Put your business name beside the code, exactly as it appears on the customer's screen, with a short instruction: scan, check our name, confirm the amount, show the confirmation. Test the printed copy with more than one phone, in the lighting where customers stand. Our [printed QR tester](/printed-qr-tester), [QR size calculator](/qr-size-calculator), and QR placement guide help you check size, contrast, and position before you commit to a stand or a wall mounting.

### 6. Verifying every payment: name, amount, and your own record

Decide in advance what counts as paid, and train everyone on the same routine. First, the customer scans and, before confirming, checks that the payee name on their screen is your business and that the amount is correct — ask them to do this out loud for larger payments; it takes two seconds and catches both sticker fraud and typing errors. Second, after they confirm, look at their success screen for the merchant name, amount, and time, not just a green tick. Third, and most important, verify the payment in your own merchant record — your provider app, notification, or account history — before handing over goods, especially for larger amounts. Never accept a customer screenshot alone as proof. Screenshots can be old, edited, or from a genuine payment to a different business with a similar name, and a busy queue is exactly when that trick works.

Keep the confirmation device charged, audible, and signed in during trading hours. If a customer insists money left their account but nothing appears on yours, stay polite, check the name and amount on their screen, re-check your record after a short wait, and contact the provider rather than releasing goods on trust. For deliveries, the courier checks the merchant confirmation before leaving the parcel. A calm, consistent routine prevents both losses and disputes.

### 7. Sticker-swap fraud and everyday security

A known trick, in Nepal as elsewhere, is for a fraudster to stick their own QR code over a merchant's code, so customers unknowingly pay the fraudster. The replacement sticker may look professional and may even copy your colours or logo. Prevention is mostly routine. Mount your code in a frame, stand, or under a clear cover that is hard to tamper with, rather than as a loose sticker on an outside wall or a shared noticeboard. Check it when you open and after busy periods: run a finger over the surface for a raised edge or a second layer, compare it with a photo of the genuine code, and scan it yourself to confirm the payee name shown is yours. If the name is wrong, remove the code immediately, stop taking QR payments on it, keep the suspect sticker if you can do so safely, and contact your provider.

Protect the account behind the code too: strong unique password, any extra verification offered, a secure registered phone and SIM, and suspicion of calls or messages asking for PINs or codes — providers do not need your PIN to help you. If staff share the merchant app, ask about separate user access and remove it promptly when someone leaves. Teach customers your own habit: always read the payee name before confirming.

### 8. Daily reconciliation and clean records

Reconcile daily while memories are fresh: at close of business, compare the provider's transaction list against your bill book or till total and investigate gaps the same day. Where a reference or remark is allowed, use a short bill or order number so each payment matches a sale. Keep the provider transaction reference for any refund or dispute — support teams will ask for it, and it is far stronger evidence than a screenshot.

Separate QR takings from cash and card in your records, noting any fees deducted before settlement, so bank deposits can be explained without guesswork. Ask how to export transaction history, how long records are kept, and how payments appear on your statement. With several locations, ask about separate codes per branch. Clean records also help show turnover if you later apply for credit.

### 9. Connectivity problems and a sensible fallback

QR payment depends on several things working at once: the customer's phone and battery, mobile data or Wi-Fi, the customer's app, your confirmation device, and the providers' systems. In areas with weak signal, during network congestion, or when power cuts interrupt your router, payments can slow down or fail even though both parties did everything right. Plan for that rather than improvising in front of a queue. Keep a cash float and, if you have one, a card option, and train staff to switch methods politely without making the customer feel at fault. If a payment's status is unclear, do not ask the customer to pay again immediately; check your merchant record first and follow your provider's guidance for pending or failed transactions, so the customer is not charged twice for one purchase.

Practical details help: a power bank at the counter, the code positioned where signal is decent, and a small sign explaining the steps. Review after the first few weeks — are customers using it, where do they hesitate, does confirmation slow the queue? Adjust placement, wording, or the notification device based on what you observe.

### 10. Where a free generator helps, and where it does not

A browser-based generator is useful for codes you control: menu or price list, location or booking page, guest Wi-Fi, or a review page. Those static codes are made in your browser with no uploads and no account, never expire, and carry no scan tracking. A [Wi-Fi QR code](/wifi-qr-code-generator) for waiting customers is a good example. What a generator cannot do is issue a merchant payment code or confirm money arrived — anyone suggesting otherwise is selling a picture, not a payment system.

Use each tool for its real job. Let your bank or wallet provider issue and stand behind the payment code, and use free static codes for information you own. Test any code you print with a [QR scanner](/qr-scanner) before customers rely on it, and if you are ever unsure whether a code you are about to scan is safe, a [QR safety checker](/qr-safety-checker) mindset applies: read the payee name and amount before confirming, every time.

### 11. Common mistakes, fixes, and conclusion

The frequent mistakes are easy to list because they repeat everywhere. Printing and displaying a code before the merchant account is fully active, so early payments fail or settle nowhere you can see: fix by completing registration and making a small test payment to yourself, checking it appears in your merchant record, before the sign goes up. Using a personal wallet code for business sales without checking the provider's terms: fix by registering properly as a merchant, which also gives you records and a business payee name customers can verify. Shrinking the code, cropping its margin, or mounting it in glare: fix with size, contrast, quiet zone, and a printed-proof test. Accepting screenshots as proof: fix with the name, amount, and own-record routine. Leaving an old provider's code on the counter after switching: fix by removing old codes the same day, so customers never pay a closed account.

QR payments in Nepal can be a convenient, cashless option alongside cash for your customers, provided the code is provider-issued, clearly displayed, checked daily for tampering, and confirmed in your own record every time. Choose the provider with written answers on fees, settlement, and support; train staff on one verification routine; reconcile daily; and keep a fallback for the days the network does not cooperate. Do those things and the small printed square on your counter will do the simple job it is good at: starting a payment that your own records can prove.
`,
    [
      {
        question: 'Can I create a Nepal merchant payment QR code with a free generator?',
        answer:
          'No. A generator can encode a link or text, but it cannot open a merchant account or make a bank or wallet settle money to you. Your bank or wallet provider must issue the merchant code after registering you. If the provider gives you a payment link, a generator can turn that link into a printable code.',
      },
      {
        question: 'Will customers of other banks and wallets be able to scan my code?',
        answer:
          'It depends on the provider and the interoperability arrangements it participates in, such as FonePay-style networks. Ask the provider in writing which customer apps can pay your code, and test with the apps your customers actually use before relying on it.',
      },
      {
        question: 'How do I know a payment really reached me?',
        answer:
          'Check three things: the payee name and amount on the customer\'s screen before they confirm, the name, amount, and time on their success screen, and most importantly the payment appearing in your own merchant app or account record. Never rely on a customer screenshot alone.',
      },
      {
        question: 'What is sticker-swap fraud and how do I prevent it?',
        answer:
          'A fraudster sticks their own code over yours so customers pay them instead. Mount your code in a frame or under a cover, check it daily for a raised edge, scan it yourself to confirm your business name appears, and ask customers to verify the payee name before confirming.',
      },
      {
        question: 'What fees will I pay for accepting QR payments in Nepal?',
        answer:
          'Fees, limits, and settlement terms differ by provider and change over time, so get current figures in writing from your bank or wallet provider rather than relying on articles. Ask about receiving fees, settlement timing, and refund charges, then compare against your typical transaction size.',
      },
      {
        question: 'What should I do when the network is down or a payment seems stuck?',
        answer:
          'Do not ask the customer to pay again straight away. Check your merchant record, follow your provider\'s guidance for pending transactions, and offer cash or another method meanwhile. Keeping a charged confirmation phone and a cash float makes outages a minor inconvenience.',
      },
      {
        question: 'Should the customer type the amount, or should the code include it?',
        answer:
          'A printed counter code usually lets the customer type the amount, which suits variable sales but needs careful checking. An amount-filled code generated per transaction removes typing errors and eases matching to bills, but needs equipment and usually a connection. Many merchants use both.',
      },
    ]
  ), updatedAt: '2026-12-11' },
  art(
    'qr-payments-in-sri-lanka',
    'QR Payments in Sri Lanka: How They Work and How to Accept Them',
    'qr payments in sri lanka',
    'How QR payments work in Sri Lanka, how to set them up at the till, and the checks that keep every sale confirmed.',
    'Business & Regional',
    '7 min read',
    '2027-01-11',
    `
QR payments in Sri Lanka work the same way as QR payments anywhere else at the core: the seller shows a code, the customer scans it with a bank or wallet app, and the money moves between accounts. What changes from place to place is which apps customers use, how confirmations look, and what a good counter setup looks like. In Sri Lanka, the typical setting is small shops, cafes, market stalls, and tour vendors. A code beside the price list helps visitors who are scanning for the first time. This guide walks through the flow, the setup steps, and the checks that keep payments smooth.

### How a QR payment works in Sri Lanka

The flow has the same four steps in almost every setting:

1. **The merchant shows a code.** This can be a printed code fixed to the counter, a code on a small stand, or a code generated for one specific sale with the amount already filled in.
2. **The customer scans it.** The customer opens their bank or wallet app, points the camera at the code, and the app reads the payment details.
3. **The customer checks and confirms.** The app shows the payee name and the amount. The customer confirms the payment, often with a PIN, fingerprint, or face check.
4. **Both sides see a confirmation.** The customer sees a success screen, and the merchant checks their own confirmation before handing over the goods.

Two details make the difference between a smooth till and a disputed sale. First, a code with the amount already filled in removes the most common error, which is the customer typing the wrong amount. Second, the merchant should confirm the payment in their own app or on their own receipt record, not only by glancing at the customer phone screen. A customer screen can be faked or can show an older payment, so your own confirmation is the one that counts.

Connectivity matters too. If the shop connection drops, a payment can look sent on the customer side while the merchant side has not updated yet. Agree on a routine in advance: wait for your own confirmation, keep a written note of the reference if one is shown, and have a fallback ready, such as asking the customer to wait a moment or to try again.

### Setting up QR payments in Sri Lanka

Follow these steps in order, and test with a small real payment before you rely on the code for a full day of trade:

1. **Choose your provider.** This is usually your bank, a wallet app, or a payment provider that serves your customers. Ask which QR options it supports, what the customer sees, and how merchant confirmations arrive.
2. **Complete verification.** Most providers ask for business or identity details before issuing a merchant code. Gather the documents first so the application is not left half finished.
3. **Get your merchant code.** Ask for a code that shows your business name as the payee. A code that shows a bare account number or an unfamiliar name will make customers hesitate.
4. **Decide between a fixed code and per-sale codes.** A fixed printed code suits a counter where customers enter the amount. A per-sale code with the amount filled in suits invoices, deliveries, and higher-value sales where a typo would be costly.
5. **Print and place it.** Print at a size that scans comfortably from a normal standing distance, keep the code flat and glare-free, and place it where the customer naturally stands to pay.
6. **Run a live test.** Pay yourself a small amount with a different phone, check that the merchant confirmation arrives, and confirm the money lands in the expected account.
7. **Train anyone who takes payments.** Everyone at the till should know the confirmation routine, the fallback when a confirmation is slow, and how to handle a customer who says the payment went through but your side shows nothing.
8. **Reconcile daily.** Compare the day QR receipts against your provider statement. A short daily check catches a missing or duplicated payment while the details are still fresh.

### Where QR payments fit best in Sri Lanka

QR payments suit sales where the customer is standing in front of you and the amount is clear. Counter sales, market stalls, cafes, and small service counters are the natural fit, because the customer can scan, confirm, and collect in one short sequence. They also suit invoices and deliveries: a code on the invoice lets the customer pay from their phone without a return visit, and a code on a delivery note covers payment on handover.

They suit less well where the amount is not known until late, where several people share one till, or where the customer needs a formal receipt from a separate system. In those cases, keep QR as one option alongside your existing method, and decide in advance which method is the default for each sale type. A mixed setup works when staff know the rule; it fails when every sale becomes a negotiation about how to pay.

If you serve both local customers and visitors, label the code clearly. A short line such as the business name plus the words scan to pay, in the languages your customers actually read, prevents the most common confusion: a customer scanning a code that belongs to the neighbouring stall.

### Putting this into practice

Before you print a full batch, test one code end to end. Generate it, print it at the real size, scan it with two different phones in the real lighting, and confirm the payee name and amount look right. Then run one genuine small payment and reconcile it against your statement. A twenty-minute test now saves a day of untangling payments later.

### Common mistakes to avoid

Watch out for a code that has been swapped or covered. In a public space, check the code at the start of each day and compare it with a spare copy you keep behind the counter. Also watch for amount errors: when customers type the amount by hand, a missing digit is easy. Where your provider supports it, generate per-sale codes with the amount filled in for anything above a trivial sum. And keep the code away from the edge of a sign where it can be trimmed or folded.

### Quick checklist

- Your merchant code shows your business name as the payee.
- The code is printed large enough to scan from a normal standing distance.
- The code sits flat, glare-free, and clear of folds or stickers.
- You have tested a live payment and confirmed it in your own account.
- Staff know the confirmation routine and the slow-confirmation fallback.
- Per-sale codes with the amount filled in are used for higher-value sales.
- QR receipts are reconciled against your provider statement every day.

### Related tools and guides

- [menu QR code generator](/menu-qr-code-generator)
- [taxi QR suite](/taxi-qr-suite)
- [QR analytics simulator](/qr-analytics-simulator)
- [UPI QR code generator](/upi-qr-code-generator)
- [QR safety checker](/qr-safety-checker)
- [QR size guide](/qr-size-guide)
- [QR scanner](/qr-scanner)
`,
    [
      {
        question: 'Do customers in Sri Lanka need a special app to pay by QR?',
        answer:
          'Usually they need a bank or wallet app that supports QR payments, and most customers who already pay by phone have one. The merchant side needs no special app beyond whatever the provider uses to issue the code and show confirmations. If a customer does not have a suitable app, keep a second payment option available so the sale is not lost.',
      },
      {
        question: 'What should I do if a customer says the payment went through but I see nothing?',
        answer:
          'Ask the customer to wait while you check your own merchant confirmation and statement, and do not hand over goods on the strength of a customer screen alone. If the payment truly went through, it usually appears shortly or the provider can trace it from the reference. Keep a written note of the time, amount, and any reference shown, and agree a fallback with your provider before this happens.',
      },
      {
        question: 'Do I need a separate QR code for each till?',
        answer:
          'A separate code per till makes reconciliation easier, because you can tell which till took each payment. A single shared code is simpler to print, but it makes it harder to trace a disputed payment to one counter. For two or more tills, separate codes are usually worth the small extra effort.',
      },
    ]
  ),
  art(
    'qr-payments-in-mongolia',
    'QR Payments in Mongolia: How They Work and How to Accept Them',
    'qr payments in mongolia',
    'A plain-language guide to accepting QR payments in Mongolia: the scan-to-pay flow, setup steps, and daily reconciliation.',
    'Business & Regional',
    '5 min read',
    '2027-01-12',
    `
If you sell in Mongolia, a QR code at the counter can be one of the simplest ways to take a payment. The customer opens their usual bank or wallet app, scans your code, checks the name and amount, and confirms. You check the confirmation, and the sale is done. The usual setting is small shops, cafes, market stalls, and service counters. A spare printed code in the drawer is a simple backup when the main one wears out. The rest of this guide covers how the flow works, how to set it up, and how to avoid the mistakes that cause failed or disputed payments.

### How a QR payment works in Mongolia

The flow has the same four steps in almost every setting:

1. **The merchant shows a code.** This can be a printed code fixed to the counter, a code on a small stand, or a code generated for one specific sale with the amount already filled in.
2. **The customer scans it.** The customer opens their bank or wallet app, points the camera at the code, and the app reads the payment details.
3. **The customer checks and confirms.** The app shows the payee name and the amount. The customer confirms the payment, often with a PIN, fingerprint, or face check.
4. **Both sides see a confirmation.** The customer sees a success screen, and the merchant checks their own confirmation before handing over the goods.

Two details make the difference between a smooth till and a disputed sale. First, a code with the amount already filled in removes the most common error, which is the customer typing the wrong amount. Second, the merchant should confirm the payment in their own app or on their own receipt record, not only by glancing at the customer phone screen. A customer screen can be faked or can show an older payment, so your own confirmation is the one that counts.

Connectivity matters too. If the shop connection drops, a payment can look sent on the customer side while the merchant side has not updated yet. Agree on a routine in advance: wait for your own confirmation, keep a written note of the reference if one is shown, and have a fallback ready, such as asking the customer to wait a moment or to try again.

### Setting up QR payments in Mongolia

Follow these steps in order, and test with a small real payment before you rely on the code for a full day of trade:

1. **Choose your provider.** This is usually your bank, a wallet app, or a payment provider that serves your customers. Ask which QR options it supports, what the customer sees, and how merchant confirmations arrive.
2. **Complete verification.** Most providers ask for business or identity details before issuing a merchant code. Gather the documents first so the application is not left half finished.
3. **Get your merchant code.** Ask for a code that shows your business name as the payee. A code that shows a bare account number or an unfamiliar name will make customers hesitate.
4. **Decide between a fixed code and per-sale codes.** A fixed printed code suits a counter where customers enter the amount. A per-sale code with the amount filled in suits invoices, deliveries, and higher-value sales where a typo would be costly.
5. **Print and place it.** Print at a size that scans comfortably from a normal standing distance, keep the code flat and glare-free, and place it where the customer naturally stands to pay.
6. **Run a live test.** Pay yourself a small amount with a different phone, check that the merchant confirmation arrives, and confirm the money lands in the expected account.
7. **Train anyone who takes payments.** Everyone at the till should know the confirmation routine, the fallback when a confirmation is slow, and how to handle a customer who says the payment went through but your side shows nothing.
8. **Reconcile daily.** Compare the day QR receipts against your provider statement. A short daily check catches a missing or duplicated payment while the details are still fresh.

### Where QR payments fit best in Mongolia

QR payments suit sales where the customer is standing in front of you and the amount is clear. Counter sales, market stalls, cafes, and small service counters are the natural fit, because the customer can scan, confirm, and collect in one short sequence. They also suit invoices and deliveries: a code on the invoice lets the customer pay from their phone without a return visit, and a code on a delivery note covers payment on handover.

They suit less well where the amount is not known until late, where several people share one till, or where the customer needs a formal receipt from a separate system. In those cases, keep QR as one option alongside your existing method, and decide in advance which method is the default for each sale type. A mixed setup works when staff know the rule; it fails when every sale becomes a negotiation about how to pay.

If you serve both local customers and visitors, label the code clearly. A short line such as the business name plus the words scan to pay, in the languages your customers actually read, prevents the most common confusion: a customer scanning a code that belongs to the neighbouring stall.

### Putting this into practice

Pick one counter, one code, and one confirmation routine, and run it for a week. Print the code at the size you will actually use, test it with two different phones, and write down the exact steps staff should follow when a confirmation is slow. At the end of the week, compare the QR receipts against your statement and fix whatever caused the most friction before you roll the setup out to other tills.

### Common mistakes to avoid

The most common mistake is trusting the customer phone screen alone. A screenshot or an older confirmation can look convincing, so always check your own merchant confirmation before handing over goods. The next most common mistake is a code that shows the wrong payee name, which makes careful customers refuse to pay and sends others to the wrong account. Test the code yourself before it goes public. Finally, do not let the printed code fade, curl, or sit behind glare: a code that fails three times in a row will push customers back to cash.

### Quick checklist

- Your merchant code shows your business name as the payee.
- The code is printed large enough to scan from a normal standing distance.
- The code sits flat, glare-free, and clear of folds or stickers.
- You have tested a live payment and confirmed it in your own account.
- Staff know the confirmation routine and the slow-confirmation fallback.
- Per-sale codes with the amount filled in are used for higher-value sales.
- QR receipts are reconciled against your provider statement every day.

### Related tools and guides

- [bulk donation QR generator](/bulk-donation-qr-generator)
- [pharmacy QR suite](/pharmacy-qr-suite)
- [QR A/B test planner](/qr-a-b-test-planner)
- [regional payment QR guide](/regional-payment-qr)
- [printed QR tester](/printed-qr-tester)
- [UTM builder](/utm-builder)
- [blog](/blog)
`,
    [
      {
        question: 'Can I put a QR code on an invoice for customers in Mongolia?',
        answer:
          'Yes, a code on an invoice lets the customer pay from their phone without a return visit. Where your provider supports it, generate a per-sale code with the amount already filled in, so the customer cannot mistype it. Print the business name beside the code so the customer can confirm the payee before confirming.',
      },
      {
        question: 'How do refunds work for QR payments?',
        answer:
          'Refunds usually go through the same provider that processed the original payment, following that provider refund process. Ask your provider how refunds are started, how long they take, and whether the customer sees the refund in the same app. Keep the original payment reference, because it is what the provider will ask for.',
      },
      {
        question: 'How do I stop someone swapping my printed QR code?',
        answer:
          'Check the code at the start of each day and compare it against a spare copy kept behind the counter. Fix the code to the counter or frame it so a sticker cannot be laid over it unnoticed, and teach staff to look for overlays. A tampered code is a real risk in public spaces, so a quick daily check is cheap insurance.',
      },
    ]
  ),
  art(
    'qr-payments-in-south-korea',
    'QR Payments in South Korea: How They Work and How to Accept Them',
    'qr payments in south korea',
    'What a merchant in South Korea needs to accept QR payments: provider choice, printed codes, confirmations, and common pitfalls.',
    'Business & Regional',
    '6 min read',
    '2027-01-12',
    `
A QR payment in South Korea is a scan-to-pay flow: the merchant presents a code, the customer scans it with a bank or wallet app, and the payment is confirmed in the app. You do not need a card terminal for this to work, which is why it suits cafes, convenience shops, market stalls, and service counters. A code on the receipt gives customers a second chance to pay without returning to the till. Before you print anything, it helps to understand the exact steps, what the customer sees, and how you will confirm each payment.

### How a QR payment works in South Korea

The flow has the same four steps in almost every setting:

1. **The merchant shows a code.** This can be a printed code fixed to the counter, a code on a small stand, or a code generated for one specific sale with the amount already filled in.
2. **The customer scans it.** The customer opens their bank or wallet app, points the camera at the code, and the app reads the payment details.
3. **The customer checks and confirms.** The app shows the payee name and the amount. The customer confirms the payment, often with a PIN, fingerprint, or face check.
4. **Both sides see a confirmation.** The customer sees a success screen, and the merchant checks their own confirmation before handing over the goods.

Two details make the difference between a smooth till and a disputed sale. First, a code with the amount already filled in removes the most common error, which is the customer typing the wrong amount. Second, the merchant should confirm the payment in their own app or on their own receipt record, not only by glancing at the customer phone screen. A customer screen can be faked or can show an older payment, so your own confirmation is the one that counts.

Connectivity matters too. If the shop connection drops, a payment can look sent on the customer side while the merchant side has not updated yet. Agree on a routine in advance: wait for your own confirmation, keep a written note of the reference if one is shown, and have a fallback ready, such as asking the customer to wait a moment or to try again.

### Setting up QR payments in South Korea

Follow these steps in order, and test with a small real payment before you rely on the code for a full day of trade:

1. **Choose your provider.** This is usually your bank, a wallet app, or a payment provider that serves your customers. Ask which QR options it supports, what the customer sees, and how merchant confirmations arrive.
2. **Complete verification.** Most providers ask for business or identity details before issuing a merchant code. Gather the documents first so the application is not left half finished.
3. **Get your merchant code.** Ask for a code that shows your business name as the payee. A code that shows a bare account number or an unfamiliar name will make customers hesitate.
4. **Decide between a fixed code and per-sale codes.** A fixed printed code suits a counter where customers enter the amount. A per-sale code with the amount filled in suits invoices, deliveries, and higher-value sales where a typo would be costly.
5. **Print and place it.** Print at a size that scans comfortably from a normal standing distance, keep the code flat and glare-free, and place it where the customer naturally stands to pay.
6. **Run a live test.** Pay yourself a small amount with a different phone, check that the merchant confirmation arrives, and confirm the money lands in the expected account.
7. **Train anyone who takes payments.** Everyone at the till should know the confirmation routine, the fallback when a confirmation is slow, and how to handle a customer who says the payment went through but your side shows nothing.
8. **Reconcile daily.** Compare the day QR receipts against your provider statement. A short daily check catches a missing or duplicated payment while the details are still fresh.

### Where QR payments fit best in South Korea

QR payments suit sales where the customer is standing in front of you and the amount is clear. Counter sales, market stalls, cafes, and small service counters are the natural fit, because the customer can scan, confirm, and collect in one short sequence. They also suit invoices and deliveries: a code on the invoice lets the customer pay from their phone without a return visit, and a code on a delivery note covers payment on handover.

They suit less well where the amount is not known until late, where several people share one till, or where the customer needs a formal receipt from a separate system. In those cases, keep QR as one option alongside your existing method, and decide in advance which method is the default for each sale type. A mixed setup works when staff know the rule; it fails when every sale becomes a negotiation about how to pay.

If you serve both local customers and visitors, label the code clearly. A short line such as the business name plus the words scan to pay, in the languages your customers actually read, prevents the most common confusion: a customer scanning a code that belongs to the neighbouring stall.

### Putting this into practice

Start with a single till and a single printed code. Run a small live payment with a second phone, confirm the money lands in the right account, and show every person who takes payments how to check the merchant confirmation. Keep a notebook by the till for the first week and log anything odd, such as a slow confirmation or a customer who scanned the wrong code. That log is what turns a rough first week into a reliable routine.

### Common mistakes to avoid

Three mistakes cause most QR payment trouble. The first is a code printed too small or placed where glare hits it, so customers scan repeatedly and give up. The second is no agreed fallback when a confirmation is slow, which leaves staff improvising under pressure. The third is skipping the daily reconciliation, so a missing payment is only noticed days later when nobody remembers the sale. Fix those three and most days run without drama.

### Quick checklist

- Your merchant code shows your business name as the payee.
- The code is printed large enough to scan from a normal standing distance.
- The code sits flat, glare-free, and clear of folds or stickers.
- You have tested a live payment and confirmed it in your own account.
- Staff know the confirmation routine and the slow-confirmation fallback.
- Per-sale codes with the amount filled in are used for higher-value sales.
- QR receipts are reconciled against your provider statement every day.

### Related tools and guides

- [bulk coupon QR generator](/bulk-coupon-qr-generator)
- [museum QR suite](/museum-qr-suite)
- [QR batch validator](/qr-batch-validator)
- [Pakistan payment QR guide](/pakistan-payment-qr)
- [QR size calculator](/qr-size-calculator)
- [QR placement guide](/qr-placement-guide)
- [QR safety checker](/qr-safety-checker)
`,
    [
      {
        question: 'Should the amount be filled in, or should the customer type it?',
        answer:
          'A filled-in amount is safer for anything above a trivial sum, because it removes typing errors. A blank-amount code suits a counter where the customer pays the same small price each time, but it relies on the customer entering the amount correctly. Where your provider supports per-sale codes, use them for invoices, deliveries, and higher-value sales.',
      },
      {
        question: 'What if the internet connection drops during a payment?',
        answer:
          'Wait for your own merchant confirmation before treating the sale as complete, and keep a written note of any reference the customer can show. A payment can look sent on the customer side while the merchant side has not updated yet. Agree a fallback in advance, such as asking the customer to wait a moment, retrying, or using another payment method.',
      },
      {
        question: 'Do QR payments work for deliveries?',
        answer:
          'Yes, a code on the delivery note or invoice lets the customer pay on handover. A per-sale code with the amount filled in works best here, because the courier does not need to handle cash or a terminal. Make sure the courier knows to check the merchant confirmation before leaving, not only the customer screen.',
      },
    ]
  ),
  art(
    'qr-payments-in-japan',
    'QR Payments in Japan: How They Work and How to Accept Them',
    'qr payments in japan',
    'Set up QR payments in Japan with confidence, from your first merchant code to a reliable daily confirmation routine.',
    'Business & Regional',
    '7 min read',
    '2027-01-12',
    `
For a small business in Japan, QR payments remove a surprising amount of friction. There is no cash to count, no card machine to maintain, and the customer uses an app they already trust. The everyday setting is cafes, shops, market stalls, and service counters. A neat, clearly labelled code fits naturally beside a till in a small shop. This article explains the flow in plain terms, then gives you a setup checklist you can follow in an afternoon.

### How a QR payment works in Japan

The flow has the same four steps in almost every setting:

1. **The merchant shows a code.** This can be a printed code fixed to the counter, a code on a small stand, or a code generated for one specific sale with the amount already filled in.
2. **The customer scans it.** The customer opens their bank or wallet app, points the camera at the code, and the app reads the payment details.
3. **The customer checks and confirms.** The app shows the payee name and the amount. The customer confirms the payment, often with a PIN, fingerprint, or face check.
4. **Both sides see a confirmation.** The customer sees a success screen, and the merchant checks their own confirmation before handing over the goods.

Two details make the difference between a smooth till and a disputed sale. First, a code with the amount already filled in removes the most common error, which is the customer typing the wrong amount. Second, the merchant should confirm the payment in their own app or on their own receipt record, not only by glancing at the customer phone screen. A customer screen can be faked or can show an older payment, so your own confirmation is the one that counts.

Connectivity matters too. If the shop connection drops, a payment can look sent on the customer side while the merchant side has not updated yet. Agree on a routine in advance: wait for your own confirmation, keep a written note of the reference if one is shown, and have a fallback ready, such as asking the customer to wait a moment or to try again.

### Setting up QR payments in Japan

Follow these steps in order, and test with a small real payment before you rely on the code for a full day of trade:

1. **Choose your provider.** This is usually your bank, a wallet app, or a payment provider that serves your customers. Ask which QR options it supports, what the customer sees, and how merchant confirmations arrive.
2. **Complete verification.** Most providers ask for business or identity details before issuing a merchant code. Gather the documents first so the application is not left half finished.
3. **Get your merchant code.** Ask for a code that shows your business name as the payee. A code that shows a bare account number or an unfamiliar name will make customers hesitate.
4. **Decide between a fixed code and per-sale codes.** A fixed printed code suits a counter where customers enter the amount. A per-sale code with the amount filled in suits invoices, deliveries, and higher-value sales where a typo would be costly.
5. **Print and place it.** Print at a size that scans comfortably from a normal standing distance, keep the code flat and glare-free, and place it where the customer naturally stands to pay.
6. **Run a live test.** Pay yourself a small amount with a different phone, check that the merchant confirmation arrives, and confirm the money lands in the expected account.
7. **Train anyone who takes payments.** Everyone at the till should know the confirmation routine, the fallback when a confirmation is slow, and how to handle a customer who says the payment went through but your side shows nothing.
8. **Reconcile daily.** Compare the day QR receipts against your provider statement. A short daily check catches a missing or duplicated payment while the details are still fresh.

### Where QR payments fit best in Japan

QR payments suit sales where the customer is standing in front of you and the amount is clear. Counter sales, market stalls, cafes, and small service counters are the natural fit, because the customer can scan, confirm, and collect in one short sequence. They also suit invoices and deliveries: a code on the invoice lets the customer pay from their phone without a return visit, and a code on a delivery note covers payment on handover.

They suit less well where the amount is not known until late, where several people share one till, or where the customer needs a formal receipt from a separate system. In those cases, keep QR as one option alongside your existing method, and decide in advance which method is the default for each sale type. A mixed setup works when staff know the rule; it fails when every sale becomes a negotiation about how to pay.

If you serve both local customers and visitors, label the code clearly. A short line such as the business name plus the words scan to pay, in the languages your customers actually read, prevents the most common confusion: a customer scanning a code that belongs to the neighbouring stall.

### Putting this into practice

Before you print a full batch, test one code end to end. Generate it, print it at the real size, scan it with two different phones in the real lighting, and confirm the payee name and amount look right. Then run one genuine small payment and reconcile it against your statement. A twenty-minute test now saves a day of untangling payments later.

### Common mistakes to avoid

Watch out for a code that has been swapped or covered. In a public space, check the code at the start of each day and compare it with a spare copy you keep behind the counter. Also watch for amount errors: when customers type the amount by hand, a missing digit is easy. Where your provider supports it, generate per-sale codes with the amount filled in for anything above a trivial sum. And keep the code away from the edge of a sign where it can be trimmed or folded.

### Quick checklist

- Your merchant code shows your business name as the payee.
- The code is printed large enough to scan from a normal standing distance.
- The code sits flat, glare-free, and clear of folds or stickers.
- You have tested a live payment and confirmed it in your own account.
- Staff know the confirmation routine and the slow-confirmation fallback.
- Per-sale codes with the amount filled in are used for higher-value sales.
- QR receipts are reconciled against your provider statement every day.

### Related tools and guides

- [bulk ticket QR generator](/bulk-ticket-qr-generator)
- [church QR suite](/church-qr-suite)
- [QR consent note builder](/qr-consent-note-builder)
- [payment QR codes](/payment-qr)
- [bulk generator](/bulk-generator)
- [QR scanner](/qr-scanner)
- [QR size guide](/qr-size-guide)
`,
    [
      {
        question: 'How do I reconcile QR payments at the end of the day?',
        answer:
          'Compare the QR receipts or provider statement against your till record for the day, and chase anything that does not match while the details are fresh. A short daily check catches a missing, duplicated, or mis-keyed payment before it becomes a dispute. Keep the habit even on quiet days, because that is when a single missing payment is easiest to spot.',
      },
      {
        question: 'Can a customer pay by QR if they are visiting from another country?',
        answer:
          'It depends on whether their bank or wallet app supports the QR format your code uses, so do not assume it will work. Keep a second payment option for visitors, and label the code clearly so a visitor can tell before scanning whether it applies to them. If visitors are a large share of your sales, ask your provider which customer apps can scan your code.',
      },
      {
        question: 'Should I still accept cash alongside QR payments?',
        answer:
          'Keeping cash as an option is sensible while some customers lack a suitable app, have a dead battery, or simply prefer cash. QR payments reduce cash handling rather than replacing it overnight. Decide which method is the default for each sale type, and make sure staff apply the rule consistently.',
      },
    ]
  ),
  art(
    'qr-payments-in-taiwan',
    'QR Payments in Taiwan: How They Work and How to Accept Them',
    'qr payments in taiwan',
    'How QR payments work in Taiwan, how to set them up at the till, and the checks that keep every sale confirmed.',
    'Business & Regional',
    '5 min read',
    '2027-01-13',
    `
QR payments in Taiwan work the same way as QR payments anywhere else at the core: the seller shows a code, the customer scans it with a bank or wallet app, and the money moves between accounts. What changes from place to place is which apps customers use, how confirmations look, and what a good counter setup looks like. In Taiwan, the typical setting is night-market stalls, cafes, shops, and service counters. A code on a small stand at the stall front keeps the queue moving at peak hours. This guide walks through the flow, the setup steps, and the checks that keep payments smooth.

### How a QR payment works in Taiwan

The flow has the same four steps in almost every setting:

1. **The merchant shows a code.** This can be a printed code fixed to the counter, a code on a small stand, or a code generated for one specific sale with the amount already filled in.
2. **The customer scans it.** The customer opens their bank or wallet app, points the camera at the code, and the app reads the payment details.
3. **The customer checks and confirms.** The app shows the payee name and the amount. The customer confirms the payment, often with a PIN, fingerprint, or face check.
4. **Both sides see a confirmation.** The customer sees a success screen, and the merchant checks their own confirmation before handing over the goods.

Two details make the difference between a smooth till and a disputed sale. First, a code with the amount already filled in removes the most common error, which is the customer typing the wrong amount. Second, the merchant should confirm the payment in their own app or on their own receipt record, not only by glancing at the customer phone screen. A customer screen can be faked or can show an older payment, so your own confirmation is the one that counts.

Connectivity matters too. If the shop connection drops, a payment can look sent on the customer side while the merchant side has not updated yet. Agree on a routine in advance: wait for your own confirmation, keep a written note of the reference if one is shown, and have a fallback ready, such as asking the customer to wait a moment or to try again.

### Setting up QR payments in Taiwan

Follow these steps in order, and test with a small real payment before you rely on the code for a full day of trade:

1. **Choose your provider.** This is usually your bank, a wallet app, or a payment provider that serves your customers. Ask which QR options it supports, what the customer sees, and how merchant confirmations arrive.
2. **Complete verification.** Most providers ask for business or identity details before issuing a merchant code. Gather the documents first so the application is not left half finished.
3. **Get your merchant code.** Ask for a code that shows your business name as the payee. A code that shows a bare account number or an unfamiliar name will make customers hesitate.
4. **Decide between a fixed code and per-sale codes.** A fixed printed code suits a counter where customers enter the amount. A per-sale code with the amount filled in suits invoices, deliveries, and higher-value sales where a typo would be costly.
5. **Print and place it.** Print at a size that scans comfortably from a normal standing distance, keep the code flat and glare-free, and place it where the customer naturally stands to pay.
6. **Run a live test.** Pay yourself a small amount with a different phone, check that the merchant confirmation arrives, and confirm the money lands in the expected account.
7. **Train anyone who takes payments.** Everyone at the till should know the confirmation routine, the fallback when a confirmation is slow, and how to handle a customer who says the payment went through but your side shows nothing.
8. **Reconcile daily.** Compare the day QR receipts against your provider statement. A short daily check catches a missing or duplicated payment while the details are still fresh.

### Where QR payments fit best in Taiwan

QR payments suit sales where the customer is standing in front of you and the amount is clear. Counter sales, market stalls, cafes, and small service counters are the natural fit, because the customer can scan, confirm, and collect in one short sequence. They also suit invoices and deliveries: a code on the invoice lets the customer pay from their phone without a return visit, and a code on a delivery note covers payment on handover.

They suit less well where the amount is not known until late, where several people share one till, or where the customer needs a formal receipt from a separate system. In those cases, keep QR as one option alongside your existing method, and decide in advance which method is the default for each sale type. A mixed setup works when staff know the rule; it fails when every sale becomes a negotiation about how to pay.

If you serve both local customers and visitors, label the code clearly. A short line such as the business name plus the words scan to pay, in the languages your customers actually read, prevents the most common confusion: a customer scanning a code that belongs to the neighbouring stall.

### Putting this into practice

Pick one counter, one code, and one confirmation routine, and run it for a week. Print the code at the size you will actually use, test it with two different phones, and write down the exact steps staff should follow when a confirmation is slow. At the end of the week, compare the QR receipts against your statement and fix whatever caused the most friction before you roll the setup out to other tills.

### Common mistakes to avoid

The most common mistake is trusting the customer phone screen alone. A screenshot or an older confirmation can look convincing, so always check your own merchant confirmation before handing over goods. The next most common mistake is a code that shows the wrong payee name, which makes careful customers refuse to pay and sends others to the wrong account. Test the code yourself before it goes public. Finally, do not let the printed code fade, curl, or sit behind glare: a code that fails three times in a row will push customers back to cash.

### Quick checklist

- Your merchant code shows your business name as the payee.
- The code is printed large enough to scan from a normal standing distance.
- The code sits flat, glare-free, and clear of folds or stickers.
- You have tested a live payment and confirmed it in your own account.
- Staff know the confirmation routine and the slow-confirmation fallback.
- Per-sale codes with the amount filled in are used for higher-value sales.
- QR receipts are reconciled against your provider statement every day.

### Related tools and guides

- [donation QR code generator](/donation-qr-code-generator)
- [retail QR suite](/retail-qr-suite)
- [QR batch validator](/qr-batch-validator)
- [payment QR codes](/payment-qr)
- [QR safety checker](/qr-safety-checker)
- [QR scanner](/qr-scanner)
- [printed QR tester](/printed-qr-tester)
`,
    [
      {
        question: 'Do customers in Taiwan need a special app to pay by QR?',
        answer:
          'Usually they need a bank or wallet app that supports QR payments, and most customers who already pay by phone have one. The merchant side needs no special app beyond whatever the provider uses to issue the code and show confirmations. If a customer does not have a suitable app, keep a second payment option available so the sale is not lost.',
      },
      {
        question: 'What should I do if a customer says the payment went through but I see nothing?',
        answer:
          'Ask the customer to wait while you check your own merchant confirmation and statement, and do not hand over goods on the strength of a customer screen alone. If the payment truly went through, it usually appears shortly or the provider can trace it from the reference. Keep a written note of the time, amount, and any reference shown, and agree a fallback with your provider before this happens.',
      },
      {
        question: 'Do I need a separate QR code for each till?',
        answer:
          'A separate code per till makes reconciliation easier, because you can tell which till took each payment. A single shared code is simpler to print, but it makes it harder to trace a disputed payment to one counter. For two or more tills, separate codes are usually worth the small extra effort.',
      },
    ]
  ),
  art(
    'qr-payments-in-australia',
    'QR Payments in Australia: How They Work and How to Accept Them',
    'qr payments in australia',
    'A plain-language guide to accepting QR payments in Australia: the scan-to-pay flow, setup steps, and daily reconciliation.',
    'Business & Regional',
    '6 min read',
    '2027-01-13',
    `
If you sell in Australia, a QR code at the counter can be one of the simplest ways to take a payment. The customer opens their usual bank or wallet app, scans your code, checks the name and amount, and confirms. You check the confirmation, and the sale is done. The usual setting is cafes, market stalls, shops, and service providers. A code on the invoice works well for tradespeople paid after the job is finished. The rest of this guide covers how the flow works, how to set it up, and how to avoid the mistakes that cause failed or disputed payments.

### How a QR payment works in Australia

The flow has the same four steps in almost every setting:

1. **The merchant shows a code.** This can be a printed code fixed to the counter, a code on a small stand, or a code generated for one specific sale with the amount already filled in.
2. **The customer scans it.** The customer opens their bank or wallet app, points the camera at the code, and the app reads the payment details.
3. **The customer checks and confirms.** The app shows the payee name and the amount. The customer confirms the payment, often with a PIN, fingerprint, or face check.
4. **Both sides see a confirmation.** The customer sees a success screen, and the merchant checks their own confirmation before handing over the goods.

Two details make the difference between a smooth till and a disputed sale. First, a code with the amount already filled in removes the most common error, which is the customer typing the wrong amount. Second, the merchant should confirm the payment in their own app or on their own receipt record, not only by glancing at the customer phone screen. A customer screen can be faked or can show an older payment, so your own confirmation is the one that counts.

Connectivity matters too. If the shop connection drops, a payment can look sent on the customer side while the merchant side has not updated yet. Agree on a routine in advance: wait for your own confirmation, keep a written note of the reference if one is shown, and have a fallback ready, such as asking the customer to wait a moment or to try again.

### Setting up QR payments in Australia

Follow these steps in order, and test with a small real payment before you rely on the code for a full day of trade:

1. **Choose your provider.** This is usually your bank, a wallet app, or a payment provider that serves your customers. Ask which QR options it supports, what the customer sees, and how merchant confirmations arrive.
2. **Complete verification.** Most providers ask for business or identity details before issuing a merchant code. Gather the documents first so the application is not left half finished.
3. **Get your merchant code.** Ask for a code that shows your business name as the payee. A code that shows a bare account number or an unfamiliar name will make customers hesitate.
4. **Decide between a fixed code and per-sale codes.** A fixed printed code suits a counter where customers enter the amount. A per-sale code with the amount filled in suits invoices, deliveries, and higher-value sales where a typo would be costly.
5. **Print and place it.** Print at a size that scans comfortably from a normal standing distance, keep the code flat and glare-free, and place it where the customer naturally stands to pay.
6. **Run a live test.** Pay yourself a small amount with a different phone, check that the merchant confirmation arrives, and confirm the money lands in the expected account.
7. **Train anyone who takes payments.** Everyone at the till should know the confirmation routine, the fallback when a confirmation is slow, and how to handle a customer who says the payment went through but your side shows nothing.
8. **Reconcile daily.** Compare the day QR receipts against your provider statement. A short daily check catches a missing or duplicated payment while the details are still fresh.

### Where QR payments fit best in Australia

QR payments suit sales where the customer is standing in front of you and the amount is clear. Counter sales, market stalls, cafes, and small service counters are the natural fit, because the customer can scan, confirm, and collect in one short sequence. They also suit invoices and deliveries: a code on the invoice lets the customer pay from their phone without a return visit, and a code on a delivery note covers payment on handover.

They suit less well where the amount is not known until late, where several people share one till, or where the customer needs a formal receipt from a separate system. In those cases, keep QR as one option alongside your existing method, and decide in advance which method is the default for each sale type. A mixed setup works when staff know the rule; it fails when every sale becomes a negotiation about how to pay.

If you serve both local customers and visitors, label the code clearly. A short line such as the business name plus the words scan to pay, in the languages your customers actually read, prevents the most common confusion: a customer scanning a code that belongs to the neighbouring stall.

### Putting this into practice

Start with a single till and a single printed code. Run a small live payment with a second phone, confirm the money lands in the right account, and show every person who takes payments how to check the merchant confirmation. Keep a notebook by the till for the first week and log anything odd, such as a slow confirmation or a customer who scanned the wrong code. That log is what turns a rough first week into a reliable routine.

### Common mistakes to avoid

Three mistakes cause most QR payment trouble. The first is a code printed too small or placed where glare hits it, so customers scan repeatedly and give up. The second is no agreed fallback when a confirmation is slow, which leaves staff improvising under pressure. The third is skipping the daily reconciliation, so a missing payment is only noticed days later when nobody remembers the sale. Fix those three and most days run without drama.

### Quick checklist

- Your merchant code shows your business name as the payee.
- The code is printed large enough to scan from a normal standing distance.
- The code sits flat, glare-free, and clear of folds or stickers.
- You have tested a live payment and confirmed it in your own account.
- Staff know the confirmation routine and the slow-confirmation fallback.
- Per-sale codes with the amount filled in are used for higher-value sales.
- QR receipts are reconciled against your provider statement every day.

### Related tools and guides

- [coupon QR code generator](/coupon-qr-code-generator)
- [restaurant QR suite](/restaurant-qr-suite)
- [QR consent note builder](/qr-consent-note-builder)
- [UPI QR code generator](/upi-qr-code-generator)
- [QR size calculator](/qr-size-calculator)
- [QR placement guide](/qr-placement-guide)
- [blog](/blog)
`,
    [
      {
        question: 'Can I put a QR code on an invoice for customers in Australia?',
        answer:
          'Yes, a code on an invoice lets the customer pay from their phone without a return visit. Where your provider supports it, generate a per-sale code with the amount already filled in, so the customer cannot mistype it. Print the business name beside the code so the customer can confirm the payee before confirming.',
      },
      {
        question: 'How do refunds work for QR payments?',
        answer:
          'Refunds usually go through the same provider that processed the original payment, following that provider refund process. Ask your provider how refunds are started, how long they take, and whether the customer sees the refund in the same app. Keep the original payment reference, because it is what the provider will ask for.',
      },
      {
        question: 'How do I stop someone swapping my printed QR code?',
        answer:
          'Check the code at the start of each day and compare it against a spare copy kept behind the counter. Fix the code to the counter or frame it so a sticker cannot be laid over it unnoticed, and teach staff to look for overlays. A tampered code is a real risk in public spaces, so a quick daily check is cheap insurance.',
      },
    ]
  ),
  { ...art(
    'qr-payments-in-new-zealand',
    'QR Payments in New Zealand: How They Work and How to Accept Them',
    'qr payments in new zealand',
    'What a merchant in New Zealand needs to accept QR payments: provider choice, printed codes, confirmations, and common pitfalls.',
    'Business & Regional',
    '13 min read',
    '2027-01-13',
    `
A visitor who has paid by QR code overseas may ask why your New Zealand shop cannot simply print a code and accept money the same way. The honest answer is that New Zealand has no single dominant consumer QR payment scheme comparable to India's UPI, where one code works across banks and apps. QR payment here runs through individual banks, payment providers, and card-linked wallets, and a merchant code is issued by the provider behind it. A generic generator cannot create a bank-settled payment code from nothing. This guide explains what options realistically exist, what to ask a provider, how to display and confirm payments, and where a free browser tool helps with links and information codes instead.

### 1. The New Zealand landscape in plain terms

Most everyday electronic payment in New Zealand happens by card, contactless tap, or bank transfer, rather than by scanning a merchant QR code. That does not mean QR payment is impossible; it means it is fragmented. A code issued through one provider may only work for customers using that provider app, a participating bank app, or a wallet linked to a card. Before investing in signage, ask who your customers are and what they already use. Tourists may expect QR payment because it is normal at home, while local regulars may prefer to tap a card. The right question is not whether QR codes work in general, but which provider your customers can actually pay through, what it costs you, and how you will confirm each payment. Treat QR as one option alongside existing methods, not a replacement for them.

### 2. Why the provider must issue your merchant code

A payment code that settles into your account is tied to a merchant record: your business name, settlement account, fee arrangement, and the provider rules for refunds and disputes. Only the bank or provider holding that record can issue a code that points to it. A generic QR generator encodes text or a web address; it cannot verify your identity, open a merchant account, or make funds settle to you. If you print a code containing your bank account number as plain text, customers would have to copy details manually, errors become likely, and you have published account details more widely than necessary. Start with your own bank and ask what merchant QR or payment-link options it offers, then compare independent providers. Our [payment QR overview](/payment-qr) explains the difference between provider-issued codes and codes you generate yourself.

### 3. Questions to ask before choosing a provider

Ask every provider the same questions and keep the answers in writing. Which customer apps or wallets can scan your code, and must customers hold an account with that provider? How will you be notified of payment, and when does money reach your bank account, including weekends? What are the transaction fees, monthly fees, setup costs, and refund charges? What identification and business documents are needed to open the merchant account? How are wrong amounts, duplicate payments, and refund requests handled? Can payments carry an order or invoice reference so you can reconcile them? What support exists outside office hours? Fees and product names change, so rely on current written quotes rather than old articles or overseas comparisons. Compare total cost against your typical transaction size and the share of customers likely to use the option.

Match the option to your trading pattern. A cafe with a queue needs confirmation that is instant and visible to the person on the till, not a report checked later. A market stall needs a code that survives weather and works when mobile coverage is patchy. A tradesperson or consultant sending invoices may get more value from a provider payment link on the invoice than from a counter sticker nobody sees. A charity or community group collecting donations must check whether the provider allows that use and how donor receipts are handled. Write down where the code will live, who checks payments, who can issue refunds, and what happens when the usual person is away. Those answers expose weak options quickly and stop you paying monthly fees for a method your customers never use.

### 4. Printed codes, dynamic codes, and payment links

A printed static code identifies your business and usually lets the customer enter the amount. It suits a market stall, a honesty-box style setup with staff present, or variable amounts such as donations, provided the provider supports that use. Its weakness is typing error, so confirmation matters. A dynamic code is generated per transaction, on a screen or receipt, with the amount prefilled, which reduces mistakes and helps match payments to orders. A payment link is a third route: the provider gives you a link for an invoice, email, or web page, and the customer pays through the provider checkout. If a provider issues such a link, you can turn it into a printable code with our [URL QR code generator](/url-qr-code-generator), but the link must come from the provider. Never invent a payment link format yourself.

### 5. Card-linked wallets and what customers experience

Some QR payment experiences are really card payments in disguise: the customer scans, then confirms using a wallet or app that charges their stored card. For the customer it feels like QR payment; for you, the fees and dispute rules may follow card payment rather than bank transfer. That distinction matters, so ask the provider how the transaction is classified, what fees apply, and what happens if the customer disputes the charge with their card issuer. Also ask what the customer sees on screen before confirming. Your trading name should appear clearly and match your signage, because that name check is the customer main defence against paying the wrong business. If the name shown is a parent company or an unfamiliar abbreviation, ask whether it can be changed, and warn customers on your sign what name to expect.

### 6. Displaying the code so it scans first time

Place the code where customers naturally pause, at a comfortable height, away from window glare and not behind scratched or reflective plastic. Print it generously sized for the scanning distance; a counter code read from half a metre should be several centimetres across, and larger helps older phone cameras. Use dark modules on a plain white background, keep the blank quiet zone around all four sides intact, and never stretch the square or crop its margin to fit a design. Matte lamination reduces reflections from ceiling lights. Do not place a logo over the centre unless the provider issued the code that way, because covering modules can break scanning. Test the actual printed copy, in real shop lighting, with more than one phone. Our [QR size calculator](/qr-size-calculator) and [printed QR tester](/printed-qr-tester) help check size and readability before a print run.

Think about the customer side of the counter as well. Clear signage should say which apps or wallets are accepted, what name will appear on the payment screen, and the three steps to pay. If customers must download a new app and create an account before paying, many will simply choose card or cash instead, so be realistic about uptake. Staff should be able to explain the option in one sentence and offer the fallback without making the customer feel awkward. Accessibility matters too: some customers cannot easily hold a phone steady, read small text, or use a banking app under time pressure. Keeping card and cash available is not a failure of the QR rollout; it is good service. Review usage after a few weeks and keep the method only if real customers choose it.

### 7. Confirming payment without trusting screenshots

Decide in advance what counts as paid, and train every staff member on the same routine. The customer shows their confirmation, staff check the merchant name, amount, and time, and then staff verify the payment in your own provider app, terminal, or bank record before releasing goods. Never trust a customer screenshot alone: screenshots can be old, edited, or from a payment to a different business. If notifications arrive on a phone or tablet, keep that device charged, audible, and signed in during trading. For larger amounts, wait for the provider record rather than relying on the customer screen. Agree what staff should say when a customer insists money has left their account but nothing appears on yours, and how long to wait before suggesting they contact their bank or provider. A calm script prevents conflict. One more practical check is worth doing before launch: run a small real payment through the whole journey yourself, from scanning the printed code to seeing the money in your settlement record, and time how long each step takes. Note what the customer screen shows, what notification you receive, and how the reference appears. That single test reveals confusing names, slow notifications, and reconciliation gaps while the stakes are tiny, rather than during a busy Saturday queue with a line of customers watching and waiting behind the person paying.

### 8. Sticker-swap fraud and everyday security

A fraudster can stick their own code over yours so customers pay them instead, and the fake sticker may copy your branding. Reduce the risk by mounting the code in a frame or under a fixed clear cover rather than as a loose sticker, especially outdoors. Check it at opening time: feel for a raised edge, compare it with a photo of the genuine code, and scan it yourself to confirm the payee name shown is yours. If the name is wrong, remove the code, stop using it, and contact your provider. Print a short instruction beside the code asking customers to check your business name on their screen before confirming. Use our [QR safety checker](/qr-safety-checker) when you want to inspect what a code contains, and test codes with a [QR scanner](/qr-scanner) before customers rely on them.

### 9. Fees, settlement, records, and reconciliation

Do not budget from invented figures. Ask the provider to confirm in writing the per-transaction fee, any minimum or monthly charge, settlement timing, refund costs, and whether fees are deducted before settlement or billed separately. Ask how transaction records export for your accountant, how references appear on your bank statement, and how long records are retained. Use order or invoice numbers as references where the provider allows, and reconcile the provider report against your till or order book daily while details are fresh. If you trade at markets or events, ask what happens with poor mobile coverage and whether there is any offline option, or whether you should fall back to card and cash. Clear answers on settlement and records usually matter more than a small difference in headline fee.

Keep a simple fallback and review routine. QR payment depends on the customer phone, battery, data connection, and provider systems all working at once, so staff should know how to switch to card or cash smoothly. At the end of each day, match the provider report to your sales records, note any payment that arrived without a matching order, and follow up while details are fresh. Keep provider references for refunds and disputes, because support teams will ask for them. If several staff share access, ask about separate user roles so you can see who confirmed or refunded a payment. Finally, recheck the displayed code whenever you change bank accounts, trading names, or providers, and destroy old signage the same day. Small routines like these prevent the most common losses.

### 10. Where a free generator helps, mistakes to avoid, and conclusion

A browser-based generator is genuinely useful for codes you control: menus, price lists, booking pages, guest Wi-Fi, review links, and event information. Those static codes never expire and carry no scan tracking, because the information lives inside the code. Our generators run in your browser with no uploads and no account, so what you type stays on your device. What a generator cannot do is issue a bank-settled merchant payment code, and printing your account number as text is not a safe substitute. Common mistakes include printing a code before the merchant account is active, shrinking it to fit a flyer, accepting screenshots as proof, and leaving an old provider code on display after switching services. For regional formats generally, see our [regional payment QR guide](/regional-payment-qr). QR payment in New Zealand can be a useful extra option when the provider, customer base, and confirmation routine line up. Choose carefully, ask the fee and settlement questions in writing, display the code well, and verify every payment in your own record.
`,
    [
      {
        question: 'Does New Zealand have one universal QR payment scheme?',
        answer:
          'No. Unlike India\'s UPI, New Zealand has no single dominant consumer QR payment scheme that works across all banks and apps. Options run through individual banks, payment providers, and card-linked wallets. Ask each provider which customer apps can scan its merchant code before committing to signage or fees.',
      },
      {
        question: 'Can I make a merchant payment code with a free generator?',
        answer:
          'No. A generator encodes a link or text, but it cannot open a merchant account or settle money into your bank account. Your bank or payment provider must issue the code. If the provider gives you a payment link, a generator can turn that link into a printable QR code.',
      },
      {
        question: 'Why might a QR payment really be a card payment?',
        answer:
          'Some apps charge a stored card after the customer scans, so the experience looks like QR payment while fees and dispute rules follow card payment. Ask the provider how transactions are classified, what fees apply, and what happens if a customer disputes the charge with their card issuer.',
      },
      {
        question: 'How do I confirm a customer has actually paid?',
        answer:
          'Verify the payment in your own provider app, terminal, or bank record, matching the amount, time, and reference. Use the customer confirmation screen as a prompt only, and never trust a screenshot alone, since it may be old or edited. Release goods after your own record shows payment.',
      },
      {
        question: 'What should I ask about fees and settlement?',
        answer:
          'Ask for per-transaction fees, minimum and monthly charges, refund costs, and settlement timing including weekends, all in writing. Fees vary by provider and change over time, so avoid budgeting from old articles. Compare total cost against your typical transaction size and likely customer usage.',
      },
      {
        question: 'How do I protect my counter code from sticker swapping?',
        answer:
          'Mount the code in a frame or under a fixed clear cover, check it at opening time, and scan it yourself to confirm the payee name is yours. Feel for a raised sticker edge, and ask customers to verify your business name on their screen before they confirm payment.',
      },
      {
        question: 'Do static QR codes expire or track who scans them?',
        answer:
          'A static code you generate yourself never expires and includes no scan tracking, because the information is stored inside the code itself. Provider payment codes follow the provider account rules, so they may stop working if the account closes. Remove old provider codes promptly when switching services.',
      },
    ]
  ), updatedAt: '2026-12-11' },
  art(
    'qr-payments-in-egypt',
    'QR Payments in Egypt: How They Work and How to Accept Them',
    'qr payments in egypt',
    'Set up QR payments in Egypt with confidence, from your first merchant code to a reliable daily confirmation routine.',
    'Business & Regional',
    '5 min read',
    '2027-01-14',
    `
For a small business in Egypt, QR payments remove a surprising amount of friction. There is no cash to count, no card machine to maintain, and the customer uses an app they already trust. The everyday setting is small shops, cafes, market stalls, and service counters. A code printed with the business name helps customers confirm they are paying the right shop. This article explains the flow in plain terms, then gives you a setup checklist you can follow in an afternoon.

### How a QR payment works in Egypt

The flow has the same four steps in almost every setting:

1. **The merchant shows a code.** This can be a printed code fixed to the counter, a code on a small stand, or a code generated for one specific sale with the amount already filled in.
2. **The customer scans it.** The customer opens their bank or wallet app, points the camera at the code, and the app reads the payment details.
3. **The customer checks and confirms.** The app shows the payee name and the amount. The customer confirms the payment, often with a PIN, fingerprint, or face check.
4. **Both sides see a confirmation.** The customer sees a success screen, and the merchant checks their own confirmation before handing over the goods.

Two details make the difference between a smooth till and a disputed sale. First, a code with the amount already filled in removes the most common error, which is the customer typing the wrong amount. Second, the merchant should confirm the payment in their own app or on their own receipt record, not only by glancing at the customer phone screen. A customer screen can be faked or can show an older payment, so your own confirmation is the one that counts.

Connectivity matters too. If the shop connection drops, a payment can look sent on the customer side while the merchant side has not updated yet. Agree on a routine in advance: wait for your own confirmation, keep a written note of the reference if one is shown, and have a fallback ready, such as asking the customer to wait a moment or to try again.

### Setting up QR payments in Egypt

Follow these steps in order, and test with a small real payment before you rely on the code for a full day of trade:

1. **Choose your provider.** This is usually your bank, a wallet app, or a payment provider that serves your customers. Ask which QR options it supports, what the customer sees, and how merchant confirmations arrive.
2. **Complete verification.** Most providers ask for business or identity details before issuing a merchant code. Gather the documents first so the application is not left half finished.
3. **Get your merchant code.** Ask for a code that shows your business name as the payee. A code that shows a bare account number or an unfamiliar name will make customers hesitate.
4. **Decide between a fixed code and per-sale codes.** A fixed printed code suits a counter where customers enter the amount. A per-sale code with the amount filled in suits invoices, deliveries, and higher-value sales where a typo would be costly.
5. **Print and place it.** Print at a size that scans comfortably from a normal standing distance, keep the code flat and glare-free, and place it where the customer naturally stands to pay.
6. **Run a live test.** Pay yourself a small amount with a different phone, check that the merchant confirmation arrives, and confirm the money lands in the expected account.
7. **Train anyone who takes payments.** Everyone at the till should know the confirmation routine, the fallback when a confirmation is slow, and how to handle a customer who says the payment went through but your side shows nothing.
8. **Reconcile daily.** Compare the day QR receipts against your provider statement. A short daily check catches a missing or duplicated payment while the details are still fresh.

### Where QR payments fit best in Egypt

QR payments suit sales where the customer is standing in front of you and the amount is clear. Counter sales, market stalls, cafes, and small service counters are the natural fit, because the customer can scan, confirm, and collect in one short sequence. They also suit invoices and deliveries: a code on the invoice lets the customer pay from their phone without a return visit, and a code on a delivery note covers payment on handover.

They suit less well where the amount is not known until late, where several people share one till, or where the customer needs a formal receipt from a separate system. In those cases, keep QR as one option alongside your existing method, and decide in advance which method is the default for each sale type. A mixed setup works when staff know the rule; it fails when every sale becomes a negotiation about how to pay.

If you serve both local customers and visitors, label the code clearly. A short line such as the business name plus the words scan to pay, in the languages your customers actually read, prevents the most common confusion: a customer scanning a code that belongs to the neighbouring stall.

### Putting this into practice

Pick one counter, one code, and one confirmation routine, and run it for a week. Print the code at the size you will actually use, test it with two different phones, and write down the exact steps staff should follow when a confirmation is slow. At the end of the week, compare the QR receipts against your statement and fix whatever caused the most friction before you roll the setup out to other tills.

### Common mistakes to avoid

The most common mistake is trusting the customer phone screen alone. A screenshot or an older confirmation can look convincing, so always check your own merchant confirmation before handing over goods. The next most common mistake is a code that shows the wrong payee name, which makes careful customers refuse to pay and sends others to the wrong account. Test the code yourself before it goes public. Finally, do not let the printed code fade, curl, or sit behind glare: a code that fails three times in a row will push customers back to cash.

### Quick checklist

- Your merchant code shows your business name as the payee.
- The code is printed large enough to scan from a normal standing distance.
- The code sits flat, glare-free, and clear of folds or stickers.
- You have tested a live payment and confirmed it in your own account.
- Staff know the confirmation routine and the slow-confirmation fallback.
- Per-sale codes with the amount filled in are used for higher-value sales.
- QR receipts are reconciled against your provider statement every day.

### Related tools and guides

- [loyalty card QR code generator](/loyalty-card-qr-code-generator)
- [salon QR suite](/salon-qr-suite)
- [QR expiry checker](/qr-expiry-checker)
- [Pakistan payment QR guide](/pakistan-payment-qr)
- [QR scanner](/qr-scanner)
- [QR size calculator](/qr-size-calculator)
- [printed QR tester](/printed-qr-tester)
`,
    [
      {
        question: 'How do I reconcile QR payments at the end of the day?',
        answer:
          'Compare the QR receipts or provider statement against your till record for the day, and chase anything that does not match while the details are fresh. A short daily check catches a missing, duplicated, or mis-keyed payment before it becomes a dispute. Keep the habit even on quiet days, because that is when a single missing payment is easiest to spot.',
      },
      {
        question: 'Can a customer pay by QR if they are visiting from another country?',
        answer:
          'It depends on whether their bank or wallet app supports the QR format your code uses, so do not assume it will work. Keep a second payment option for visitors, and label the code clearly so a visitor can tell before scanning whether it applies to them. If visitors are a large share of your sales, ask your provider which customer apps can scan your code.',
      },
      {
        question: 'Should I still accept cash alongside QR payments?',
        answer:
          'Keeping cash as an option is sensible while some customers lack a suitable app, have a dead battery, or simply prefer cash. QR payments reduce cash handling rather than replacing it overnight. Decide which method is the default for each sale type, and make sure staff apply the rule consistently.',
      },
    ]
  ),
];
