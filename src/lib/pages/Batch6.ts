import type { Article } from '../articles';
import { art } from './helper';

export const batch6: Article[] = [
  art(
    'qr-code-generator-api-overview',
    'QR Code Generator APIs: REST, SVG Endpoints, and Rate Limits',
    'qr code generator api',
    'Compare server-side QR generation approaches: self-hosted libraries, cloud APIs, and client-side rendering.',
    'Fundamentals',
    '6 min read',
    '2026-09-03',
    `
### 1. Three Approaches

* **Client-side library:** JavaScript runs in the browser, no server required, data stays local, and there is no rate limit. Suitable for most web apps.
* **Self-hosted library:** Node.js, Python, Go, or Java library runs on your own server, giving full control over output format and size.
* **Third-party cloud API:** A hosted endpoint that accepts parameters and returns an image or SVG. Quickest to integrate but adds a network hop, cost, and a dependency.

### 2. Common REST Pattern

\`\`\`
GET /qr?data=https%3A%2F%2Fexample.com&ecl=M&size=300
\`\`\`
Typical parameters include \`data\` (URL-encoded payload), \`ecl\` (error correction level), \`size\` (pixels), and \`format\` (png or svg).

### 3. What to Watch

* Self-host or use a client library for sensitive payloads, because cloud APIs receive your data.
* Cache generated images to avoid regenerating the same code.
* Verify the output by scanning it programmatically in CI, not just visually.

### 4. SVG vs PNG from an API

SVG responses are resolution-independent. PNG responses need a size parameter; request at least 300 × 300 pixels and scale up for print.
    

### Putting this into practice

Start with the smallest real test you can run. Generate the code, print it at the exact size you plan to use, and scan it with two different phones in the lighting where it will live. Check that the destination page loads quickly on a mobile connection and that the call to action next to the code tells people what they will get. If anything feels slow or unclear, fix it before you print a full batch, because reprints cost more than a short test. Keep a note of the size, material, and placement that worked so the next batch starts from a proven setup.

### Common mistakes to avoid

The most common mistakes are easy to avoid once you know them. Long payloads make modules tiny, low contrast makes edges hard to read, and text placed too close to the border eats the quiet zone the scanner needs. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, and a code placed behind glare or on a curved surface fails even when the print is perfect. Review each of these points on a proof copy, and treat any failure as a reason to adjust the design rather than a reason to blame the scanner.

### Quick checklist

- Keep the payload as short as practical so modules stay large.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Test the printed code at the real viewing distance and lighting.
- Confirm the destination page loads fast on a phone.
- Recheck the code after any change to the link, design, or placement.

Codes that stay in circulation need occasional attention. Links change, pages move, and printed materials fade, so review each live code on a regular schedule and confirm it still opens the right destination. When a destination changes, update a dynamic code or reprint a static one on the same day, and remove old codes from circulation so nobody scans a dead link. Keep a simple register of where each code appears, what it points to, and when it was last tested, because a code nobody owns is a code nobody fixes.

### Related tools and guides

- Use the [QR size calculator](/qr-size-calculator) to match the printed size to the expected scan distance before you commit to a print run.
- The [error correction simulator](/error-correction-simulator) shows how damage tolerance changes the density of the symbol at each level.
- Test every code with the [QR scanner](/qr-scanner) on more than one phone before you publish or print it.
- Create a fresh code with the [URL QR code generator](/url-qr-code-generator) when the destination is a web page.
- Run unfamiliar destinations through the [QR safety checker](/qr-safety-checker) before you share a code widely.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'Should I use a cloud API or a client-side library?',
        answer:
          'For public links, either works. For sensitive payloads, generate client-side so the data never leaves the browser.',
      },
      {
        question: 'Can I generate QR codes at build time?',
        answer:
          'Yes. Run a library in your build script, cache the images, and serve them as static assets.',
      },
      {
        question: 'How do I test a QR code before sharing it?',
        answer:
          'Scan it with at least two different phones, in the lighting where it will be used, and confirm the destination opens correctly. Test the printed size too, since a code that works on screen can fail once printed small.',
      },
    ]
  ),
  art(
    'qr-code-in-pdf-documents',
    'Embedding QR Codes in PDFs: Vector Quality and Link Integrity',
    'qr code in pdf',
    'Best practices for adding scannable QR codes to PDF invoices, certificates, and reports.',
    'Printing & Sizing',
    '5 min read',
    '2026-09-04',
    `
### 1. Always Use Vector

Embed the code as a vector path inside the PDF, not a raster image. Most PDF generation libraries accept SVG directly. A vector code prints sharply at any size without pixelation.

### 2. Verifying the Link

Before distributing a PDF, scan the embedded code on a real device. PDF viewers sometimes rasterize embedded images at low resolution during preview.

### 3. Quiet Zone

PDF layout tools can shrink graphics to fit a box. Check that the quiet zone is preserved after layout; add extra padding inside the graphic if needed.

### 4. Accessibility

Add alt text to the QR code image element and include the URL as visible text or a hyperlink nearby. Screen readers cannot scan QR images.
    

### Putting this into practice

Start with the smallest real test you can run. Generate the code, print it at the exact size you plan to use, and scan it with two different phones in the lighting where it will live. Check that the destination page loads quickly on a mobile connection and that the call to action next to the code tells people what they will get. If anything feels slow or unclear, fix it before you print a full batch, because reprints cost more than a short test. Keep a note of the size, material, and placement that worked so the next batch starts from a proven setup.

### Common mistakes to avoid

The most common mistakes are easy to avoid once you know them. Long payloads make modules tiny, low contrast makes edges hard to read, and text placed too close to the border eats the quiet zone the scanner needs. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, and a code placed behind glare or on a curved surface fails even when the print is perfect. Review each of these points on a proof copy, and treat any failure as a reason to adjust the design rather than a reason to blame the scanner.

### Quick checklist

- Keep the payload as short as practical so modules stay large.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Test the printed code at the real viewing distance and lighting.
- Confirm the destination page loads fast on a phone.
- Recheck the code after any change to the link, design, or placement.

Codes that stay in circulation need occasional attention. Links change, pages move, and printed materials fade, so review each live code on a regular schedule and confirm it still opens the right destination. When a destination changes, update a dynamic code or reprint a static one on the same day, and remove old codes from circulation so nobody scans a dead link. Keep a simple register of where each code appears, what it points to, and when it was last tested, because a code nobody owns is a code nobody fixes.

### Related tools and guides

- Use the [QR size calculator](/qr-size-calculator) to match the printed size to the expected scan distance before you commit to a print run.
- Check print proofs with the [printed QR tester](/printed-qr-tester) so problems show up before a full run.
- The [QR placement guide](/qr-placement-guide) covers height, lighting, glare, and surfaces that affect scan success.
- Test every code with the [QR scanner](/qr-scanner) on more than one phone before you publish or print it.
- When a one-dimensional symbol fits better, the [barcode generator](/barcode-generator) covers retail and inventory formats.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'What format should I embed in a PDF?',
        answer: 'SVG or a native PDF path object. Avoid JPEG or low-resolution PNG.',
      },
      {
        question: 'How do I make the QR accessible in a PDF?',
        answer:
          'Add alt text to the image and include the destination URL as plain text or a hyperlink.',
      },
      {
        question: 'How do I test a QR code before sharing it?',
        answer:
          'Scan it with at least two different phones, in the lighting where it will be used, and confirm the destination opens correctly. Test the printed size too, since a code that works on screen can fail once printed small.',
      },
    ]
  ),
  art(
    'qr-code-in-email-marketing',
    'QR Codes in Email Marketing: When They Work and When They Fail',
    'qr code in email',
    'Understand why most email QR codes go unscanned and the narrow use cases where they add value.',
    'Business & Regional',
    '5 min read',
    '2026-09-05',
    `
### 1. The Paradox

People who read email on a phone have no second device to scan with. People who read on a desktop can scan, but most will just click a link instead.

### 2. Where Email QR Codes Work

* Print-and-use coupons: the recipient prints the email and scans the code at the till.
* Transfer to a mobile device: a desktop reader clicks nothing but scans the code to open a deep link on their phone.
* Event tickets: the email contains the admission code as a QR.

### 3. Design for the Use Case

If the code is meant to be scanned from a printed page, embed a high-resolution image (at least 400 × 400 px). Include the URL in plain text and a hyperlink for readers who stay on screen.

### 4. Track Properly

Use a unique path per campaign so you distinguish QR scans from hyperlink clicks.
    

### Putting this into practice

Start with the smallest real test you can run. Generate the code, print it at the exact size you plan to use, and scan it with two different phones in the lighting where it will live. Check that the destination page loads quickly on a mobile connection and that the call to action next to the code tells people what they will get. If anything feels slow or unclear, fix it before you print a full batch, because reprints cost more than a short test. Keep a note of the size, material, and placement that worked so the next batch starts from a proven setup.

### Common mistakes to avoid

The most common mistakes are easy to avoid once you know them. Long payloads make modules tiny, low contrast makes edges hard to read, and text placed too close to the border eats the quiet zone the scanner needs. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, and a code placed behind glare or on a curved surface fails even when the print is perfect. Review each of these points on a proof copy, and treat any failure as a reason to adjust the design rather than a reason to blame the scanner.

### Quick checklist

- Keep the payload as short as practical so modules stay large.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Test the printed code at the real viewing distance and lighting.
- Confirm the destination page loads fast on a phone.
- Recheck the code after any change to the link, design, or placement.

Codes that stay in circulation need occasional attention. Links change, pages move, and printed materials fade, so review each live code on a regular schedule and confirm it still opens the right destination. When a destination changes, update a dynamic code or reprint a static one on the same day, and remove old codes from circulation so nobody scans a dead link. Keep a simple register of where each code appears, what it points to, and when it was last tested, because a code nobody owns is a code nobody fixes.

### Related tools and guides

- For local payments, the [Pakistan payment QR](/pakistan-payment-qr) page explains the regional flow and what customers see.
- The [regional payment QR](/regional-payment-qr) guide covers payment codes used across different markets.
- The [bulk generator](/bulk-generator) builds many codes from a table when one-off generation would take too long.
- Test every code with the [QR scanner](/qr-scanner) on more than one phone before you publish or print it.
- The [UTM builder](/utm-builder) adds campaign parameters so scans show up separately in your analytics.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'Should every marketing email have a QR code?',
        answer:
          'No. Only include one when there is a genuine reason to scan, such as a printable voucher or a phone handoff.',
      },
      {
        question: 'What resolution image should I embed?',
        answer: 'At least 400 × 400 pixels so it prints clearly from a typical email client.',
      },
      {
        question: 'How do I test a QR code before sharing it?',
        answer:
          'Scan it with at least two different phones, in the lighting where it will be used, and confirm the destination opens correctly. Test the printed size too, since a code that works on screen can fail once printed small.',
      },
    ]
  ),
  { ...art(
    'qr-code-on-receipts-and-invoices',
    'QR Codes on Receipts and Invoices: e-Invoice Links and Warranty Registration',
    'qr code on receipt',
    'Add QR codes to paper and digital receipts for warranty links, payment confirmation, and e-invoice compliance.',
    'Business & Regional',
    '14 min read',
    '2026-09-06',
    `
A customer leaves your shop with a paper receipt, or opens an invoice PDF you emailed last week, and in both cases there is something you want them to do next: pay the balance, register the product for warranty, start a return, download the e-invoice, or leave a review. A QR code on receipt paper or on an invoice turns that next step into one scan instead of typing a long web address from memory. Done well, it saves your staff from spelling out URLs at the till and saves the customer from hunting through your website later. Done badly, it prints too small to scan, fades within weeks, points at your homepage, or — worst of all — carries payment or personal details it should never carry.

This guide explains how to put a qr code on receipt and invoice documents safely and practically: what each kind of code should link to, how thermal receipt printing limits size and lifespan, how PDF invoices differ from paper, how payment codes must come from your payment provider, and how to test on the real printer before customers rely on it. The codes you generate with the free tools on this site are static codes created in your browser: they never expire, they do not track scans, and you need no account to make one. The pages they link to are yours or your provider's.

### 1. Decide what the code on each document is for

Start with the job, not the graphic. A receipt and an invoice are different documents with different moments. A receipt is usually handed over after payment, so its code typically supports what comes after the sale: warranty registration, returns and exchanges, a digital copy of the receipt, product manuals, or a review request. An invoice is usually sent before or at payment, so its code typically supports paying, viewing the invoice online, downloading the e-invoice file, or contacting you about a query. Mixing these up — a payment code on a receipt that is already paid, or a review request on an unpaid invoice — confuses customers and creates support calls.

Pick one primary action per code and label it in plain words next to the code, such as "Scan to register your warranty" or "Scan to pay this invoice". If you genuinely need two actions, print two smaller labelled codes rather than one code that lands on a menu page with five options; every extra tap loses people. Keep the destination specific: the warranty code should open the warranty form, not your homepage where the customer must find the form themselves. A specific destination is also easier to test, because you know exactly which page should appear after a scan.

### 2. Understand thermal receipt limits: size, fading, and lifespan

Most till receipts print on thermal paper, and thermal printing imposes real limits. The paper is narrow — commonly around 58 mm or 80 mm wide — so the code competes with item lines, totals, tax details, and your shop name. A code printed too small will not scan reliably, especially under shop lighting or with a scratched phone camera. As a practical floor, aim for at least about 25 mm square on a receipt, and larger if the layout allows. If your receipt template cannot give the code that much room, shorten the link it carries (a shorter address makes a simpler, less dense code) rather than shrinking the printed code further.

Thermal print also fades. Heat, sunlight, friction in a wallet, and contact with some plastics gradually lighten thermal paper, and a faded code eventually stops scanning even though the text beside it is still readable. That matters for anything with a long life, such as warranty registration months after purchase or a return near the end of a returns window. For long-lived actions, do not rely on the thermal receipt alone: also put the code on the product packaging, the manual, a card in the bag, or a follow-up email, and print a short typed address under the receipt code so the customer can still reach the page when the code fades. Treat the receipt code as a convenience for the first days and weeks, not as the only copy of the link.

### 3. Treat PDF invoices differently from paper

An invoice PDF sent by email or downloaded from a portal has none of the thermal limits. The code can be larger, it will not fade, and many customers will open the PDF on the same phone they would scan with — which means they cannot scan a code displayed on their own screen. For PDFs, make the code clickable as well as scannable: link the image to the same destination so a tap works on a phone and a scan works when the invoice is printed. Always include the typed address or a clear button such as "Pay this invoice online" alongside the code, because on-screen readers need something to tap.

### 4. Handle payment codes through your provider, and verify the payee

Payment is the highest-stakes use of a code on an invoice, and it has a hard rule: a payment QR code should be issued by your payment provider or banking app, encoding the payment details in the format that provider supports. Do not invent your own payment code by encoding bank details as plain text and hoping banking apps interpret it; many will not, and customers may be shown raw account numbers they must copy by hand, which invites errors. If your provider gives you a payment link instead of a code, encode that link with the [invoice payment QR generator](/invoice-payment-qr-generator) — the customer lands on the provider's hosted payment page and pays there. The tools on this site create static codes for links and text; they do not process payments, hold funds, or confirm that a payment arrived.

Whatever the route, teach customers to verify the payee before confirming. The payment page or banking app should show your business name and the amount, and the customer should check both match the invoice. Print a short line under the code such as "You will see our name, [your business name], before you confirm payment." This protects customers against a swapped or tampered code — a real risk on printed documents left in public — and it protects you from payments sent to the wrong place. Never ask a customer to pay through a code that leads to a page asking for full card details outside your provider's normal checkout; if a scan lands somewhere that looks unfamiliar, the customer should stop and contact you through a number they already trust.

### 5. Link warranty, returns, and review actions to specific pages

After-sale codes work best when each opens exactly the right page. A warranty code should open your registration form, ideally with the product model already filled in if your form supports prefilled links; the [warranty QR generator](/warranty-qr-generator) helps you build that kind of link code for packaging and paperwork. A returns code should open your returns instructions or start-a-return form, showing the returns window and what the customer needs, such as the order number. A review code should open your review profile directly, and it should be an invitation, not a condition: never make a refund, warranty, or service depend on leaving a review, and never offer rewards for positive reviews specifically, which many review platforms prohibit.

### 6. Never encode full card numbers or personal data in the code

A QR code is just printed text that any phone can read. Anyone who photographs the receipt can decode it, so treat everything inside the code as public. Never encode a full card number, card expiry and security code, bank passwords, one-time codes, or a customer's full personal details such as home address, date of birth, or national identity number. This applies even if the code looks like meaningless squares; free scanner apps, including the QR scanner on this site, will happily show the contents.

The safe pattern is to encode a link, and keep sensitive information behind that link where your systems can protect it. If the link opens a specific invoice, use an unguessable reference in the address rather than a predictable sequence, and consider asking for a second check — such as the invoice number plus the customer's email — before showing full details. The same applies to receipts that link to a digital copy: the link should not expose the customer's name, address, and purchases to anyone who finds the paper in a bin. When in doubt, encode less. A code that opens a general warranty form and asks the customer to type the serial number is far safer than a code that carries the customer's details around in printed form.

### 7. Choose between a generic code and a unique code per receipt

A generic code is the same on every receipt: it opens your warranty form, returns page, or review profile. It is simple, it can be printed on pre-printed receipt rolls or bag cards, and because the address is short, the code is less dense and scans more easily at small sizes. Its limit is that it knows nothing about the individual purchase, so the customer types the order number, model, or serial number themselves.

A unique code is generated per transaction and carries a reference to that receipt or invoice, so the landing page can prefill the order details or open that exact invoice. This is smoother for the customer and better for your records, but it requires your till or invoicing system to generate a fresh code for each document, and the longer address usually makes a denser code that needs more printed size. Unique codes also raise the privacy stakes from the previous section, because each code points at one customer's document. Many small businesses do well with a hybrid: a generic code on the receipt for warranty and returns, plus unique links in the emailed invoice and order confirmation where the customer is already identified. Choose based on what your systems can actually generate and protect, not on what looks most advanced.

### 8. Size, contrast, and error correction for printed documents

Print quality decides whether any of this works. Keep the code black on white with a clear quiet zone — the blank margin around the code — and never print it over a logo, watermark, or shaded background. Avoid reversing it to white on black on thermal paper, where print quality is already marginal. If you add a logo in the centre of a code for a PDF invoice, use a higher error-correction level and test thoroughly, because the logo covers part of the code; on a small thermal receipt, skip the logo entirely. The error correction simulator shows how much damage a code can tolerate at each level, and the QR size guide and [QR size calculator](/qr-size-calculator) help you match printed size to scanning distance — for a receipt held in the hand, distance is short, so density and print sharpness matter more than sheer size.

Shorten the destination address where you can. A short address on your own domain, such as yourshop.example/warranty, produces a simpler code than a long address full of tracking parameters, and it is also the address you print underneath for typing. Remove tracking parameters from the encoded link unless you truly use them; they add density without helping the customer. If you must use a long provider link for payment, give that code more printed space and test it at the exact size your printer produces.

### 9. Test on the real printer, with real phones, before rollout

A code that scans from your monitor may fail from your printer. Thermal printers render at limited resolution, and a code scaled down by the receipt template can turn into a blurry block. Print test receipts on the actual till printer, with the actual paper roll, and scan them with at least two different phones — ideally one older or lower-end model — under your shop lighting, at a natural holding distance, and slightly crumpled as receipts get in a pocket. Also test the invoice PDF both ways: tap the code on a phone screen, and print the PDF on an office printer and scan the paper. Check the whole journey too — page load, form fields, correct payee and amount — using the [printed QR tester](/printed-qr-tester) and [QR safety checker](/qr-safety-checker) to verify the code and destination.

### 10. Make it accessible: typed address, clear labels, and staff who can help

Not every customer can or wants to scan. Some have older phones, cracked cameras, low vision, or simply a preference for typing. Print a short, memorable address directly under every code, in a readable size, and label the code with the action it performs rather than a vague "Scan me". For PDF invoices, the typed address should be a real clickable link with descriptive text, so screen readers announce where it goes. Keep colour contrast high and avoid placing the code where a fold, staple, or tear-off line will cross it.

### 11. Put it into practice this week

Pick one document and one action first. For most shops, the highest-value start is a warranty or returns code on the receipt, or a payment-link code on the invoice. Prepare the destination page, shorten its address, generate a static code with the [URL QR code generator](/url-qr-code-generator) or the [invoice generator](/invoice-generator) workflow you already use, add it to the template at a tested size with a label and typed address, print proofs on the real printer, and scan-test with a couple of phones. Then watch what customers actually do for a week or two: ask staff what people scan, where they get stuck, and whether the landing page answers their questions. Improve the page before adding more codes. A single well-tested code that customers trust beats a receipt crowded with five codes nobody uses — and because the code is static and points at a page you control, you can improve that page any time without reprinting anything.
`,
    [
      {
        question: 'What size should a QR code on a thermal receipt be?',
        answer:
          'Aim for at least about 25 mm square, and larger if your 58 mm or 80 mm receipt layout allows. Shorten the link the code carries so the pattern stays simple, keep a clear blank margin around it, and test scans from the actual till printer rather than trusting how it looks on screen.',
      },
      {
        question: 'Will a QR code on a receipt still work months later for warranty registration?',
        answer:
          'Maybe not. Thermal print fades with heat, sunlight, and friction, so a code that scans today may fail later even if the text is readable. For long-lived actions such as warranty registration, also put the code on packaging, a manual, or a follow-up email, and print a short typed address under the receipt code.',
      },
      {
        question: 'Can I create my own payment QR code for invoices?',
        answer:
          'Use a payment code or payment link issued by your payment provider or banking app, rather than encoding bank details as plain text yourself. If the provider gives you a payment link, encode that link so customers pay on the provider\'s hosted page, and tell them to check your business name and the amount before confirming.',
      },
      {
        question: 'What information should never be encoded in a receipt or invoice QR code?',
        answer:
          'Never encode full card numbers, security codes, passwords, one-time codes, or a customer\'s full personal details. Anyone who photographs the document can decode the code, so treat its contents as public. Encode a link instead, and keep sensitive details behind that link where your systems can protect them.',
      },
      {
        question: 'Should every receipt have a unique QR code, or is one generic code enough?',
        answer:
          'A generic code that opens your warranty form or returns page is simple, prints well at small sizes, and suits most small businesses. Unique per-receipt codes can prefill order details but need till or invoicing software to generate them and raise privacy stakes. Many businesses use a generic receipt code plus unique links in emailed invoices.',
      },
      {
        question: 'Why does my invoice QR code not work when customers open the PDF on their phone?',
        answer:
          'Customers cannot scan a code displayed on the same phone they are holding. Make the code image in the PDF clickable, linking to the same destination, and include a typed address or a clear button such as \'Pay this invoice online\' so on-screen readers can tap instead of scan.',
      },
      {
        question: 'Do QR codes from this site expire or track my customers?',
        answer:
          'No. The codes generated here are static codes created in your browser: they never expire, they do not track scans, and no account is needed. The destination page — your payment page, warranty form, or returns page — is yours or your provider\'s, and what it collects is governed by your own privacy practices.',
      },
    ]
  ), updatedAt: '2026-12-11' },
  art(
    'qr-code-for-digital-business-cards',
    'Digital Business Cards and QR Codes: vCard, Links, and Wallet Passes',
    'digital business card qr code',
    'Compare vCard QR codes, profile link codes, and wallet passes for sharing contact details digitally.',
    'Business & Regional',
    '5 min read',
    '2026-09-07',
    `
### 1. vCard QR

Encodes the full vCard 3.0 payload so the recipient saves the contact with no internet needed. Size grows with more fields; keep it to name, phone, email, and one URL.

### 2. Profile Link QR

Encodes a URL to an online profile page. The symbol stays small, links are always current, and you can track visits. Requires connectivity at scan time.

### 3. Apple and Google Wallet Passes

A QR code on a printed card can link to a pass download. The pass adds to the phone wallet and shows updated contact details without requiring a re-scan.

### 4. Choosing

For offline reliability: vCard QR. For updating details without reprinting: link QR. For a premium experience with an app ecosystem: wallet pass.
    

### Putting this into practice

Start with the smallest real test you can run. Generate the code, print it at the exact size you plan to use, and scan it with two different phones in the lighting where it will live. Check that the destination page loads quickly on a mobile connection and that the call to action next to the code tells people what they will get. If anything feels slow or unclear, fix it before you print a full batch, because reprints cost more than a short test. Keep a note of the size, material, and placement that worked so the next batch starts from a proven setup.

### Common mistakes to avoid

The most common mistakes are easy to avoid once you know them. Long payloads make modules tiny, low contrast makes edges hard to read, and text placed too close to the border eats the quiet zone the scanner needs. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, and a code placed behind glare or on a curved surface fails even when the print is perfect. Review each of these points on a proof copy, and treat any failure as a reason to adjust the design rather than a reason to blame the scanner.

### Quick checklist

- Keep the payload as short as practical so modules stay large.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Test the printed code at the real viewing distance and lighting.
- Confirm the destination page loads fast on a phone.
- Recheck the code after any change to the link, design, or placement.

Codes that stay in circulation need occasional attention. Links change, pages move, and printed materials fade, so review each live code on a regular schedule and confirm it still opens the right destination. When a destination changes, update a dynamic code or reprint a static one on the same day, and remove old codes from circulation so nobody scans a dead link. Keep a simple register of where each code appears, what it points to, and when it was last tested, because a code nobody owns is a code nobody fixes.

### Related tools and guides

- For local payments, the [Pakistan payment QR](/pakistan-payment-qr) page explains the regional flow and what customers see.
- The [regional payment QR](/regional-payment-qr) guide covers payment codes used across different markets.
- The [vCard QR code generator](/vcard-qr-code-generator) builds contact codes that import cleanly on phones.
- The [bulk vCard QR](/bulk-vcard-qr) tool builds contact codes for a whole team at once.
- The [bulk generator](/bulk-generator) builds many codes from a table when one-off generation would take too long.
- Test every code with the [QR scanner](/qr-scanner) on more than one phone before you publish or print it.
`,
    [
      {
        question: 'Can a vCard QR code include a photo?',
        answer:
          'Technically yes in vCard format, but encoded photos make the symbol extremely dense. Use a URL instead.',
      },
      {
        question: 'What is the maximum vCard size that scans well on a business card?',
        answer:
          'Keep the vCard under 200 bytes for a card-sized code. Trim to name, phone, and email.',
      },
      {
        question: 'What size should a printed QR code be?',
        answer:
          'Size depends on scan distance and module count. As a starting point, keep the printed code at least as wide as the distance-to-scan ratio your generator recommends, then test a print at full size before ordering a full run.',
      },
    ]
  ),
  art(
    'qr-code-vs-nfc-comparison',
    'QR Code vs NFC: When to Use Each for Contactless Interactions',
    'qr code vs nfc',
    'Compare QR and NFC across cost, speed, range, device support, and security for physical product interactions.',
    'Fundamentals',
    '6 min read',
    '2026-09-08',
    `
### 1. How They Differ

A QR code is a printed optical symbol scanned by a camera. NFC (Near Field Communication) is a short-range radio protocol requiring a chip embedded in the object and a phone held within a few centimetres.

### 2. Cost

Printing a QR code costs almost nothing. An NFC chip adds roughly 5 to 50 US cents per unit plus integration into packaging or the product.

### 3. Speed and Friction

NFC tap is faster than pointing a camera and waiting to focus. QR code scanning works at a short range from across the room and needs no radio hardware.

### 4. Device Support

QR codes work on any phone with a camera and a reader app. NFC requires an NFC-enabled phone, which is the majority of modern devices but not all.

### 5. Security and Tamper-Evidence

Both can be physically replaced or cloned. NFC chips can implement challenge-response cryptography; QR codes cannot authenticate themselves.

### 6. When to Use Which

Use QR for posters, menus, and large-format print. Use NFC when fast tap interaction matters, such as product authentication or transit cards.
    

### Putting this into practice

Start with the smallest real test you can run. Generate the code, print it at the exact size you plan to use, and scan it with two different phones in the lighting where it will live. Check that the destination page loads quickly on a mobile connection and that the call to action next to the code tells people what they will get. If anything feels slow or unclear, fix it before you print a full batch, because reprints cost more than a short test. Keep a note of the size, material, and placement that worked so the next batch starts from a proven setup.

### Common mistakes to avoid

The most common mistakes are easy to avoid once you know them. Long payloads make modules tiny, low contrast makes edges hard to read, and text placed too close to the border eats the quiet zone the scanner needs. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, and a code placed behind glare or on a curved surface fails even when the print is perfect. Review each of these points on a proof copy, and treat any failure as a reason to adjust the design rather than a reason to blame the scanner.

### Quick checklist

- Keep the payload as short as practical so modules stay large.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Test the printed code at the real viewing distance and lighting.
- Confirm the destination page loads fast on a phone.
- Recheck the code after any change to the link, design, or placement.

### Related tools and guides

- Use the [QR size calculator](/qr-size-calculator) to match the printed size to the expected scan distance before you commit to a print run.
- The [error correction simulator](/error-correction-simulator) shows how damage tolerance changes the density of the symbol at each level.
- The [vCard QR code generator](/vcard-qr-code-generator) builds contact codes that import cleanly on phones.
- The [bulk vCard QR](/bulk-vcard-qr) tool builds contact codes for a whole team at once.
- Test every code with the [QR scanner](/qr-scanner) on more than one phone before you publish or print it.
- Create a fresh code with the [URL QR code generator](/url-qr-code-generator) when the destination is a web page.
`,
    [
      {
        question: 'Is NFC always faster than QR?',
        answer:
          'In good light with a modern phone, QR scanning is nearly instant. NFC is slightly faster and needs no camera pointing.',
      },
      {
        question: 'Can a product have both a QR code and NFC?',
        answer:
          'Yes, and it is common in authentication and ticketing. Each serves a different segment of users.',
      },
      {
        question: 'What information should a vCard QR code include?',
        answer:
          'Include a name, phone number, email, and organization at minimum. Add a website or address only when it helps the recipient, since every extra field makes the code denser and harder to scan.',
      },
    ]
  ),
  art(
    'qr-code-logo-design-best-practices',
    'Adding a Logo to a QR Code: Safe Size, Placement, and Error Correction',
    'qr code logo design',
    'Design rules for placing a brand logo inside a QR code without breaking scan reliability.',
    'Printing & Sizing',
    '6 min read',
    '2026-09-09',
    `
### 1. Error Correction Level

Always generate the base symbol at level H (30% recovery headroom) before placing a logo. A logo covering more than about 15% of the module area with level M or L will destroy the code.

### 2. Coverage Limit

Keep the logo footprint to 15% or less of the total symbol area. For a 100 × 100 px symbol, that is about a 38 × 38 px logo. Centering is almost always best.

### 3. Background Padding

Add a solid white or light background behind the logo to separate it clearly from the dark modules around it. Without padding, modules bleed into the logo edges and confuse decoders.

### 4. Contrast Check

The logo itself must not place dark elements over dark module areas at the edges of the logo zone. Transparent-background logos often cause this. Use a filled white square behind the logo.

### 5. Always Verify

After placing the logo, scan the result on at least three different devices under typical lighting. Do not assume it works because the symbol looks intact.
    

### Putting this into practice

Start with the smallest real test you can run. Generate the code, print it at the exact size you plan to use, and scan it with two different phones in the lighting where it will live. Check that the destination page loads quickly on a mobile connection and that the call to action next to the code tells people what they will get. If anything feels slow or unclear, fix it before you print a full batch, because reprints cost more than a short test. Keep a note of the size, material, and placement that worked so the next batch starts from a proven setup.

### Common mistakes to avoid

The most common mistakes are easy to avoid once you know them. Long payloads make modules tiny, low contrast makes edges hard to read, and text placed too close to the border eats the quiet zone the scanner needs. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, and a code placed behind glare or on a curved surface fails even when the print is perfect. Review each of these points on a proof copy, and treat any failure as a reason to adjust the design rather than a reason to blame the scanner.

### Quick checklist

- Keep the payload as short as practical so modules stay large.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Test the printed code at the real viewing distance and lighting.
- Confirm the destination page loads fast on a phone.
- Recheck the code after any change to the link, design, or placement.

Codes that stay in circulation need occasional attention. Links change, pages move, and printed materials fade, so review each live code on a regular schedule and confirm it still opens the right destination. When a destination changes, update a dynamic code or reprint a static one on the same day, and remove old codes from circulation so nobody scans a dead link. Keep a simple register of where each code appears, what it points to, and when it was last tested, because a code nobody owns is a code nobody fixes.

### Related tools and guides

- Use the [QR size calculator](/qr-size-calculator) to match the printed size to the expected scan distance before you commit to a print run.
- Check print proofs with the [printed QR tester](/printed-qr-tester) so problems show up before a full run.
- The [QR size guide](/qr-size-guide) gives size recommendations for common placements.
- Run unfamiliar destinations through the [QR safety checker](/qr-safety-checker) before you share a code widely.
- The [templates](/templates) collection offers ready-made layouts for common QR use cases.
- The [QR placement guide](/qr-placement-guide) covers height, lighting, glare, and surfaces that affect scan success.
`,
    [
      {
        question: 'What error correction level should I use with a logo?',
        answer: 'Level H. It provides 30% recovery capacity, which the logo area consumes.',
      },
      {
        question: 'How big can a logo be in the center?',
        answer: 'Up to about 15% of the symbol area at level H. Going larger risks scan failure.',
      },
      {
        question: 'How can I tell whether a QR code is safe to scan?',
        answer:
          'Preview the destination before opening it, confirm the domain matches the expected business, and avoid codes that ask for passwords or payment details on an unfamiliar page. When in doubt, type the address yourself instead of scanning.',
      },
    ]
  ),
  art(
    'qr-code-colors-accessibility',
    'QR Code Colors and Accessibility: Meeting WCAG Contrast for Scannable Codes',
    'qr code colors accessibility',
    'Design colorful QR codes that meet accessibility contrast standards and still scan reliably.',
    'Printing & Sizing',
    '5 min read',
    '2026-09-10',
    `
### 1. Two Audiences

A QR code must satisfy an optical sensor (contrast ratio for the decoder) and a human reader (WCAG 1.4.3 contrast ratio of 4.5:1 for surrounding text, and general visual clarity).

### 2. Sensor Contrast

Camera-based decoders require a luminance contrast of at least 4:1 between dark modules and the background. The ISO standard recommends 7:1 or better for reliable scanning.

### 3. Using Brand Colors Safely

Test candidate palettes with a luminance contrast calculator before printing:
* Dark modules must be darker than the background in grayscale.
* Avoid red on white: red appears bright in a grayscale conversion.
* Blues, dark greens, dark purples, and charcoals generally work well.

### 4. Practical Steps

1. Pick your background (ideally off-white or light grey, not pure white on OLED screens, which can cause bloom).
2. Choose a foreground at least 4:1 contrast ratio.
3. Generate and scan the result on a real device in ambient indoor light.
    

### Putting this into practice

Start with the smallest real test you can run. Generate the code, print it at the exact size you plan to use, and scan it with two different phones in the lighting where it will live. Check that the destination page loads quickly on a mobile connection and that the call to action next to the code tells people what they will get. If anything feels slow or unclear, fix it before you print a full batch, because reprints cost more than a short test. Keep a note of the size, material, and placement that worked so the next batch starts from a proven setup.

### Common mistakes to avoid

The most common mistakes are easy to avoid once you know them. Long payloads make modules tiny, low contrast makes edges hard to read, and text placed too close to the border eats the quiet zone the scanner needs. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, and a code placed behind glare or on a curved surface fails even when the print is perfect. Review each of these points on a proof copy, and treat any failure as a reason to adjust the design rather than a reason to blame the scanner.

### Quick checklist

- Keep the payload as short as practical so modules stay large.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Test the printed code at the real viewing distance and lighting.
- Confirm the destination page loads fast on a phone.
- Recheck the code after any change to the link, design, or placement.

Codes that stay in circulation need occasional attention. Links change, pages move, and printed materials fade, so review each live code on a regular schedule and confirm it still opens the right destination. When a destination changes, update a dynamic code or reprint a static one on the same day, and remove old codes from circulation so nobody scans a dead link. Keep a simple register of where each code appears, what it points to, and when it was last tested, because a code nobody owns is a code nobody fixes.

### Related tools and guides

- Use the [QR size calculator](/qr-size-calculator) to match the printed size to the expected scan distance before you commit to a print run.
- Check print proofs with the [printed QR tester](/printed-qr-tester) so problems show up before a full run.
- Test every code with the [QR scanner](/qr-scanner) on more than one phone before you publish or print it.
- The [scan guide](/scan-guide) explains how phone cameras find and decode a code.
- The [QR placement guide](/qr-placement-guide) covers height, lighting, glare, and surfaces that affect scan success.
- When a one-dimensional symbol fits better, the [barcode generator](/barcode-generator) covers retail and inventory formats.
`,
    [
      {
        question: 'Can I use my brand colour for QR modules?',
        answer:
          'Yes, if it passes a 4:1 luminance contrast check against the background. Test on real devices before printing.',
      },
      {
        question: 'Why does a red QR code often fail to scan?',
        answer:
          'Red is bright in grayscale. The decoder sees low contrast between red modules and white, making binarization unreliable.',
      },
      {
        question: 'Why does my phone camera not scan a QR code?',
        answer:
          'Check lighting, focus distance, and whether the code is too small, damaged, or printed with low contrast. Cleaning the lens and holding the phone steady at a moderate distance resolves most failures.',
      },
    ]
  ),
  art(
    'qr-code-testing-before-printing',
    'QR Code Testing Checklist Before Going to Print',
    'test qr code before printing',
    'A reproducible testing checklist to catch silent QR failures before a print run.',
    'Printing & Sizing',
    '6 min read',
    '2026-09-11',
    `
### 1. Test on Real Devices

Emulators and design software previews are not enough. Scan on a recent iPhone, a mid-range Android, and an older budget Android.

### 2. Test Conditions

* Good indoor light (office).
* Dim light (corridor, evening).
* Bright outdoor light with glare on the surface.
* The code held at the intended scanning distance, not closer.

### 3. Verify the Destination

Scan the code and confirm the destination URL is correct and loads fully. A typo in a URL is impossible to see by looking at the code.

### 4. Print a Proof

Print the design at actual size on the actual stock and scan the proof, not a monitor rendering. Colors shift and module sharpness changes between screen and print.

### 5. Check the Quiet Zone

On the print proof, measure the quiet zone with a ruler. It should be at least four modules wide on all sides.

### 6. Document the Code

Keep a record of every code printed: the slug or campaign name, the destination URL, the date, and the location. You will need this when a destination changes.
    

### Putting this into practice

Start with the smallest real test you can run. Generate the code, print it at the exact size you plan to use, and scan it with two different phones in the lighting where it will live. Check that the destination page loads quickly on a mobile connection and that the call to action next to the code tells people what they will get. If anything feels slow or unclear, fix it before you print a full batch, because reprints cost more than a short test. Keep a note of the size, material, and placement that worked so the next batch starts from a proven setup.

### Common mistakes to avoid

The most common mistakes are easy to avoid once you know them. Long payloads make modules tiny, low contrast makes edges hard to read, and text placed too close to the border eats the quiet zone the scanner needs. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, and a code placed behind glare or on a curved surface fails even when the print is perfect. Review each of these points on a proof copy, and treat any failure as a reason to adjust the design rather than a reason to blame the scanner.

### Quick checklist

- Keep the payload as short as practical so modules stay large.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Test the printed code at the real viewing distance and lighting.
- Confirm the destination page loads fast on a phone.
- Recheck the code after any change to the link, design, or placement.

### Related tools and guides

- Use the [QR size calculator](/qr-size-calculator) to match the printed size to the expected scan distance before you commit to a print run.
- Check print proofs with the [printed QR tester](/printed-qr-tester) so problems show up before a full run.
- The [QR placement guide](/qr-placement-guide) covers height, lighting, glare, and surfaces that affect scan success.
- Test every code with the [QR scanner](/qr-scanner) on more than one phone before you publish or print it.
- When a one-dimensional symbol fits better, the [barcode generator](/barcode-generator) covers retail and inventory formats.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'Is scanning on a laptop webcam a valid test?',
        answer: 'No. Use real phones. Webcams have different optics and autofocus behavior.',
      },
      {
        question: 'Do I need to test every variant in a batch?',
        answer:
          'Test a representative sample. If all codes share the same template and payload length, one thorough test covers the batch.',
      },
      {
        question: 'What size should a printed QR code be?',
        answer:
          'Size depends on scan distance and module count. As a starting point, keep the printed code at least as wide as the distance-to-scan ratio your generator recommends, then test a print at full size before ordering a full run.',
      },
    ]
  ),
  art(
    'qr-code-for-feedback-and-surveys',
    'QR Codes for Customer Feedback and Surveys: Response Rate Tips',
    'qr code customer feedback survey',
    'Use QR codes to collect customer feedback at the point of experience and improve response rates.',
    'Business & Regional',
    '5 min read',
    '2026-09-12',
    `
### 1. Why QR for Feedback

Paper forms get abandoned or lost. A QR code at the moment of experience, such as at a restaurant table or checkout counter, lowers the effort barrier significantly.

### 2. Survey Design

Keep the survey to three to five questions. More than five questions kills completion rates on mobile. Use rating scales and one open text field.

### 3. Placement

Place the code on receipts, table tents, or the product packaging. Include a short reason: "Your feedback improves our menu" is better than a bare code.

### 4. Incentives

A small discount or entry into a draw increases response rates but can bias answers. Decide whether you want volume or unbiased quality.

### 5. Closing the Loop

Share a summary of actions taken on the feedback. Customers who see results are more likely to respond next time.
    

### Putting this into practice

Start with the smallest real test you can run. Generate the code, print it at the exact size you plan to use, and scan it with two different phones in the lighting where it will live. Check that the destination page loads quickly on a mobile connection and that the call to action next to the code tells people what they will get. If anything feels slow or unclear, fix it before you print a full batch, because reprints cost more than a short test. Keep a note of the size, material, and placement that worked so the next batch starts from a proven setup.

### Common mistakes to avoid

The most common mistakes are easy to avoid once you know them. Long payloads make modules tiny, low contrast makes edges hard to read, and text placed too close to the border eats the quiet zone the scanner needs. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, and a code placed behind glare or on a curved surface fails even when the print is perfect. Review each of these points on a proof copy, and treat any failure as a reason to adjust the design rather than a reason to blame the scanner.

### Quick checklist

- Keep the payload as short as practical so modules stay large.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Test the printed code at the real viewing distance and lighting.
- Confirm the destination page loads fast on a phone.
- Recheck the code after any change to the link, design, or placement.

Codes that stay in circulation need occasional attention. Links change, pages move, and printed materials fade, so review each live code on a regular schedule and confirm it still opens the right destination. When a destination changes, update a dynamic code or reprint a static one on the same day, and remove old codes from circulation so nobody scans a dead link. Keep a simple register of where each code appears, what it points to, and when it was last tested, because a code nobody owns is a code nobody fixes.

### Related tools and guides

- For local payments, the [Pakistan payment QR](/pakistan-payment-qr) page explains the regional flow and what customers see.
- The [regional payment QR](/regional-payment-qr) guide covers payment codes used across different markets.
- The [bulk generator](/bulk-generator) builds many codes from a table when one-off generation would take too long.
- Test every code with the [QR scanner](/qr-scanner) on more than one phone before you publish or print it.
- The [UTM builder](/utm-builder) adds campaign parameters so scans show up separately in your analytics.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'How long should a feedback survey be?',
        answer: 'Three to five questions for mobile. Any more and completion rates fall sharply.',
      },
      {
        question: 'Should I offer an incentive for completing the survey?',
        answer:
          'It helps response volume but may introduce response bias. Use incentives for low-stakes satisfaction surveys.',
      },
      {
        question: 'How do I test a QR code before sharing it?',
        answer:
          'Scan it with at least two different phones, in the lighting where it will be used, and confirm the destination opens correctly. Test the printed size too, since a code that works on screen can fail once printed small.',
      },
    ]
  ),
];
