import type { Article } from '../articles';
import { art } from './helper';

export const batch80: Article[] = [
  art(
    'how-to-print-qr-codes-on-coated-paper',
    'How to Print QR Codes on Coated Paper',
    'how to print qr codes on coated paper',
    'A practical guide to printing scannable QR codes on coated paper, covering print methods, sizing, proofing, and placement.',
    'Printing & Sizing',
    '6 min read',
    '2027-02-03',
    `
Printing a QR code on coated paper is straightforward once you respect what the surface does to ink and light. The code itself is the same pattern of dark and light modules that scanners read everywhere else. What changes is how that pattern is laid down, how sharply it holds its edges, and how easily a phone camera can separate the dark modules from the background. Get those three things right and the code scans as reliably as one printed on plain office paper.

### What makes coated paper different for QR printing

Coated paper has a smooth, sealed surface that keeps ink sitting on top of the sheet instead of soaking in. Because ink dries on the surface rather than being absorbed, smudging before the sheet is fully dry is the main risk, and a glossy finish can throw glare back at a phone camera. That behaviour shapes every decision that follows, from the print method you choose to the size you print at and the way you test the finished piece. A surface that looks fine for text or a logo can still be a poor surface for a QR code, because scanners need crisp module edges and a clear gap between dark and light. Text stays readable when it softens a little. A QR code loses scans when its modules soften, merge, or drop below the contrast a camera needs.

The typical uses tell you what is at stake. Coated Paper is used for product packaging, brochures, catalogues, and retail inserts. In most of those jobs the code is not decorative. It carries a customer to a menu, a manual, a tracking page, or a payment flow, and a failed scan is a lost interaction. Treat the code as a functional part of the piece, not as a graphic to squeeze into leftover space, and give it the same care you would give any other working part.

### Choose the right print method and ink

Inkjet and laser printers both handle coated stock, and commercial digital and offset presses are a comfortable fit for longer runs. If you are unsure which route fits your job, ask the printer two questions: has this stock and ink combination produced scannable QR codes before, and can they show you a sample on the same stock? A printer who can answer both questions with a physical sample is worth more than any specification sheet. When you compare options, favour the method that gives the sharpest module edges and the most stable contrast on this surface, even if it is not the cheapest per sheet.

Keep the payload short. A short destination link produces a code with fewer, larger modules, and larger modules survive ink spread, texture, and minor wear far better than small ones. If the destination is long, shorten it with your own domain before you generate the code, and keep the code itself free of anything that does not need to be there. Every extra character in the payload makes the symbol denser, and density is the enemy of reliable scanning on a difficult surface.

### Step-by-step: printing a scannable code on coated paper

1. Decide what the code should do, and write the destination as a short link on a domain you control.
2. Generate the code at a high resolution and export it in the format your printer asks for, keeping the symbol as a clean vector or high-resolution image rather than a screenshot.
3. Choose a code size that suits the viewing distance. A code read at arm's length can be small, while a code read across a room needs to be much larger. Confirm the size with the [QR module size calculator](/qr-module-size-calculator) if you want a second check on the numbers.
4. Place the code where it will be seen, lit, and reachable, with a clear quiet zone on all four sides and no text, border, or graphic crowding the symbol.
5. Print a single proof on the real stock, using the real printer and the real settings, and let it dry or cure exactly as the full run will.
6. Scan the proof with two different phones, in the lighting the finished piece will live in, and check the destination page on a mobile connection.
7. Only after the proof scans cleanly should you approve the full run, and keep the proof as the reference for the batch.

### Common mistakes to avoid

The most common failure on coated paper is treating it like plain paper. The usual culprits are codes printed too small for the surface texture, contrast lost to the background colour, ink that smudges or feathers, and text or borders crowding the quiet zone. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, and a code placed behind glare or on a curved surface fails even when the print is perfect. Review each of these points on a proof copy, and treat any failure as a reason to adjust the design rather than a reason to blame the scanner.

### Putting this into practice

Start with a single proof on the exact stock you plan to use, printed at the exact size you plan to ship. Scan it with two different phones in the lighting where it will live, and check that the destination page loads quickly on a mobile connection. Write down the stock, the print settings, the size, and the placement that worked, because that note becomes the starting point for the next batch. If anything feels slow or unclear, fix it before you print a full run, since reprints cost more than a short test.

### Quick checklist

- Keep the payload short so modules stay large.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Print a proof on the real stock before approving the run.
- Test the printed code at the real viewing distance and lighting.
- Confirm the destination page loads fast on a phone.

### Related tools and guides

- Use the [QR DPI calculator](/qr-dpi-calculator) to work out the resolution and pixel dimensions your artwork needs at the size you plan to print.
- Plan the layout with the [QR print sheet planner](/qr-print-sheet-planner) so codes, margins, and cut guides land where you expect on each sheet.
- Check the planned size with the [QR minimum size checker](/qr-minimum-size-checker) before you commit to a print run.
- Check module size with the [QR module size calculator](/qr-module-size-calculator) so individual modules stay large enough for the printer to hold.
- Match size to scan distance with the [QR size calculator](/qr-size-calculator) before you approve artwork.
- Run printed proofs through the [printed QR tester](/printed-qr-tester) so problems show up before the full run.
- The [QR placement guide](/qr-placement-guide) covers height, lighting, and viewing angle for real-world placement.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'What printer do I need for QR codes on coated paper?',
        answer:
          'It depends on the job size and the finish you need. Inkjet and laser printers both handle coated stock, and commercial digital and offset presses are a comfortable fit for longer runs. For a short run, ask a local printer for a sample on the same stock before you commit, and check the proof by scanning it with two different phones.',
      },
      {
        question: 'How large should a QR code be on coated paper?',
        answer:
          'There is no single size that fits every job, because viewing distance, lighting, and surface texture all matter. Print the code larger than the smallest size that scans on a fresh proof, keep the payload short so modules stay large, and test at the real viewing distance before you approve the run.',
      },
      {
        question: 'Can I print QR codes on coated paper with a normal office printer?',
        answer:
          'Sometimes, but it depends on the stock and the finish. Standard office printers handle paper stocks well, while film, metal, and specialist surfaces usually need a printer or a marking method matched to the material. When in doubt, test one sheet or ask a printer who has handled the same stock before.',
      },
    ]
  ),
    { ...art(
    "qr-code-durability-on-coated-paper",
    "QR Code Durability on Coated Paper: Print Guide",
    "qr code durability on coated paper",
    "Make QR codes last on coated paper: choose finish, size, contrast and lamination, test scans, and avoid fading, glare and peeling before you print.",
    "Printing & Sizing",
    "14 min read",
    "2027-02-03",
    `
A QR code can look perfect on screen, print beautifully on coated paper, and still fail a week later. The gloss that makes a menu, tent card, label or flyer feel premium can also create glare under shop lighting. A smooth coating can make some inks sit on the surface instead of bonding, so the black modules rub, scratch or flake. Lamination can protect the print, yet the wrong film can add reflections or bubbles. If the code is small, close to a fold, or printed in a pale brand colour, ordinary wear quickly turns a working code into decoration.

That is the real durability problem: not whether a QR code can be printed on coated paper, but whether it will still scan quickly after handling, cleaning, sunlight, moisture and repeated use. This guide explains how coated stock behaves, how to choose size, contrast, error correction and finishing, and how to test a proof before you commit to a full run. It is written for practical 2027-ready print work, where customers expect a code to open first time on an ordinary phone, not after tilting, zooming and trying three times.

## What coated paper does to a QR code

Coated paper has a surface layer that makes it smoother and less absorbent than uncoated stock. That smoothness can produce sharper dots and richer colour, which sounds ideal for the crisp squares in a QR code. The trade-off is adhesion and reflection. On gloss-coated paper, light bounces back toward the camera. A phone may see a bright patch instead of part of the pattern, especially under ceiling spotlights, near windows, or when the card is held at an angle. Matte and silk coatings usually reduce that glare while keeping a polished feel, so they are often the safer choice for anything people must scan in place.

## Start with the job, not the finish

Before choosing paper, describe where the code will live. A one-week event flyer handled indoors needs less protection than a table tent wiped daily, a product card inside packaging, a window poster in sunlight, or a label near steam and cleaning spray. Write down four things: expected life, likely moisture and cleaning, light conditions, and how far away the scanner will be. Those answers decide size, coating and protection far better than a general preference for gloss.

## Step by step: create a print-ready code

### 1. Decide what the code opens

Choose the destination before you design the artwork. For a web page, menu, review form or booking link, use the [URL QR code generator](/url-qr-code-generator). For customer feedback, use the feedback QR code generator so the call to action and destination match. For guest Wi-Fi, use the Wi-Fi QR code generator, and for contact details use the vCard QR code generator. If you need many unique codes, start from the [bulk generator](/bulk-generator) rather than copying and editing one image by hand.

Keep the destination short and stable where you can. A shorter link usually produces a less dense QR pattern, and a less dense pattern has larger modules at the same printed size. Larger modules are easier to print sharply and easier for a camera to resolve after minor wear. Avoid stuffing tracking parameters, long campaign strings or unnecessary text into a static code unless you truly need them. If the destination may change, understand the difference between static and dynamic codes before printing, because a static code contains its content directly and cannot be edited after print.

### 2. Set size for the real scanning distance

Size is a durability feature. A code printed too small has no margin for ink spread, scratches, glare or a low-end camera. As a starting point for close-range cards and packaging, many printers work around 20 to 30 mm square for the code itself, then test at the real distance. Posters, window signs and table displays viewed from farther away need to be larger. Use the [QR size guide](/qr-size-guide) to plan, then print a physical proof at final size. A screen zoom tells you nothing about how the code behaves in a customer's hand.

Remember that the quiet zone, the blank margin around the code, is part of the working size. Do not crop it to squeeze the code into a corner. Keep clear space on all four sides, away from text, logos, borders, folds, die-cut edges and holes. If the artwork feels crowded, enlarge the card or simplify the design rather than shrinking the code and stealing its margin.

### 3. Use maximum contrast and a simple style

Black modules on a white background remain the most forgiving combination. Dark navy or very dark brand colours can work if contrast stays high, but pale gold, light grey, pastel gradients and reversed white-on-colour codes are risky on coated stock, especially under glare. Avoid gradients inside the modules, thin decorative frames touching the pattern, and logos placed over the centre unless the code has been tested with that exact obstruction. A logo may look branded while quietly removing the redundancy you need when the surface wears.

Error correction helps a code survive damage, dirt or a small obstruction. Higher levels add redundancy but also make the pattern denser for the same content. That trade-off matters: a dense code printed small can be harder to scan than a simpler code with moderate correction printed larger. For handled cards, choose a balanced setting, keep the content short, print generously sized, and test with a deliberately scuffed proof rather than assuming the highest setting is always best.

### 4. Export for print, not for a slide

Download the highest-quality file the tool provides for print, preferably a vector format such as SVG or PDF if available, or a large PNG if that is what your workflow accepts. Do not screenshot a code, paste it into a document, stretch it unevenly, or let office software compress it. Keep the code square, lock its aspect ratio, and place it at the intended physical size in the artwork. If a printer asks for a particular format, colour mode or bleed, follow that specification and ask them to check the code in the proof.

### 5. Choose coating and protection deliberately

For most scan-in-place items, start with matte or silk coated stock rather than high gloss. It keeps colour looking professional while reducing mirror-like reflections. If the item will be handled or wiped, ask about matte lamination, a protective varnish, or another finish your printer recommends for that stock and ink. Spot gloss over the QR code itself is usually a poor idea because it can create a bright patch exactly where the camera needs contrast. If a design uses spot gloss elsewhere, keep it away from the code and quiet zone.

### 6. Proof like a customer, then abuse the proof

Print one proof on the final stock, with the final finish, at final size. Scan it with more than one phone if possible, including an older or lower-cost device. Test in bright light, dim light, at arm's length, at a slight angle, and while the card sits where it will actually be used. Time how quickly it opens. A code that eventually scans after repeated attempts is already failing the customer experience.

Then simulate wear. Rub the code firmly with a dry cloth, wipe it as staff would, handle the edges, bend the card gently if it will be carried, and leave a sample in the light conditions it will face. Scan again. If performance drops, change one variable at a time: larger size, darker modules, shorter destination, matte instead of gloss, different laminate, or a different stock. This small test costs far less than reprinting a batch that customers cannot use.

## Practical tips that prevent most failures

- Keep a plain white panel behind the code even if the rest of the card is coloured or photographic.
- Put a short human-readable instruction beside it, such as “Scan for the menu,” and include a short web address or alternative where the item is important.
- Do not place the code across a fold, score line, perforation, seal, or curved edge.
- Keep codes away from the trimmed edge so handling wear and cutting tolerance do not eat the quiet zone.
- Ask the printer to confirm ink adhesion and drying or curing time before lamination, folding or stacking.
- Store finished cards flat, dry and out of direct sunlight; heat and humidity can warp coated sheets and stress finishes.
- Keep the source file, destination and print specification together so a reprint matches the tested version.
- If many codes are involved, test the first, middle and last sheets from the run, not only the approved proof.

## Use cases and sensible specifications

Restaurant table tents need to survive wiping, spills and bright lighting. A matte finish, generous size and sealed protection usually matter more than a glossy photograph. Place the code where a seated customer can aim comfortably, not low behind condiments or reflective acrylic that adds another glare layer. If acrylic holders are used, test through the holder, because the holder becomes part of the optical system.

Feedback and review cards are handled briefly but often printed in quantity. Silk-coated card with black-on-white code, clear wording and enough quiet zone is a sensible starting point. If cards will sit on counters for months, protection against edge wear and cleaning becomes more important. For many locations or staff members, the bulk feedback QR generator can help keep destinations organised, but each printed variant still needs a scan test.

## Common mistakes and how to fix them

**The code scans on screen but not in print.** The printed size, contrast, quiet zone or file quality changed. Reprint a physical proof, enlarge the code, restore the margin, and use the original high-quality file rather than a screenshot.

**Gloss glare blocks the pattern.** Move to matte or silk stock, remove spot gloss from the code, change the display angle, or relocate the sign away from spotlights and windows. Test at the times of day when light is worst.

**Modules rub off or crack.** The ink, toner, coating and finishing combination is wrong for the handling. Ask the printer about adhesion, curing, protective matte film, or a different stock. Do not keep reprinting the same specification and hoping for a different result.

**The code is dense and fragile.** The content is probably too long. Shorten the destination, remove unnecessary parameters, increase printed size, and reconsider error correction and logo overlays. Read [how QR codes work](/blog/how-qr-codes-work) if you need the underlying reason density matters.

**Lamination made scanning worse.** The film may be too glossy, bubbled, or poorly bonded. Compare matte film, varnish and unlaminated proofs side by side under real light, then choose by scan performance rather than appearance alone.

**The destination changed after printing.** A static code cannot be edited and does not expire by itself; it will keep pointing to the content encoded in it. If the page moved, use a redirect you control where possible, or reprint. A dynamic, account-based code may allow destination changes, but it may also depend on that account or service remaining active and may track scans. Decide that trade-off before print, not after thousands of cards exist.

## Privacy, security and honest limits

A printed QR code is visible to anyone who can see it, so do not encode private information you would not display in public. A static code contains its destination or text directly; scanning it does not magically identify the scanner to the code itself, although the destination website may collect ordinary visit data under its own privacy policy. Dynamic codes that route through a service may record scan time, device or approximate location depending on that service, so read its terms and tell users where appropriate.

Durability is not authenticity. A long-lasting code can still be covered by a fraudulent sticker, copied, or replaced. Inspect public codes regularly, make tampering obvious where the risk justifies it, and show the destination in plain text so people can check it. For payments, Wi-Fi and contact sharing, label the action clearly and test that the code opens exactly what the label promises. No finish, laminate or error-correction setting can make an unsafe destination safe.

## A simple pre-print checklist

Before approving the run, confirm the destination, spelling and call to action. Confirm the code is square, large enough, black or very dark on white, and surrounded by a clear quiet zone. Confirm the stock and finish were tested together, the file is print quality, and the proof scans quickly on ordinary phones in real light. Finally, confirm who owns the destination page and what happens if it moves. That last question protects the print investment as much as any coating.

## Conclusion

Coated paper can produce excellent QR codes when the finish serves scanning rather than fighting it. Choose matte or silk over high gloss for most handled items, keep content short, print larger than your first instinct, protect the surface only with a tested finish, and abuse a proof before the full run. Start with the [free QR code tools](/tools) or the [homepage generator](/), create the code for your exact destination, and then let a physical proof make the final decision. A code that scans quickly after real handling is the only durability claim that matters.
`,
    [
      { question: "Is gloss or matte coated paper better for QR codes?", answer: "Matte or silk coating is usually safer because it reduces glare under lights and near windows. Gloss can look premium, but reflections may hide part of the pattern from a phone camera. If gloss is essential to the design, keep the code on a plain matte-looking white panel, print it larger, and test the finished proof at several angles in the real location before approving the run." },
      { question: "Does lamination make a QR code last longer?", answer: "It can protect against handling, moisture and wiping, but only if the film suits the ink and stock. Glossy lamination may add glare, while poor bonding can bubble or peel. Ask for a matte protective finish where appropriate and compare laminated and unlaminated proofs after rubbing and cleaning tests. Choose the version that still scans quickly, not simply the version that feels toughest." },
      { question: "What size should a QR code be on coated card?", answer: "For close-range cards, 20 to 30 mm square for the code itself is a common starting point, plus a clear quiet zone around it. Posters and signs scanned from farther away need more. Final size depends on content density, camera quality, light and distance, so use the size guide for planning and always scan a proof printed at exact final size." },
      { question: "Why does my printed code scan slowly when the screen version works?", answer: "Printing can introduce glare, ink spread, soft edges, low contrast, a cropped quiet zone or a code that is simply too small. Screenshots and stretched images make matters worse. Use the original high-quality file, keep it square, darken the modules, restore the margin, enlarge it, and test on the final coated stock with the final finish." },
      { question: "Can error correction fix scratches and wear?", answer: "Error correction adds redundancy, so it can help when part of the code is dirty, scratched or obscured. It is not a substitute for size, contrast or suitable materials, and higher correction can make the pattern denser. Keep the encoded content short, print generously, and test a worn proof rather than relying on a setting alone." },
      { question: "Will a static QR code on coated paper expire or be editable?", answer: "A static code does not expire by itself and cannot be edited after printing; it contains its destination or text directly. If that destination moves, you may need a redirect you control or a reprint. Dynamic account-based codes may allow changes and scan tracking, but they can depend on the account or service staying active." },
      { question: "How should I test durability before a bulk print run?", answer: "Print a proof on the exact stock with the exact finish and size. Scan it with different phones in real lighting and at the real distance. Then rub, wipe, handle and bend it as customers or staff will, and scan again. If it slows down, change size, contrast, coating or protection and repeat the test before ordering quantity." },
    ]
  ), updatedAt: '2026-12-26' },
  art(
    'qr-label-cost-on-coated-paper',
    'Cost of QR Labels on coated paper',
    'qr label cost on coated paper',
    'What drives the cost of QR labels on coated paper, how to read a quote, and how to cut costs without breaking scan rates.',
    'Printing & Sizing',
    '5 min read',
    '2027-02-04',
    `
Pricing QR labels on coated paper is less about the code and more about everything around it: the stock, the print method, the finishing, the quantity, and the handling the labels will need. Two quotes for the same-looking label can differ widely because they include different stock, different finishing, or different assumptions about how many labels you actually need. Understanding the pieces lets you compare quotes fairly and spot the places where money is being spent well and the places where it is being wasted.

### What drives the price of QR labels on coated paper

Coated paper brings its own cost profile. Coated stock sits in the middle of the price range, and coatings or lamination add a separate line to a quote. The print method matters too: a method that needs setup, plates, or specialist handling spreads that setup cost across the run, which is why short runs often cost more per label than long runs even when the label itself is identical. Finishing adds further lines, and protection, cutting to shape, and application all belong in the same comparison rather than being treated as afterthoughts.

The typical uses shape the budget. Coated Paper is used for product packaging, brochures, catalogues, and retail inserts. A label on a throwaway leaflet can be a short-life, low-cost print, while a label on equipment or signage needs to last and is worth pricing as a durable item. Before you ask for a quote, decide which of those you are buying. The cheapest label that fails early is not a bargain, and the most durable label on a disposable piece is money spent where nobody benefits.

### A simple way to break down a quote

Ask every supplier to quote the same job in the same pieces, so the numbers are comparable. A clear breakdown lists the stock, the print method, the finishing and protection, the cutting or shaping, the quantity, and any application or installation. If a quote arrives as a single lump sum, ask for the breakdown before you accept it, because a lump sum hides the exact place where two suppliers differ. Check the quantity carefully as well, since many quotes assume a round number that does not match your real need, and ordering too many labels is a quiet way to spend money on stock that will never be used.

Run the numbers with the [QR quiet zone adder](/qr-quiet-zone-adder) when you want a second view on quantities or costs before you commit. A calculator will not replace a supplier quote, but it helps you sanity-check whether a quote is in a sensible range and whether changing the quantity, the size, or the finish moves the total as much as you expect. Use that check to ask better questions, not to argue a supplier down to a price that cannot deliver a scannable label.

### Ways to lower the cost without hurting scan rates

The safest savings come from the job design rather than from cutting quality. Shorten the payload so the code needs less density and prints cleanly at a smaller size. Standardise on one or two sizes so setup and stock are shared across jobs. Order the quantity you will actually use, and plan reorders rather than stockpiling labels that may go out of date. Share artwork and templates across placements where the design allows it, so each new batch does not start from scratch.

Be cautious about the savings that look tempting and cost more later. Dropping protection on a label that will be handled or cleaned leads to reprints. Shrinking the code to fit a smaller, cheaper label leads to failed scans. Switching to a cheaper stock without testing leads to a batch that nobody can scan. Judge every saving by one question: will the label still scan reliably for its whole intended life? If the answer is uncertain, the saving is not real.

### Putting this into practice

Start with a single proof on the exact stock you plan to use, printed at the exact size you plan to ship. Scan it with two different phones in the lighting where it will live, and check that the destination page loads quickly on a mobile connection. Write down the stock, the print settings, the size, and the placement that worked, because that note becomes the starting point for the next batch. If anything feels slow or unclear, fix it before you print a full run, since reprints cost more than a short test.

### Common mistakes to avoid

The most expensive mistakes in QR label costing are invisible at order time. Ordering far more labels than you need, comparing lump-sum quotes that hide different assumptions, and skipping a proof to save a small fee all lead to reprints and wasted stock. On coated paper, the specific trap is paying for durability you do not need, or skipping durability you do need, because either error means buying the job twice. Get a breakdown, test a proof, and order the quantity you will actually use.

### Quick checklist

- Get an itemised quote: stock, print, finishing, cutting, quantity, application.
- Compare quotes on identical quantities and identical finishing.
- Order the quantity you will actually use, not a round number.
- Keep the payload short so the code prints cleanly at a smaller size.
- Test a proof on the real stock before approving the run.
- Judge every saving by whether the label still scans for its whole intended life.

### Related tools and guides

- Estimate the job with the [QR print cost calculator](/qr-print-cost-calculator) so material, finish, and quantity are priced as one job rather than guessed separately.
- Price the whole campaign with the [QR batch cost calculator](/qr-batch-cost-calculator), including design, print, placement, and tracking.
- Work out sheets and quantities with the [QR label count calculator](/qr-label-count-calculator) before you order stock.
- If a proof is short on margin, the [QR quiet zone adder](/qr-quiet-zone-adder) adds a clean quiet zone around an existing code image.
- For multi-code jobs, the [bulk QR generator](/bulk-generator) builds a whole set in one pass.
- Match size to scan distance with the [QR size calculator](/qr-size-calculator) before you approve artwork.
- Add tracking parameters with the [UTM builder](/utm-builder) so scans can be traced back to each placement.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'What affects the cost of QR labels on coated paper most?',
        answer:
          'Quantity, stock, print method, finishing, and protection are usually the biggest factors. Setup costs spread across the run, which is why short runs often cost more per label than long runs for the same label. Ask for an itemised quote so you can see where the money goes.',
      },
      {
        question: 'Is it cheaper to print QR labels on coated paper myself?',
        answer:
          'It can be for small runs if you already have a suitable printer and stock, but specialist surfaces often need equipment or finishing that an office printer cannot provide. Compare the full cost, including proofs, waste, and reprints, against a supplier quote before you decide.',
      },
      {
        question: 'How can I avoid paying for labels I never use?',
        answer:
          'Order the quantity you will actually use and plan reorders rather than stockpiling. Labels can go out of date when the destination changes, so a smaller, fresher order often costs less overall than a large order that sits in a drawer.',
      },
    ]
  ),
  art(
    'mistakes-printing-qr-codes-on-coated-paper',
    'Common Mistakes Printing QR Codes on Coated Paper',
    'mistakes printing qr codes on coated paper',
    'The most common mistakes when printing QR codes on coated paper, why each one breaks scanning, and how to catch them before a full run.',
    'Printing & Sizing',
    '6 min read',
    '2027-02-04',
    `
Most QR codes that fail on coated paper do not fail because the technology is unreliable. They fail because of a small, avoidable decision made during design, printing, or placement. The good news is that the same handful of mistakes shows up again and again, which means a short checklist catches nearly all of them. This guide walks through the mistakes that matter most on coated paper, explains why each one breaks scanning, and shows how to avoid it before the job goes to print.

### Mistake 1: Printing the code too small for the surface

Coated paper has a smooth, sealed surface that keeps ink sitting on top of the sheet instead of soaking in, and that texture sets a floor on how small the code can be. A code that scans on smooth white paper can fail on a textured surface at the same size, because texture softens module edges and steals contrast. The fix is simple: print the code larger than you think you need, keep the payload short so modules stay large, and test the proof at the real viewing distance. Size is the cheapest insurance in QR printing, and shrinking a code to fit a layout is the most common way to break it.

### Mistake 2: Losing contrast against the background

Contrast is what lets a camera separate dark modules from light ones, and coated paper makes it harder to hold. Because ink dries on the surface rather than being absorbed, smudging before the sheet is fully dry is the main risk, and a glossy finish can throw glare back at a phone camera. The fix is to keep the code dark on a light background, test any colour pair before printing, and consider a white backing patch or a larger code when the background is dark or busy. A beautiful code that a camera cannot read is not a design success. If the design brief demands colour, verify the pair on a proof rather than trusting how it looks on screen.

### Mistake 3: Crowding or covering the quiet zone

The quiet zone is the clear margin around the symbol that lets a scanner find the code and work out where it starts and ends. Text, borders, logos, and nearby graphics that creep into that margin cause failures that look random but are entirely predictable. The fix is to leave clear space on all four sides and to check the proof for anything that touches the symbol. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, so keep all three corners clear.

### Mistake 4: Skipping the proof on the real stock

A proof on office paper does not prove anything about coated paper. The ink, the drying, the texture, and the finish all behave differently on the real stock, and those differences are exactly what breaks a code. The fix is to print one proof on the real stock, with the real printer and the real settings, and scan it with two different phones in the real lighting. Confirm the size with the [QR SVG PNG PDF exporter](/qr-svg-png-pdf-exporter) if you want a second check. A proof takes minutes and saves the cost of a full reprint.

### Mistake 5: Placing the code where it cannot be scanned

Placement mistakes are easy to miss because the code looks fine on screen. Codes behind glare, codes on curved surfaces, codes mounted too high or too low, and codes in dim corners all fail in the real world. The fix is to place the code where people can stand comfortably, hold a phone steady, and see the code in good light. Walk the placement yourself with a phone before you approve the job, and move the code if the spot forces an awkward angle or a reflection.

### How to catch mistakes before a full run

Build a short proof routine and use it every time. Print one proof on the real stock, scan it with two different phones, check the destination page on a mobile connection, and inspect the quiet zone, the contrast, and the corners with fresh eyes. Note anything that failed and fix it before the run. A routine that catches one bad batch pays for itself many times over, and it turns printing from a gamble into a repeatable process.

### Putting this into practice

Start with a single proof on the exact stock you plan to use, printed at the exact size you plan to ship. Scan it with two different phones in the lighting where it will live, and check that the destination page loads quickly on a mobile connection. Write down the stock, the print settings, the size, and the placement that worked, because that note becomes the starting point for the next batch. If anything feels slow or unclear, fix it before you print a full run, since reprints cost more than a short test.

### Common mistakes to avoid

If you only fix three things on coated paper, fix these: print the code larger than the minimum, protect the contrast and the quiet zone, and always proof on the real stock. Those three habits prevent most failures, including the ones that look mysterious when they appear on a finished batch. The remaining mistakes are usually about placement and protection, and both are caught by walking the real placement with a phone before you approve the job.

### Quick checklist

- Print the code larger than the minimum for the surface texture.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Keep all three corner finder patterns clear.
- Print a proof on the real stock and scan it with two phones.
- Walk the real placement with a phone before approving the run.

### Related tools and guides

- Work through the [QR print proof checklist](/qr-print-proof-checklist) on a proof copy and sign off each check before the full run.
- Test your colour pair with the [QR contrast checker](/qr-contrast-checker) before you print, because contrast problems are cheap to fix on screen and costly to fix on paper.
- Confirm the margin with the [QR quiet zone calculator](/qr-quiet-zone-calculator) so text and borders never crowd the symbol.
- Export the finished code with the [QR SVG PNG PDF exporter](/qr-svg-png-pdf-exporter) in the format your printer asks for.
- Test every proof with the [QR scanner](/qr-scanner) on more than one phone.
- Run printed proofs through the [printed QR tester](/printed-qr-tester) so problems show up before the full run.
- The [QR placement guide](/qr-placement-guide) covers height, lighting, and viewing angle for real-world placement.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'Why does a QR code on coated paper look fine but not scan?',
        answer:
          'The usual causes are low contrast, a crowded quiet zone, soft module edges, or glare that the eye ignores but a camera cannot. Check the proof for each of those in turn, and scan it in the lighting where it will live rather than under ideal conditions.',
      },
      {
        question: 'Does the quiet zone really matter on coated paper?',
        answer:
          'Yes. The quiet zone is the clear margin that lets a scanner find the symbol and work out where it starts and ends. Text, borders, or graphics that crowd the margin cause failures that look random but are entirely predictable, so keep all four sides clear.',
      },
      {
        question: 'Should I cover part of a QR code with a logo on coated paper?',
        answer:
          'Avoid covering any part of the symbol, and never cover a corner finder pattern. A logo placed over modules can break detection, and the risk is higher on textured surfaces where the code already has less margin for error. Keep branding beside the code, not on top of it.',
      },
    ]
  ),
  art(
    'how-to-print-qr-codes-on-uncoated-paper',
    'How to Print QR Codes on Uncoated Paper',
    'how to print qr codes on uncoated paper',
    'A practical guide to printing scannable QR codes on coated paper, covering print methods, sizing, proofing, and placement.',
    'Printing & Sizing',
    '7 min read',
    '2027-02-04',
    `
Printing a QR code on coated paper is straightforward once you respect what the surface does to ink and light. The code itself is the same pattern of dark and light modules that scanners read everywhere else. What changes is how that pattern is laid down, how sharply it holds its edges, and how easily a phone camera can separate the dark modules from the background. Get those three things right and the code scans as reliably as one printed on plain office paper.

### What makes coated paper different for QR printing

Coated paper has a smooth, sealed surface that keeps ink sitting on top of the sheet instead of soaking in. Because ink dries on the surface rather than being absorbed, smudging before the sheet is fully dry is the main risk, and a glossy finish can throw glare back at a phone camera. That behaviour shapes every decision that follows, from the print method you choose to the size you print at and the way you test the finished piece. A surface that looks fine for text or a logo can still be a poor surface for a QR code, because scanners need crisp module edges and a clear gap between dark and light. Text stays readable when it softens a little. A QR code loses scans when its modules soften, merge, or drop below the contrast a camera needs.

The typical uses tell you what is at stake. Coated Paper is used for product packaging, brochures, catalogues, and retail inserts. In most of those jobs the code is not decorative. It carries a customer to a menu, a manual, a tracking page, or a payment flow, and a failed scan is a lost interaction. Treat the code as a functional part of the piece, not as a graphic to squeeze into leftover space, and give it the same care you would give any other working part.

### Choose the right print method and ink

Inkjet and laser printers both handle coated stock, and commercial digital and offset presses are a comfortable fit for longer runs. If you are unsure which route fits your job, ask the printer two questions: has this stock and ink combination produced scannable QR codes before, and can they show you a sample on the same stock? A printer who can answer both questions with a physical sample is worth more than any specification sheet. When you compare options, favour the method that gives the sharpest module edges and the most stable contrast on this surface, even if it is not the cheapest per sheet.

Keep the payload short. A short destination link produces a code with fewer, larger modules, and larger modules survive ink spread, texture, and minor wear far better than small ones. If the destination is long, shorten it with your own domain before you generate the code, and keep the code itself free of anything that does not need to be there. Every extra character in the payload makes the symbol denser, and density is the enemy of reliable scanning on a difficult surface.

### Step-by-step: printing a scannable code on coated paper

1. Decide what the code should do, and write the destination as a short link on a domain you control.
2. Generate the code at a high resolution and export it in the format your printer asks for, keeping the symbol as a clean vector or high-resolution image rather than a screenshot.
3. Choose a code size that suits the viewing distance. A code read at arm's length can be small, while a code read across a room needs to be much larger. Confirm the size with the [QR to PDF converter](/qr-to-pdf-converter) if you want a second check on the numbers.
4. Place the code where it will be seen, lit, and reachable, with a clear quiet zone on all four sides and no text, border, or graphic crowding the symbol.
5. Print a single proof on the real stock, using the real printer and the real settings, and let it dry or cure exactly as the full run will.
6. Scan the proof with two different phones, in the lighting the finished piece will live in, and check the destination page on a mobile connection.
7. Only after the proof scans cleanly should you approve the full run, and keep the proof as the reference for the batch.

### Common mistakes to avoid

The most common failure on coated paper is treating it like plain paper. The usual culprits are codes printed too small for the surface texture, contrast lost to the background colour, ink that smudges or feathers, and text or borders crowding the quiet zone. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, and a code placed behind glare or on a curved surface fails even when the print is perfect. Review each of these points on a proof copy, and treat any failure as a reason to adjust the design rather than a reason to blame the scanner.

### Putting this into practice

Start with a single proof on the exact stock you plan to use, printed at the exact size you plan to ship. Scan it with two different phones in the lighting where it will live, and check that the destination page loads quickly on a mobile connection. Write down the stock, the print settings, the size, and the placement that worked, because that note becomes the starting point for the next batch. If anything feels slow or unclear, fix it before you print a full run, since reprints cost more than a short test.

### Quick checklist

- Keep the payload short so modules stay large.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Print a proof on the real stock before approving the run.
- Test the printed code at the real viewing distance and lighting.
- Confirm the destination page loads fast on a phone.

### Related tools and guides

- Use the [QR DPI calculator](/qr-dpi-calculator) to work out the resolution and pixel dimensions your artwork needs at the size you plan to print.
- Plan the layout with the [QR print sheet planner](/qr-print-sheet-planner) so codes, margins, and cut guides land where you expect on each sheet.
- Check the planned size with the [QR minimum size checker](/qr-minimum-size-checker) before you commit to a print run.
- Build a printable sheet with the [QR to PDF converter](/qr-to-pdf-converter) when you need a tidy one-page proof or handout.
- Match size to scan distance with the [QR size calculator](/qr-size-calculator) before you approve artwork.
- Run printed proofs through the [printed QR tester](/printed-qr-tester) so problems show up before the full run.
- The [QR placement guide](/qr-placement-guide) covers height, lighting, and viewing angle for real-world placement.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'What printer do I need for QR codes on coated paper?',
        answer:
          'It depends on the job size and the finish you need. Inkjet and laser printers both handle coated stock, and commercial digital and offset presses are a comfortable fit for longer runs. For a short run, ask a local printer for a sample on the same stock before you commit, and check the proof by scanning it with two different phones.',
      },
      {
        question: 'How large should a QR code be on coated paper?',
        answer:
          'There is no single size that fits every job, because viewing distance, lighting, and surface texture all matter. Print the code larger than the smallest size that scans on a fresh proof, keep the payload short so modules stay large, and test at the real viewing distance before you approve the run.',
      },
      {
        question: 'Can I print QR codes on coated paper with a normal office printer?',
        answer:
          'Sometimes, but it depends on the stock and the finish. Standard office printers handle paper stocks well, while film, metal, and specialist surfaces usually need a printer or a marking method matched to the material. When in doubt, test one sheet or ask a printer who has handled the same stock before.',
      },
    ]
  ),
  art(
    'qr-code-durability-on-uncoated-paper',
    'Durability of QR Codes on uncoated paper',
    'qr code durability on uncoated paper',
    'How QR codes on coated paper wear over time, and the design, protection, and placement choices that keep them scanning.',
    'Printing & Sizing',
    '5 min read',
    '2027-02-05',
    `
A QR code that scans on the day it is printed has only passed the first test. The harder question is whether it still scans after weeks or months of handling, sunlight, cleaning, and weather. Durability on coated paper depends less on the code itself and more on how the printed symbol holds up against the specific wear that this surface invites. Plan for that wear from the start and the code keeps working long after a quick print would have faded, peeled, or blurred.

### What wears a code down on coated paper

Coated paper faces glare from a glossy finish, scuffing during handling, smudging if sheets are stacked before the ink sets, and moisture creeping in at cut edges. Each of those slowly attacks a different part of the symbol. Fading lowers contrast until the camera can no longer separate dark modules from light ones. Abrasion wears away module edges. Moisture softens the surface or lifts the print. Dirt and grime fill in light modules and blur the pattern. None of these failures usually happens all at once. A code gets a little harder to scan, then a little harder again, until one day a customer holds up a phone and nothing happens.

The typical uses show why this matters. Coated Paper is used for product packaging, brochures, catalogues, and retail inserts. Many of those pieces are expected to keep working for a long time, often without anyone checking them. A menu that stops scanning is an annoyance. A safety sign or an asset tag that stops scanning can block a task entirely. Match the durability of the code to the life the piece is expected to have, and be honest about whether a short-life print is acceptable for a long-life job.

### Design choices that extend the life of the code

Start with size. A larger code has larger modules, and larger modules tolerate more wear before they become unreadable. If the piece will live somewhere rough, print the code larger than the minimum that scans on day one, because the extra size is a buffer against everything that follows. Keep the payload short for the same reason: fewer modules mean larger modules at any given size, and larger modules survive longer.

Choose strong contrast and a higher error-correction level. Contrast gives the camera a clear signal even as the print ages, and error correction lets the scanner rebuild the symbol when some modules are damaged or dirty. Check the planned colour pair with the [QR size presets](/qr-size-presets) if the design brief calls for anything beyond black on white. Neither choice makes a code indestructible, but together they buy a meaningful margin against the wear that real life delivers.

### Protection: laminate, overprint, and placement

Protection is often cheaper than reprinting. A laminate or protective overprint shields the symbol from abrasion, moisture, and cleaning, and it keeps dirt from settling into the print. Placement protects too. A code mounted where it avoids direct sun, standing water, and constant rubbing will outlast an identical code mounted in the worst spot on the same surface. When you can, choose a sheltered position that still gets the light and viewing angle a scanner needs, rather than the most exposed position available.

Think about how the piece will be cleaned. A code that sits where it will be wiped, scrubbed, or pressure-washed needs a protection layer rated for that cleaning, and a code that will be handled daily needs a surface that resists skin oils and friction. If you cannot control cleaning, pick a marking method that survives it, and write the cleaning guidance into the handover notes so the next person does not undo your work with the wrong cloth or chemical.

### Test durability before you commit

Do not trust a fresh proof. Make a sample on the real stock, then subject it to a realistic version of its future life: leave it in sunlight, wipe it, handle it, and expose it to the moisture or cleaning it will actually meet. Scan it again after each round, and note when it starts to struggle. That test tells you whether the design, the protection, and the placement are good enough, and it costs far less than discovering the answer after a full production run has been installed.

### Putting this into practice

Start with a single proof on the exact stock you plan to use, printed at the exact size you plan to ship. Scan it with two different phones in the lighting where it will live, and check that the destination page loads quickly on a mobile connection. Write down the stock, the print settings, the size, and the placement that worked, because that note becomes the starting point for the next batch. If anything feels slow or unclear, fix it before you print a full run, since reprints cost more than a short test.

### Common mistakes to avoid

The most common durability mistake on coated paper is assuming a code that scans on day one will scan for the life of the piece. Other frequent failures are skipping protection to save a small amount per piece, placing the code in direct sun or in the path of cleaning, and printing at the smallest size that works when new. Treat durability as a design input from the start, not as something to check after the job is finished, and retest ageing samples whenever the stock, the ink, or the placement changes.

### Quick checklist

- Print the code larger than the day-one minimum to build in a wear buffer.
- Keep the payload short so modules stay large.
- Use strong contrast and a higher error-correction level.
- Add protection where the code will be handled, cleaned, or exposed.
- Place the code away from direct sun, standing water, and constant rubbing.
- Age-test a sample under realistic conditions before the full run.

### Related tools and guides

- Score outdoor exposure with the [QR fade risk checker](/qr-fade-risk-checker) and see which protections are worth adding.
- Work through the [QR print proof checklist](/qr-print-proof-checklist) on a proof copy and sign off each check before the full run.
- Test your colour pair with the [QR contrast checker](/qr-contrast-checker) before you print, because contrast problems are cheap to fix on screen and costly to fix on paper.
- The [QR size presets](/qr-size-presets) gives exact dimensions for common placements such as business cards, flyers, posters, and billboards.
- Test every proof with the [QR scanner](/qr-scanner) on more than one phone.
- Run printed proofs through the [printed QR tester](/printed-qr-tester) so problems show up before the full run.
- Match size to scan distance with the [QR size calculator](/qr-size-calculator) before you approve artwork.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'Will sunlight damage a QR code on coated paper?',
        answer:
          'Sunlight fades many inks and can weaken some surfaces over time, so an exposed code will usually age faster than a sheltered one. Protection and placement are the main defences: keep the code out of direct sun where you can, and add a protective layer when exposure is unavoidable.',
      },
      {
        question: 'Should I use a higher error-correction level for coated paper?',
        answer:
          'A higher error-correction level helps the scanner rebuild the symbol when some modules are damaged or dirty, which is useful on surfaces that will be handled or exposed. It makes the symbol denser, so pair it with a larger print size and a short payload.',
      },
      {
        question: 'How often should I check QR codes on coated paper?',
        answer:
          'Check codes that matter on a regular walk-through of the places where they live, and recheck after any change to stock, ink, placement, or cleaning routine. A quick scan test during a normal visit is usually enough to catch a code that is starting to fail.',
      },
    ]
  ),
  art(
    'qr-label-cost-on-uncoated-paper',
    'Cost of QR Labels on uncoated paper',
    'qr label cost on uncoated paper',
    'What drives the cost of QR labels on coated paper, how to read a quote, and how to cut costs without breaking scan rates.',
    'Printing & Sizing',
    '6 min read',
    '2027-02-05',
    `
Pricing QR labels on coated paper is less about the code and more about everything around it: the stock, the print method, the finishing, the quantity, and the handling the labels will need. Two quotes for the same-looking label can differ widely because they include different stock, different finishing, or different assumptions about how many labels you actually need. Understanding the pieces lets you compare quotes fairly and spot the places where money is being spent well and the places where it is being wasted.

### What drives the price of QR labels on coated paper

Coated paper brings its own cost profile. Coated stock sits in the middle of the price range, and coatings or lamination add a separate line to a quote. The print method matters too: a method that needs setup, plates, or specialist handling spreads that setup cost across the run, which is why short runs often cost more per label than long runs even when the label itself is identical. Finishing adds further lines, and protection, cutting to shape, and application all belong in the same comparison rather than being treated as afterthoughts.

The typical uses shape the budget. Coated Paper is used for product packaging, brochures, catalogues, and retail inserts. A label on a throwaway leaflet can be a short-life, low-cost print, while a label on equipment or signage needs to last and is worth pricing as a durable item. Before you ask for a quote, decide which of those you are buying. The cheapest label that fails early is not a bargain, and the most durable label on a disposable piece is money spent where nobody benefits.

### A simple way to break down a quote

Ask every supplier to quote the same job in the same pieces, so the numbers are comparable. A clear breakdown lists the stock, the print method, the finishing and protection, the cutting or shaping, the quantity, and any application or installation. If a quote arrives as a single lump sum, ask for the breakdown before you accept it, because a lump sum hides the exact place where two suppliers differ. Check the quantity carefully as well, since many quotes assume a round number that does not match your real need, and ordering too many labels is a quiet way to spend money on stock that will never be used.

Run the numbers with the [QR color pair tester](/qr-color-pair-tester) when you want a second view on quantities or costs before you commit. A calculator will not replace a supplier quote, but it helps you sanity-check whether a quote is in a sensible range and whether changing the quantity, the size, or the finish moves the total as much as you expect. Use that check to ask better questions, not to argue a supplier down to a price that cannot deliver a scannable label.

### Ways to lower the cost without hurting scan rates

The safest savings come from the job design rather than from cutting quality. Shorten the payload so the code needs less density and prints cleanly at a smaller size. Standardise on one or two sizes so setup and stock are shared across jobs. Order the quantity you will actually use, and plan reorders rather than stockpiling labels that may go out of date. Share artwork and templates across placements where the design allows it, so each new batch does not start from scratch.

Be cautious about the savings that look tempting and cost more later. Dropping protection on a label that will be handled or cleaned leads to reprints. Shrinking the code to fit a smaller, cheaper label leads to failed scans. Switching to a cheaper stock without testing leads to a batch that nobody can scan. Judge every saving by one question: will the label still scan reliably for its whole intended life? If the answer is uncertain, the saving is not real.

### Putting this into practice

Start with a single proof on the exact stock you plan to use, printed at the exact size you plan to ship. Scan it with two different phones in the lighting where it will live, and check that the destination page loads quickly on a mobile connection. Write down the stock, the print settings, the size, and the placement that worked, because that note becomes the starting point for the next batch. If anything feels slow or unclear, fix it before you print a full run, since reprints cost more than a short test.

### Common mistakes to avoid

The most expensive mistakes in QR label costing are invisible at order time. Ordering far more labels than you need, comparing lump-sum quotes that hide different assumptions, and skipping a proof to save a small fee all lead to reprints and wasted stock. On coated paper, the specific trap is paying for durability you do not need, or skipping durability you do need, because either error means buying the job twice. Get a breakdown, test a proof, and order the quantity you will actually use.

### Quick checklist

- Get an itemised quote: stock, print, finishing, cutting, quantity, application.
- Compare quotes on identical quantities and identical finishing.
- Order the quantity you will actually use, not a round number.
- Keep the payload short so the code prints cleanly at a smaller size.
- Test a proof on the real stock before approving the run.
- Judge every saving by whether the label still scans for its whole intended life.

### Related tools and guides

- Estimate the job with the [QR print cost calculator](/qr-print-cost-calculator) so material, finish, and quantity are priced as one job rather than guessed separately.
- Price the whole campaign with the [QR batch cost calculator](/qr-batch-cost-calculator), including design, print, placement, and tracking.
- Work out sheets and quantities with the [QR label count calculator](/qr-label-count-calculator) before you order stock.
- Test a colour pair with the [QR color pair tester](/qr-color-pair-tester) when the design brief calls for anything other than black on white.
- For multi-code jobs, the [bulk QR generator](/bulk-generator) builds a whole set in one pass.
- Match size to scan distance with the [QR size calculator](/qr-size-calculator) before you approve artwork.
- Add tracking parameters with the [UTM builder](/utm-builder) so scans can be traced back to each placement.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'What affects the cost of QR labels on coated paper most?',
        answer:
          'Quantity, stock, print method, finishing, and protection are usually the biggest factors. Setup costs spread across the run, which is why short runs often cost more per label than long runs for the same label. Ask for an itemised quote so you can see where the money goes.',
      },
      {
        question: 'Is it cheaper to print QR labels on coated paper myself?',
        answer:
          'It can be for small runs if you already have a suitable printer and stock, but specialist surfaces often need equipment or finishing that an office printer cannot provide. Compare the full cost, including proofs, waste, and reprints, against a supplier quote before you decide.',
      },
      {
        question: 'How can I avoid paying for labels I never use?',
        answer:
          'Order the quantity you will actually use and plan reorders rather than stockpiling. Labels can go out of date when the destination changes, so a smaller, fresher order often costs less overall than a large order that sits in a drawer.',
      },
    ]
  ),
  art(
    'mistakes-printing-qr-codes-on-uncoated-paper',
    'Common Mistakes Printing QR Codes on Uncoated Paper',
    'mistakes printing qr codes on uncoated paper',
    'The most common mistakes when printing QR codes on coated paper, why each one breaks scanning, and how to catch them before a full run.',
    'Printing & Sizing',
    '7 min read',
    '2027-02-05',
    `
Most QR codes that fail on coated paper do not fail because the technology is unreliable. They fail because of a small, avoidable decision made during design, printing, or placement. The good news is that the same handful of mistakes shows up again and again, which means a short checklist catches nearly all of them. This guide walks through the mistakes that matter most on coated paper, explains why each one breaks scanning, and shows how to avoid it before the job goes to print.

### Mistake 1: Printing the code too small for the surface

Coated paper has a smooth, sealed surface that keeps ink sitting on top of the sheet instead of soaking in, and that texture sets a floor on how small the code can be. A code that scans on smooth white paper can fail on a textured surface at the same size, because texture softens module edges and steals contrast. The fix is simple: print the code larger than you think you need, keep the payload short so modules stay large, and test the proof at the real viewing distance. Size is the cheapest insurance in QR printing, and shrinking a code to fit a layout is the most common way to break it.

### Mistake 2: Losing contrast against the background

Contrast is what lets a camera separate dark modules from light ones, and coated paper makes it harder to hold. Because ink dries on the surface rather than being absorbed, smudging before the sheet is fully dry is the main risk, and a glossy finish can throw glare back at a phone camera. The fix is to keep the code dark on a light background, test any colour pair before printing, and consider a white backing patch or a larger code when the background is dark or busy. A beautiful code that a camera cannot read is not a design success. If the design brief demands colour, verify the pair on a proof rather than trusting how it looks on screen.

### Mistake 3: Crowding or covering the quiet zone

The quiet zone is the clear margin around the symbol that lets a scanner find the code and work out where it starts and ends. Text, borders, logos, and nearby graphics that creep into that margin cause failures that look random but are entirely predictable. The fix is to leave clear space on all four sides and to check the proof for anything that touches the symbol. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, so keep all three corners clear.

### Mistake 4: Skipping the proof on the real stock

A proof on office paper does not prove anything about coated paper. The ink, the drying, the texture, and the finish all behave differently on the real stock, and those differences are exactly what breaks a code. The fix is to print one proof on the real stock, with the real printer and the real settings, and scan it with two different phones in the real lighting. Confirm the size with the [QR ink coverage estimator](/qr-ink-coverage-estimator) if you want a second check. A proof takes minutes and saves the cost of a full reprint.

### Mistake 5: Placing the code where it cannot be scanned

Placement mistakes are easy to miss because the code looks fine on screen. Codes behind glare, codes on curved surfaces, codes mounted too high or too low, and codes in dim corners all fail in the real world. The fix is to place the code where people can stand comfortably, hold a phone steady, and see the code in good light. Walk the placement yourself with a phone before you approve the job, and move the code if the spot forces an awkward angle or a reflection.

### How to catch mistakes before a full run

Build a short proof routine and use it every time. Print one proof on the real stock, scan it with two different phones, check the destination page on a mobile connection, and inspect the quiet zone, the contrast, and the corners with fresh eyes. Note anything that failed and fix it before the run. A routine that catches one bad batch pays for itself many times over, and it turns printing from a gamble into a repeatable process.

### Putting this into practice

Start with a single proof on the exact stock you plan to use, printed at the exact size you plan to ship. Scan it with two different phones in the lighting where it will live, and check that the destination page loads quickly on a mobile connection. Write down the stock, the print settings, the size, and the placement that worked, because that note becomes the starting point for the next batch. If anything feels slow or unclear, fix it before you print a full run, since reprints cost more than a short test.

### Common mistakes to avoid

If you only fix three things on coated paper, fix these: print the code larger than the minimum, protect the contrast and the quiet zone, and always proof on the real stock. Those three habits prevent most failures, including the ones that look mysterious when they appear on a finished batch. The remaining mistakes are usually about placement and protection, and both are caught by walking the real placement with a phone before you approve the job.

### Quick checklist

- Print the code larger than the minimum for the surface texture.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Keep all three corner finder patterns clear.
- Print a proof on the real stock and scan it with two phones.
- Walk the real placement with a phone before approving the run.

### Related tools and guides

- Work through the [QR print proof checklist](/qr-print-proof-checklist) on a proof copy and sign off each check before the full run.
- Test your colour pair with the [QR contrast checker](/qr-contrast-checker) before you print, because contrast problems are cheap to fix on screen and costly to fix on paper.
- Confirm the margin with the [QR quiet zone calculator](/qr-quiet-zone-calculator) so text and borders never crowd the symbol.
- Estimate ink use with the [QR ink coverage estimator](/qr-ink-coverage-estimator) when a dense code or a dark background will push coverage up.
- Test every proof with the [QR scanner](/qr-scanner) on more than one phone.
- Run printed proofs through the [printed QR tester](/printed-qr-tester) so problems show up before the full run.
- The [QR placement guide](/qr-placement-guide) covers height, lighting, and viewing angle for real-world placement.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'Why does a QR code on coated paper look fine but not scan?',
        answer:
          'The usual causes are low contrast, a crowded quiet zone, soft module edges, or glare that the eye ignores but a camera cannot. Check the proof for each of those in turn, and scan it in the lighting where it will live rather than under ideal conditions.',
      },
      {
        question: 'Does the quiet zone really matter on coated paper?',
        answer:
          'Yes. The quiet zone is the clear margin that lets a scanner find the symbol and work out where it starts and ends. Text, borders, or graphics that crowd the margin cause failures that look random but are entirely predictable, so keep all four sides clear.',
      },
      {
        question: 'Should I cover part of a QR code with a logo on coated paper?',
        answer:
          'Avoid covering any part of the symbol, and never cover a corner finder pattern. A logo placed over modules can break detection, and the risk is higher on textured surfaces where the code already has less margin for error. Keep branding beside the code, not on top of it.',
      },
    ]
  ),
  art(
    'how-to-print-qr-codes-on-kraft-paper',
    'How to Print QR Codes on Kraft Paper',
    'how to print qr codes on kraft paper',
    'A practical guide to printing scannable QR codes on kraft paper, covering print methods, sizing, proofing, and placement.',
    'Printing & Sizing',
    '5 min read',
    '2027-02-06',
    `
Printing a QR code on kraft paper is straightforward once you respect what the surface does to ink and light. The code itself is the same pattern of dark and light modules that scanners read everywhere else. What changes is how that pattern is laid down, how sharply it holds its edges, and how easily a phone camera can separate the dark modules from the background. Get those three things right and the code scans as reliably as one printed on plain office paper.

### What makes kraft paper different for QR printing

Kraft paper has a brown, fibrous surface with a visible grain and a much darker background than white stock. The brown background lowers the contrast between the code and the page, so ink choice and code size matter more than they do on white paper. That behaviour shapes every decision that follows, from the print method you choose to the size you print at and the way you test the finished piece. A surface that looks fine for text or a logo can still be a poor surface for a QR code, because scanners need crisp module edges and a clear gap between dark and light. Text stays readable when it softens a little. A QR code loses scans when its modules soften, merge, or drop below the contrast a camera needs.

The typical uses tell you what is at stake. Kraft Paper is used for shipping bags, product tags, wrapping, and eco-styled packaging. In most of those jobs the code is not decorative. It carries a customer to a menu, a manual, a tracking page, or a payment flow, and a failed scan is a lost interaction. Treat the code as a functional part of the piece, not as a graphic to squeeze into leftover space, and give it the same care you would give any other working part.

### Choose the right print method and ink

Inkjet and laser printing work for short runs, while flexo and screen printing suit packaging volumes. A dense black ink is worth specifying. If you are unsure which route fits your job, ask the printer two questions: has this stock and ink combination produced scannable QR codes before, and can they show you a sample on the same stock? A printer who can answer both questions with a physical sample is worth more than any specification sheet. When you compare options, favour the method that gives the sharpest module edges and the most stable contrast on this surface, even if it is not the cheapest per sheet.

Keep the payload short. A short destination link produces a code with fewer, larger modules, and larger modules survive ink spread, texture, and minor wear far better than small ones. If the destination is long, shorten it with your own domain before you generate the code, and keep the code itself free of anything that does not need to be there. Every extra character in the payload makes the symbol denser, and density is the enemy of reliable scanning on a difficult surface.

### Step-by-step: printing a scannable code on kraft paper

1. Decide what the code should do, and write the destination as a short link on a domain you control.
2. Generate the code at a high resolution and export it in the format your printer asks for, keeping the symbol as a clean vector or high-resolution image rather than a screenshot.
3. Choose a code size that suits the viewing distance. A code read at arm's length can be small, while a code read across a room needs to be much larger. Confirm the size with the [QR curved surface calculator](/qr-curved-surface-calculator) if you want a second check on the numbers.
4. Place the code where it will be seen, lit, and reachable, with a clear quiet zone on all four sides and no text, border, or graphic crowding the symbol.
5. Print a single proof on the real stock, using the real printer and the real settings, and let it dry or cure exactly as the full run will.
6. Scan the proof with two different phones, in the lighting the finished piece will live in, and check the destination page on a mobile connection.
7. Only after the proof scans cleanly should you approve the full run, and keep the proof as the reference for the batch.

### Common mistakes to avoid

The most common failure on kraft paper is treating it like plain paper. The usual culprits are codes printed too small for the surface texture, contrast lost to the background colour, ink that smudges or feathers, and text or borders crowding the quiet zone. Covering a corner finder pattern with a logo or a sticker breaks detection entirely, and a code placed behind glare or on a curved surface fails even when the print is perfect. Review each of these points on a proof copy, and treat any failure as a reason to adjust the design rather than a reason to blame the scanner.

### Putting this into practice

Start with a single proof on the exact stock you plan to use, printed at the exact size you plan to ship. Scan it with two different phones in the lighting where it will live, and check that the destination page loads quickly on a mobile connection. Write down the stock, the print settings, the size, and the placement that worked, because that note becomes the starting point for the next batch. If anything feels slow or unclear, fix it before you print a full run, since reprints cost more than a short test.

### Quick checklist

- Keep the payload short so modules stay large.
- Keep dark modules on a light background with strong contrast.
- Leave a clear quiet zone on all four sides of the symbol.
- Print a proof on the real stock before approving the run.
- Test the printed code at the real viewing distance and lighting.
- Confirm the destination page loads fast on a phone.

### Related tools and guides

- Use the [QR DPI calculator](/qr-dpi-calculator) to work out the resolution and pixel dimensions your artwork needs at the size you plan to print.
- Plan the layout with the [QR print sheet planner](/qr-print-sheet-planner) so codes, margins, and cut guides land where you expect on each sheet.
- Check the planned size with the [QR minimum size checker](/qr-minimum-size-checker) before you commit to a print run.
- For curved surfaces, the [QR curved surface calculator](/qr-curved-surface-calculator) estimates the largest size that stays scannable.
- Match size to scan distance with the [QR size calculator](/qr-size-calculator) before you approve artwork.
- Run printed proofs through the [printed QR tester](/printed-qr-tester) so problems show up before the full run.
- The [QR placement guide](/qr-placement-guide) covers height, lighting, and viewing angle for real-world placement.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'What printer do I need for QR codes on kraft paper?',
        answer:
          'It depends on the job size and the finish you need. Inkjet and laser printing work for short runs, while flexo and screen printing suit packaging volumes. A dense black ink is worth specifying. For a short run, ask a local printer for a sample on the same stock before you commit, and check the proof by scanning it with two different phones.',
      },
      {
        question: 'How large should a QR code be on kraft paper?',
        answer:
          'There is no single size that fits every job, because viewing distance, lighting, and surface texture all matter. Print the code larger than the smallest size that scans on a fresh proof, keep the payload short so modules stay large, and test at the real viewing distance before you approve the run.',
      },
      {
        question: 'Can I print QR codes on kraft paper with a normal office printer?',
        answer:
          'Sometimes, but it depends on the stock and the finish. Standard office printers handle paper stocks well, while film, metal, and specialist surfaces usually need a printer or a marking method matched to the material. When in doubt, test one sheet or ask a printer who has handled the same stock before.',
      },
    ]
  ),
  art(
    'qr-code-durability-on-kraft-paper',
    'Durability of QR Codes on kraft paper',
    'qr code durability on kraft paper',
    'How QR codes on kraft paper wear over time, and the design, protection, and placement choices that keep them scanning.',
    'Printing & Sizing',
    '6 min read',
    '2027-02-06',
    `
A QR code that scans on the day it is printed has only passed the first test. The harder question is whether it still scans after weeks or months of handling, sunlight, cleaning, and weather. Durability on kraft paper depends less on the code itself and more on how the printed symbol holds up against the specific wear that this surface invites. Plan for that wear from the start and the code keeps working long after a quick print would have faded, peeled, or blurred.

### What wears a code down on kraft paper

Kraft paper faces low contrast against the brown background, fibre texture breaking up module edges, and moisture weakening the sheet. Each of those slowly attacks a different part of the symbol. Fading lowers contrast until the camera can no longer separate dark modules from light ones. Abrasion wears away module edges. Moisture softens the surface or lifts the print. Dirt and grime fill in light modules and blur the pattern. None of these failures usually happens all at once. A code gets a little harder to scan, then a little harder again, until one day a customer holds up a phone and nothing happens.

The typical uses show why this matters. Kraft Paper is used for shipping bags, product tags, wrapping, and eco-styled packaging. Many of those pieces are expected to keep working for a long time, often without anyone checking them. A menu that stops scanning is an annoyance. A safety sign or an asset tag that stops scanning can block a task entirely. Match the durability of the code to the life the piece is expected to have, and be honest about whether a short-life print is acceptable for a long-life job.

### Design choices that extend the life of the code

Start with size. A larger code has larger modules, and larger modules tolerate more wear before they become unreadable. If the piece will live somewhere rough, print the code larger than the minimum that scans on day one, because the extra size is a buffer against everything that follows. Keep the payload short for the same reason: fewer modules mean larger modules at any given size, and larger modules survive longer.

Choose strong contrast and a higher error-correction level. Contrast gives the camera a clear signal even as the print ages, and error correction lets the scanner rebuild the symbol when some modules are damaged or dirty. Check the planned colour pair with the [QR batch validator](/qr-batch-validator) if the design brief calls for anything beyond black on white. Neither choice makes a code indestructible, but together they buy a meaningful margin against the wear that real life delivers.

### Protection: laminate, overprint, and placement

Protection is often cheaper than reprinting. A laminate or protective overprint shields the symbol from abrasion, moisture, and cleaning, and it keeps dirt from settling into the print. Placement protects too. A code mounted where it avoids direct sun, standing water, and constant rubbing will outlast an identical code mounted in the worst spot on the same surface. When you can, choose a sheltered position that still gets the light and viewing angle a scanner needs, rather than the most exposed position available.

Think about how the piece will be cleaned. A code that sits where it will be wiped, scrubbed, or pressure-washed needs a protection layer rated for that cleaning, and a code that will be handled daily needs a surface that resists skin oils and friction. If you cannot control cleaning, pick a marking method that survives it, and write the cleaning guidance into the handover notes so the next person does not undo your work with the wrong cloth or chemical.

### Test durability before you commit

Do not trust a fresh proof. Make a sample on the real stock, then subject it to a realistic version of its future life: leave it in sunlight, wipe it, handle it, and expose it to the moisture or cleaning it will actually meet. Scan it again after each round, and note when it starts to struggle. That test tells you whether the design, the protection, and the placement are good enough, and it costs far less than discovering the answer after a full production run has been installed.

### Putting this into practice

Start with a single proof on the exact stock you plan to use, printed at the exact size you plan to ship. Scan it with two different phones in the lighting where it will live, and check that the destination page loads quickly on a mobile connection. Write down the stock, the print settings, the size, and the placement that worked, because that note becomes the starting point for the next batch. If anything feels slow or unclear, fix it before you print a full run, since reprints cost more than a short test.

### Common mistakes to avoid

The most common durability mistake on kraft paper is assuming a code that scans on day one will scan for the life of the piece. Other frequent failures are skipping protection to save a small amount per piece, placing the code in direct sun or in the path of cleaning, and printing at the smallest size that works when new. Treat durability as a design input from the start, not as something to check after the job is finished, and retest ageing samples whenever the stock, the ink, or the placement changes.

### Quick checklist

- Print the code larger than the day-one minimum to build in a wear buffer.
- Keep the payload short so modules stay large.
- Use strong contrast and a higher error-correction level.
- Add protection where the code will be handled, cleaned, or exposed.
- Place the code away from direct sun, standing water, and constant rubbing.
- Age-test a sample under realistic conditions before the full run.

### Related tools and guides

- Score outdoor exposure with the [QR fade risk checker](/qr-fade-risk-checker) and see which protections are worth adding.
- Work through the [QR print proof checklist](/qr-print-proof-checklist) on a proof copy and sign off each check before the full run.
- Test your colour pair with the [QR contrast checker](/qr-contrast-checker) before you print, because contrast problems are cheap to fix on screen and costly to fix on paper.
- Validate a whole set of destinations with the [QR batch validator](/qr-batch-validator) before any of them go to print.
- Test every proof with the [QR scanner](/qr-scanner) on more than one phone.
- Run printed proofs through the [printed QR tester](/printed-qr-tester) so problems show up before the full run.
- Match size to scan distance with the [QR size calculator](/qr-size-calculator) before you approve artwork.
- The [blog](/blog) collects more guides on sizing, printing, security, and payments for QR codes.
`,
    [
      {
        question: 'Will sunlight damage a QR code on kraft paper?',
        answer:
          'Sunlight fades many inks and can weaken some surfaces over time, so an exposed code will usually age faster than a sheltered one. Protection and placement are the main defences: keep the code out of direct sun where you can, and add a protective layer when exposure is unavoidable.',
      },
      {
        question: 'Should I use a higher error-correction level for kraft paper?',
        answer:
          'A higher error-correction level helps the scanner rebuild the symbol when some modules are damaged or dirty, which is useful on surfaces that will be handled or exposed. It makes the symbol denser, so pair it with a larger print size and a short payload.',
      },
      {
        question: 'How often should I check QR codes on kraft paper?',
        answer:
          'Check codes that matter on a regular walk-through of the places where they live, and recheck after any change to stock, ink, placement, or cleaning routine. A quick scan test during a normal visit is usually enough to catch a code that is starting to fail.',
      },
    ]
  ),
];
