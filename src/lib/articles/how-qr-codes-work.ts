/**
 * how-qr-codes-work.ts — lazy-loaded body for the 10,000-word pilot guide.
 *
 * Metadata remains in articles-seed.ts to preserve corpus order. This
 * module is dynamically imported by long-form-articles.ts only for the
 * article page; offline full-corpus tooling imports it through
 * articles-full.ts.
 */

export const howQrCodesWorkContent = `### 1. The short answer: a QR code is printed data, not a tiny website

A QR code is best understood as printed data. The familiar black-and-white square does not contain a miniature web page, run software, or reach out to the internet by itself. It carries a payload: a short piece of information such as a web address, plain text, contact details, Wi-Fi joining information, or an identifier used by another system. Everything that happens after a scan is done by the phone, scanner, browser, or application that reads that payload.

The chain has six stages. First, someone chooses the payload. Second, an encoder converts it into a pattern of dark and light modules, adding the structure and error-correction information the QR format requires. Third, that pattern is printed, displayed, engraved, or otherwise reproduced. Fourth, a camera samples the image and a decoder works out where the symbol is, how it is oriented, and which modules are dark or light. Fifth, the decoder reconstructs the original payload, using error correction when some modules were misread or damaged. Sixth, the receiving application decides what to do: open a link, offer to join a network, save a contact, display text, or pass an identifier to a payment or ticketing system.

Consider a restaurant table card whose payload is the menu page address. The encoder turns it into modules, the printer reproduces them, a diner's camera samples the card, the phone recovers the address, and the browser requests the page. New menu content can appear at the same address without changing the card, but if the address changes, the old card still contains the old one.

That last distinction explains many surprises. A static QR code cannot update itself after printing, because the payload is fixed in the modules. It also cannot count scans, identify the person holding the phone, or report a location. If a business changes the destination after printing, the printed symbol must point to an address whose destination can be changed elsewhere, or the code must be replaced. Likewise, if scan counts exist, they come from a server, application, or service involved after decoding, not from ink on paper. Our comparison of [static and dynamic QR codes](/blog/static-vs-dynamic-qr-codes) explores that service layer in more detail.

This guide helps anyone who creates, prints, checks, or troubleshoots QR codes, from shop owners and designers to teachers, event organisers, and developers. Read it in order for the full model, or dip into the anatomy and capacity sections when choosing content and size. If you only need a link code, the [URL QR code generator](/url-qr-code-generator) applies the same principles for you.

The central rule is simple: shorter payloads usually make simpler symbols, and simpler symbols scan more reliably. Most failures come from too much data in too small an area, a cropped margin, weak contrast, distortion, or expecting the symbol to provide a service that belongs to a website or application.

### 2. What a QR code is—and what it is not

QR stands for Quick Response. The format was developed in Japan by Masahiro Hara and colleagues at DENSO, the company now represented in this field by DENSO WAVE, and was announced in 1994. Its first job was practical rather than fashionable: tracking automotive parts during manufacturing. Ordinary barcodes were awkward where production needed more information in less space, faster reading, and kanji support. A two-dimensional symbol stores information across width and height, while its corner patterns help a scanner find it quickly. DENSO WAVE recounts that history in its [QR Code 30th anniversary history](https://www.denso-wave.com/en/system/qr/qr30th/).

The design then moved from a company invention into shared standards. DENSO WAVE lists AIM International standardisation in 1997, Japanese Industrial Standards in 1999, and ISO/IEC 18004 in 2000. A QR code is therefore a defined symbology, not merely a roughly square picture: shared rules govern encoding, module arrangement, error correction, and decoding. The current published international standard is the fourth edition, [ISO/IEC 18004:2024](https://webstore.iec.ch/en/publication/99495). Generators and scanners from different organisations interoperate by following that specification.

QR Code is a registered trademark of DENSO WAVE INCORPORATED in Japan and other countries, although qr code is also used generically. This guide follows common usage. The trademark does not mean every standard symbol needs a licence; product claims and logos are separate questions.

#### Three layers that are often confused

It helps to separate three layers. The first is the symbology: the QR format itself, including module placement, encoding modes, and error correction. The second is the payload and its application convention: for example, whether the decoded text is a URL, a telephone number, a calendar entry, or a structured contact card, and whether the receiving application recognises that structure. The third is any resolver or service behind the payload. A dynamic-code service, short-link provider, payment network, ticketing platform, or analytics dashboard belongs to this third layer.

Confusing those layers leads to faulty promises. The symbology can deliver a web address, but cannot guarantee the site is safe, available, or private. A resolver can redirect and record requests only because the payload points to it; the printed modules remain unchanged. When something fails, ask which layer failed: unreadable symbol, unsupported payload, or faulty destination service. Each points to a different fix.

### 3. Anatomy of the square

Every QR symbol is a grid of modules, the smallest dark or light square units. They are not pixels: one module may use many printer dots or screen pixels. What matters is a regular grid in which each module can be sampled as one value. Uneven stretching, blur, or coarse reproduction can make the decoder assign wrong values.

Three large finder patterns, like nested squares, occupy the top-left, top-right, and bottom-left corners. Their proportions let a scanner locate the symbol and establish orientation; the missing fourth corner shows which way is up, so rotated codes can be read. A one-module light separator isolates each finder from nearby data. Cropping a finder is especially serious: the decoder may never establish the grid, even if most data remains visible.

Timing patterns run between the finder patterns along the sixth row and column, alternating dark and light. They help determine module size and coordinates. Alignment patterns are smaller nested squares in larger symbols; Version 1 has none, higher versions have one or more. They help correct perspective and distortion from angled cameras or curved packaging, becoming more valuable as symbols grow denser.

The quiet zone is a blank margin four modules wide on each side. It is not spare space for a border or text: it separates the symbol from its surroundings so the decoder can find the edges. A code at a label edge, over a photograph, or against a coloured frame may fail although every module is present. Always include this margin in the footprint.

Some modules describe the symbol rather than the payload. Format information around the finder patterns identifies the error-correction level and mask pattern, and is repeated against local damage. From Version 7, version information areas state the version. The dark module is one always-dark module in a defined position near the bottom-left finder, part of the standard layout. The encoding region holds payload data, error-correction codewords, and padding, arranged by specification rather than as a left-to-right picture of the text.

Decoration must respect that arrangement. A central logo may be tolerated if error correction can reconstruct covered data, but covering finder, timing, format, or alignment structures can prevent decoding. Where damage falls matters as much as how much area it covers.

| Part | Job | What goes wrong if damaged or cropped |
| --- | --- | --- |
| Modules | Carry the dark and light values sampled by the decoder | Blur, glare, or uneven scaling turns values into guesses |
| Finder patterns and separators | Locate the symbol and establish orientation | The scanner may not find the grid at all |
| Timing patterns | Establish module coordinates across the symbol | Sampling positions drift, especially in dense symbols |
| Alignment patterns | Correct perspective and surface distortion | Angled or curved codes become harder to map |
| Quiet zone | Separates the symbol from surrounding artwork | Edges merge with borders, text, or photographs |
| Format and version areas | Tell the decoder how the symbol is configured | The decoder may reject or misinterpret the data |
| Dark module | Provides a fixed reference in the standard layout | Layout checks and orientation cues are disturbed |
| Encoding region | Holds payload data and error correction | Payload recovery depends on the correction level and damage pattern |

#### Why redundancy is placed where it is

The symbol spends many modules on finding, measuring, and describing itself before any payload is recovered. That overhead is deliberate: a scanner receives a photograph that may be rotated, tilted, shadowed, or surrounded by artwork, not a tidy file. Finder, timing, alignment, format, and version structures provide reference points for rebuilding the grid. Error correction handles wrongly sampled or lost data modules. Structural and data damage are not interchangeable, so a small scratch through a finder can matter more than a larger mark on the encoding region.

#### Reading the anatomy in practice

Check that the quiet zone is blank, finders are intact, the symbol is not stretched, and no fold, seam, or reflection crosses a critical area. Test the finished object, not just the source file: print, material, lighting, and camera are part of the system.

### 4. Versions, module count, and capacity

QR symbols come in 40 versions. Here, version means size, not a software release. Version 1 has 21 modules on each side. Every higher version adds four modules per side, so the side length is 4V + 17, where V is the version number. Version 40 therefore has 177 modules per side. DENSO WAVE gives the same range and explains that capacity depends on the amount of data, character type, and error-correction level in its [version and capacity guide](https://www.qrcode.com/en/about/version.html).

The quiet zone adds eight modules to total width and height: Version 1 occupies a 29-module footprint, Version 10 a 65-module footprint, and Version 40 a 185-module footprint. A size quoted without saying whether the quiet zone is included is dangerously ambiguous.

Capacity depends on version, error-correction level, and encoding mode. Numeric mode is efficient for digits; alphanumeric mode covers digits, capitals, space, and few symbols; byte mode handles lowercase, most URLs, and UTF-8 text; kanji mode serves a defined Japanese character set. Encoders may switch modes within a payload, so the whole string matters, not just character count.

The table below uses byte mode at error-correction level M, a useful middle setting for comparison. It is not a promise that every string of that many visible characters fits: in UTF-8, many accented characters take two bytes, many other scripts take three, and emoji commonly take four.

| Version | Modules per side | Footprint with quiet zone | Byte capacity at level M |
| ---: | ---: | ---: | ---: |
| 1 | 21 | 29 | 14 bytes |
| 2 | 25 | 33 | 26 bytes |
| 5 | 37 | 45 | 84 bytes |
| 10 | 57 | 65 | 213 bytes |
| 20 | 97 | 105 | 666 bytes |
| 40 | 177 | 185 | 2,331 bytes |

At the absolute ceiling, Version 40 at level L holds 7,089 numeric digits, 4,296 alphanumeric characters, 2,953 bytes, or 1,817 kanji characters. Those figures describe the largest symbol with the least error correction, not a sensible design target for a poster or label. DENSO WAVE's worked example makes the mode effect clear: 100 numeric digits at level M fit in Version 3, a 29 by 29 module symbol. One hundred bytes of ordinary lowercase text would need a larger version because byte mode spends more capacity on each character.

#### A worked module-size calculation

Suppose a Version 10 code is printed so that the symbol itself, excluding the quiet zone, is 57 millimetres wide. It has 57 modules per side, so each module is exactly 1 millimetre wide. Add four modules of quiet zone on each side and the total footprint is 65 millimetres. If the label allows only 57 millimetres in total, including the quiet zone, the calculation changes: divide 57 millimetres by the 65-module footprint, giving modules of about 0.877 millimetres. The same artwork described as 57 millimetres wide can therefore mean two different physical codes. Our [QR size calculator](/qr-size-calculator) and guide to [QR code sizes for printing](/blog/qr-code-sizes-for-printing) help keep that distinction visible.

Maximum capacity is a poor target. Denser symbols need larger size, better printing, and cleaner conditions; lowest error correction leaves less recovery from dirt, glare, or folds; long payloads are harder to inspect and may freeze tracking parameters into print. A short address to maintained content is usually easier to correct. Use the [QR data capacity calculator](/qr-data-capacity-calculator) before artwork is fixed, and browse the [blog](/blog) for related guidance.

Choose a version by working backwards from the scanning situation: available size including the quiet zone, scanning distance, and surface condition after weeks of use. Shorten the payload until the symbol is comfortably sparse for that setting, not merely capable of fitting. Test with the oldest phone, poorest light, and least careful angle you reasonably expect, using the finished object.

The practical aim is not to prove that a payload can fit. It is to choose the smallest, clearest symbol that carries the right payload, with enough margin and error correction for the place where people will actually scan it.

### 5. How text becomes bits: encoding modes and character sets

An encoder first turns the payload into bits, and those choices decide which version, meaning grid size, can hold it. The central idea is packing: text using a small character set needs fewer bits per character.

#### Four main packing modes

Numeric mode is the tightest. It handles only the digits 0 to 9, taken three at a time as a number from 000 to 999, which fits in 10 bits. A leftover pair takes 7 bits and a single digit takes 4. So 123456789 needs 30 packed bits, instead of 72 bits at one byte per digit. Spaces and punctuation cannot appear inside a numeric stretch.

Alphanumeric mode covers 45 characters: digits, capital letters A to Z, a space, and the symbols dollar, percent, asterisk, plus, hyphen, full stop, slash, and colon. Characters are paired; each has a value from 0 to 44, and a pair is stored as 45 times the first value plus the second, a number below 2,025 that fits in 11 bits. A leftover character takes 6 bits. HELLO WORLD therefore costs five pairs plus one single, 61 bits, instead of 88. Lowercase letters are absent, which explains many capacity surprises.

Byte mode is the general-purpose option: each byte takes 8 bits. Plain English is normally one byte per character. In UTF-8 many other characters take two to four bytes, each costing 8 bits, so an emoji or non-Latin character is far more expensive than an ASCII letter.

Kanji mode serves specific Japanese kanji in Shift JIS, storing each in 13 bits instead of 16. Most general generators never use it.

#### Segment headers and mixed segmentation

Text can be split into segments using different modes, but each segment begins with a header: a 4-bit mode indicator plus a character-count field whose width depends on version group. In byte mode the count is of bytes.

| Mode | Versions 1 to 9 | Versions 10 to 26 | Versions 27 to 40 |
| --- | ---: | ---: | ---: |
| Numeric | 10 bits | 12 bits | 14 bits |
| Alphanumeric | 9 bits | 11 bits | 13 bits |
| Byte | 8 bits | 16 bits | 16 bits |
| Kanji | 8 bits | 10 bits | 12 bits |

Splitting therefore trades packed-data savings against extra headers. Consider ID:123456789012 in a small symbol. Entirely in alphanumeric mode, its 15 characters cost seven pairs and one single, 83 bits, plus a 13-bit header: 96 bits. Split into ID: in alphanumeric mode and the 12 digits in numeric mode, the cost is 17 plus 13 bits for the first segment and 40 plus 14 for the second: 84 bits. The split saves 12 bits despite the extra header. A good encoder searches for low-cost segmentation; a poor one uses byte mode throughout and makes a denser symbol. The [QR data capacity calculator](/qr-data-capacity-calculator) shows how such choices change the version a payload needs.

A terminator of up to four zero bits is then added as capacity allows, zero bits pad to a whole number of bytes, and alternating pad bytes, EC and 11 in hexadecimal, fill the remaining capacity. The decoder knows where real segments end.

#### Bytes are not characters: ISO-8859-1, UTF-8, and ECI

Bytes become characters only when the decoder agrees on a character set. The traditional default is ISO-8859-1, or Latin-1. Modern generators usually encode UTF-8, which covers essentially every writing system. Read as Latin-1, UTF-8 bytes for an accented letter become two wrong characters.

Many decoders guess, for example by checking for valid UTF-8, so unlabelled UTF-8 usually scans correctly. But guessing varies between phones, apps, and hardware. Test diacritics and non-Latin text on the audience's devices.

The formal solution is ECI, Extended Channel Interpretation, a segment declaring the character set, with a designated assignment number for UTF-8. It removes guesswork where supported, but some decoders ignore it. Encoders weigh correctness against compatibility; testing decides.

#### Structured append and FNC1, briefly

Structured append splits one message across as many as 16 symbols, each stating its sequence position and carrying a parity value from the whole message for reassembly checks. Phone cameras rarely support it. FNC1 marks structured data, notably GS1 barcoding, signalling application-identifier rules and separating variable-length fields. Links and contact cards do not need it.

#### Why uppercase or a shorter URL can shrink the code

These rules explain a practical trick. An address using only alphanumeric-set characters, meaning capitals rather than lowercase, packs at roughly five and a half bits per character instead of eight. The scheme and domain of a URL are case-insensitive, so writing them in capitals may fit the address into a smaller version with larger, easier modules. But the path and query can be case-sensitive, so capitalising them may break the link. Readability and trust also matter: capitals are harder to check, and a shortened redirect hides the destination. A denser code showing an honest address is often better. The same economy applies to the [URL QR code generator](/url-qr-code-generator), the [Wi-Fi QR code generator](/wifi-qr-code-generator), and the [vCard QR code generator](/vcard-qr-code-generator): every extra field costs bits, so include what the recipient needs and omit decorative extras.

A short worked example shows the size of the effect. HTTPS://EXAMPLE.COM has 19 characters, all within the alphanumeric set, so it costs nine pairs and one single, 105 bits, plus a 13-bit header in a small symbol: 118 bits. The lowercase version cannot use alphanumeric mode, so in byte mode it costs 19 times 8, or 152 bits, plus a 12-bit header: 164 bits. The capitalised form saves 46 bits, often enough to drop a version. Underscores and question marks are outside the alphanumeric set, so mixed segmentation decides real savings.

### 6. Error correction: how damage is repaired

QR codes survive scratches and partial covering because parity information calculated from the data lets a decoder reconstruct what was read wrongly or not at all. The claim that a code survives a fixed percentage of area loss is a misleading simplification.

#### Codewords and Reed-Solomon correction

The bit stream is divided into codewords of one byte, or 8 bits, each. Parity is computed over these codewords with Reed-Solomon codes, the family also used in optical discs and deep-space communications. The arithmetic works in a finite field, GF(256), treating data codewords as polynomial coefficients and choosing parity so the full set satisfies strict relationships. Broken relationships let the decoder solve for original values.

The key distinction is between errors and erasures. An error is a codeword read as the wrong value at an unknown position. An erasure is a codeword known to be missing or unreliable, so only its value must be found. Knowing where damage is makes repair about twice as efficient. With R parity codewords in a block, e errors and s erasures can be corrected provided 2e plus s does not exceed R: each error spends budget on locating and fixing, each erasure only on fixing.

Suppose a block has 20 parity codewords. It can correct up to 10 unknown-location errors, or up to 20 known erasures, or a mixture such as 6 errors and 8 erasures, since 12 plus 8 equals 20. One damaged codeword beyond the budget and the block fails. Correction is all-or-nothing: the decoder recovers the exact original data or reports failure, never a best guess.

#### Blocks and interleaving

Larger symbols split data into blocks, calculate parity per block, then interleave codewords, first from each block, then second, and so on, parity afterwards. Real damage is localised: a stain would overwhelm one block whose codewords sat together, but spread across blocks it damages a few codewords in each, within budget.

Where do erasures come from in practice? A decoder may mark modules it sampled with low confidence, for instance under glare or at a torn edge, and pass their codewords to correction as known-unreliable rather than guessing values. Not every decoder does this, and ordinary damage is usually treated as errors. The distinction still matters for design: deliberately covering part of a code with a logo creates unknown wrong values, not tidy erasures, so the stricter error budget is the safer assumption. The centre of the symbol is not automatically safe either, since alignment patterns and interleaved blocks pass through it.

#### Levels L, M, Q, and H

Every code is generated at one of four levels. Higher levels devote more of the symbol to parity, so the same payload needs a larger version, or a given version holds less data.

| Level | Approximate codewords restorable | Typical use |
| --- | ---: | --- |
| L | 7 percent | Clean screens, large print, maximum capacity |
| M | 15 percent | General print and packaging |
| Q | 25 percent | Public signage, roughly handled labels |
| H | 30 percent | Harsh settings, carefully placed small logos |

Those percentages describe codewords restorable under favourable conditions, not guaranteed area or logo coverage. A logo covering a fifth of the surface might destroy far more than a fifth of one block, or cover a finder pattern, timing pattern, or format information, which parity cannot rebuild because they are not protected data. Thinly spread damage, by contrast, may repair even when it looks dramatic. Placement matters as much as quantity, which the [error correction simulator](/error-correction-simulator) demonstrates better than any single percentage.

Level H repairs most, but at fixed print size it forces smaller modules, harder to resolve at distance or in poor light. A large level M code may scan better indoors than a small level H one. Raise the level for outdoor, handled, or obscured codes; keep it lower where module size limits scanning. Shortening the payload often helps more than raising the level, leaving room for both parity and larger modules; a dynamic code benefits from its short redirect address, as discussed in [static versus dynamic QR codes](/blog/static-vs-dynamic-qr-codes).

### 7. Masking, format information, and module placement

Data and parity codewords are then laid out in the module grid, which must be findable, readable at an angle, and free of confusing patterns. A fixed placement path, eight possible masks, and small protected fields achieve this.

#### Zigzag placement from the bottom right

Function patterns occupy the grid first: finder patterns, timing patterns along row and column six, alignment patterns, and reserved format and version areas. Remaining modules form the encoding region. Interleaved bits are placed there, most significant bit first, in two-module-wide strips from the bottom right, travelling upward, right column before left, then downward in the next strip, zigzagging and skipping function modules and the vertical timing column entirely.

Some versions leave remainder bits, zero to seven modules filled with zeros before masking, carrying no information. Neighbouring modules usually belong to different codewords and often different blocks, the spread localised damage requires.

#### Eight masks and penalty evaluation

Unmasked, some payloads would create same-colour areas, finder-like patterns, or imbalance, hindering detection. The encoder applies one of eight masks, patterns defined by row and column coordinates, combined with the encoding region by exclusive-or. Function, format, and version areas are never masked. The decoder flips the same modules back.

All eight masks are scored, lowest penalty wins. Classic evaluation penalises runs of five or more same-colour modules; same-colour blocks two by two or larger; finder-like patterns with a wide light margin; and dark-to-light proportion straying from half. The goal is balanced texture without stripes, blobs, or false landmarks. Encoder choices may differ through scoring details or ties, harmlessly, since the format information announces the mask.

The eight masks themselves are simple coordinate rules: patterns based on even rows, columns repeating every three modules, diagonal sums, and combinations that produce checkerboard-like or striped effects at different scales. None is best in general; the penalty score chooses for each symbol.

#### Format and version information

A scanner cannot unmask or error-correct until it knows the level and mask used. The format information stores this in 15 bits, in two copies around the finder patterns so damage to one leaves the other. Five bits are the data: two identifying the error-correction level, with values 01 for L, 00 for M, 11 for Q, and 10 for H, and three identifying the mask. Ten further bits are BCH error correction computed from those five, able to repair several damaged bits in the field itself. The whole sequence is then combined with a fixed mask pattern so it never becomes all zeros or another pattern confusable with nearby function patterns.

Version 7 and larger add version information: 18 bits, six stating the version and twelve of BCH correction, in two copies beside the top-right and bottom-left finders. Smaller versions omit it because size and finder spacing reveal the version reliably; as grids grow, the symbol states it explicitly and protects the statement.

Hence a code with most data intact can fail if both format copies are destroyed or a finder is covered. Parity protects the payload, not the reading instructions, so those are duplicated and self-correcting. The [IEC publication page](https://webstore.iec.ch/en/publication/99495) is the authoritative standard reference; the [Nayuki QR tutorial](https://www.nayuki.io/page/creating-a-qr-code-step-by-step) walks through construction step by step, and the [DENSO WAVE version table](https://www.qrcode.com/en/about/version.html) lists capacity by version and level.

### 8. How a scanner reads the code

Decoding reverses encoding, but from a photograph, not a perfect grid. Lighting, angle, focus, and movement intervene, and most failures happen before error correction gets its chance.

#### From photograph to grid

Software first decides which pixels are dark or light, called binarization, judging brightness locally because global thresholds fail under shadow and glare. Overexposure washes out light modules, underexposure merges dark ones, and blur softens boundaries.

The scanner seeks three finder patterns, recognisable by widths in the ratio one to one to three to one to one, establishing position, orientation, and size. Alignment patterns, from version 2 upward, refine this at angles or on curves. Perspective correction squares the image and module centres are sampled. A four-module quiet zone helps separate code from surrounding print.

#### From grid back to text

The decoder reads format information from whichever copy is intact, correcting its bits if needed, to learn the level and mask. It reads version information for version 7 and above, or infers version from grid size below that. It removes the mask, walks the zigzag path in reverse to recover interleaved codewords, deinterleaves them into blocks, and runs Reed-Solomon correction on each. Only when every block is restored does it parse segments: mode, character count, unpacked numeric, alphanumeric, byte, or kanji data, and any ECI character-set declaration, reassembling the original payload. If any block exceeds its parity budget, an honest decoder reports failure rather than guessing. The [QR scanner](/qr-scanner) follows this same path: locate, sample, unmask, correct, interpret.

#### Interpretation and trust are separate steps

Recovering the payload is not the end. The app interprets it by convention rather than by the QR standard itself: a URL becomes a link to open, Wi-Fi credentials a network to join, contact data an address-book entry, plain text something to display. A code that decodes perfectly has proved only that its bits were read correctly. It says nothing about whether the destination is honest or still points where its printer intended. Stickers over legitimate public codes exploit exactly that gap. Checking the destination before acting, and examining unfamiliar payloads with the [QR payload inspector](/qr-payload-inspector), closes it. Decode success and destination safety are different questions.

Modern phone scanners also cheat helpfully by trying many video frames in succession, adjusting focus and exposure between attempts, and testing variations such as inverted colours. A code that scans only after waving the phone around is not well made; one frame merely crossed the threshold. Printed codes should scan promptly and repeatedly. Screens add their own problems, including reflections, refresh effects, and moire patterns when camera pixels interfere with display pixels, which is why slightly larger on-screen codes with a clear quiet zone perform more consistently.

#### Why real-world scans fail

A steep angle compresses far-side modules until sampling lands in wrong cells. Curvature bends the grid beyond full correction. Glare saturates areas and erases modules; tilting helps more than moving closer. Blur smears boundaries, tiny modules leave too few pixels each, and low contrast or reshaped function patterns attack detection.

Keep payloads short, modules large, contrast strong, quiet zone full, and finish matte where possible. Match correction level to environment without over-densifying, and test at real size, in place, with several phones.

### 9. Payloads, static codes, dynamic codes, and choosing the destination

A QR code is a container. What matters first is the payload: the exact characters encoded, and what a phone does after reading them. Similar codes can open a page, offer WiFi, or display text. Before printing, decide the reader's action, what information must travel with the code, and how long it will stay correct.

#### Common payload types

- **URL.** Most cameras offer to open the address. The page can hold forms, menus, or booking tools, making this most flexible, but if it moves, the domain lapses, or hosting stops, a readable code leads nowhere. Use the [URL QR code generator](/url-qr-code-generator) for pages you control or trust.
- **Plain text.** A serial number or short instruction reads offline and stays stable. Long text densifies the code and usually must be copied to use elsewhere. It suits short information, not documents.
- **WiFi.** Carries network name, security type, and password so devices can offer to join. Anyone photographing it may extract credentials, so prefer a guest network with a changeable password. Prompts vary. Format with the [WiFi QR code generator](/wifi-qr-code-generator), then test.
- **Contact.** A vCard can carry name, organisation, title, phone, email, website, and address; scanning should offer to create a contact. Fields import differently, and photos or notes densify the code and may not survive. Keep it lean, use international phone format, and test. The [vCard QR code generator](/vcard-qr-code-generator) suits stable details; frequent changes favour a profile URL.
- **Phone, SMS, and email.** These prompt a call, message, or pre-filled email. They save typing, not judgement: readers should see the recipient and confirm. Use for one clear action.
- **Geographic.** Coordinates may open a map for a meeting point or delivery entrance. Apps differ and a pin may not show which door; add a place name and directions.
- **Calendar.** Carries title, times, location, and notes. Test time zones, daylight-saving changes, recurrence, and app support; a wrong-hour event is worse than a checkable page.
- **Payment and identifier.** May carry a payment request, ticket, loyalty number, or product identifier. The pattern proves neither genuineness, amount, nor ownership. Support is often tied to a bank, wallet, or national scheme; never assume cross-country compatibility.

Support varies: modern cameras preview and offer actions; older devices may show raw characters. Choose understood formats, keep payloads short, and test on real devices.

#### Choosing by lifespan and control

Work backwards from how long the printed item will circulate and who controls the information. A leaflet for one weekend can point to a campaign page that later redirects to general information. A menu fixed to a table, packaging on shelves for months, or a sign screwed to a wall needs a destination the organisation will maintain for years. If the essential facts are short and unchanging, carrying them directly may outlast any website. If facts change, need explanation, or require a form or account, a maintained page is safer than a dense payload nobody can update. The cheapest code to generate can become expensive if thousands of printed copies must be replaced because nobody owned the destination.

#### Static and dynamic codes

Static and dynamic are not two QR standards; the pattern follows the same rules. The difference is service architecture. A static payload contains the final information or destination and cannot change after printing, though a page you control at that address can be updated. A dynamic payload contains a resolver address that redirects to the current destination, allowing edits and scan recording, but depending on provider, domain, account, and terms.

| Question | Static payload | Dynamic resolver |
|---|---|---|
| Edit after printing? | No; only the page at the same address can change | Yes, while the account stays active |
| Analytics | Only what the destination itself measures | Resolver may record scans, time, device, approximate location |
| Offline | Text, WiFi, and contact payloads can work; URLs cannot load | Redirect needs a network |
| Longevity | Lasts while payload and address remain valid | Lasts while provider, domain, and record are maintained |
| Dependence | Destination domain and hosting | Resolver provider and domain, plus destination |
| Print permanence | Copies keep the original payload, for better or worse | Copies keep pointing to the resolver: correctable, but one failure point |
| Privacy | No scan intermediary, though the site may track visits | An intermediary may observe every scan |

Neither is automatically better. Permanent signs and manuals favour stability; changing campaigns may justify a resolver. Record who owns the destination, who can change it, and what happens if they leave. See [static vs dynamic QR codes](/blog/static-vs-dynamic-qr-codes).

#### Choosing and shortening URLs safely

Prefer a canonical address on your domain: readers see who they are dealing with, and you can maintain redirects. Avoid temporary hosts or uncontactable owners. One managed redirect is reasonable; chains obscure destinations and multiply failures. Keep old addresses redirecting while print circulates.

Use UTM tracking parameters sparingly: tags identify campaign sources but lengthen and densify codes. Keep values short, include only what you will use, and never encode personal data.

Shorteners reduce density but raise dynamic-service trust and ownership questions. A generic short domain tells readers little; changed terms, a lost domain, or a deleted link breaks print. Prefer a short path on your domain, preview the exact address, and match nearby text to the expected destination.

Identifiers can be web addresses too. GS1 Digital Link, at a high level, represents an identifier in a URI that can lead to web information, separating stable identity from evolving services. Someone must still maintain domain, resolver, and information accuracy.

### 10. Design and production: size, contrast, colour, logos, and materials

A code succeeds when a camera separates dark and light modules and reconstructs the payload in real conditions. Start with who scans, from how far, with what device, light, and material. Monitor-elegant choices can fail on curved bottles or sunlit windows.

#### Module size before overall size

Overall width is not the whole story; cameras must resolve the module, the smallest square. A large code with a long payload may hold many small modules, while a smaller, shorter-payload code may scan more easily. Shortening payloads improves reliability as surely as printing bigger.

A common heuristic makes width about one tenth of scanning distance. It is a rule of thumb, not a standard: camera, light, angle, print, density, and steadiness matter. Also calculate a conservative one eighth, then test.

| Scanning distance | Width at distance / 10 | Conservative width at distance / 8 |
|---|---:|---:|
| 0.3 m | 30 mm | 37.5 mm |
| 1 m | 100 mm | 125 mm |
| 3 m | 300 mm | 375 mm |
| 10 m | 1,000 mm | 1,250 mm |

Posters across halls need far larger codes than hand-held leaflets. Place codes where people naturally stand, not where they must lean or step somewhere unsafe.

Estimate module size from version: version 10 has 57 modules per side, plus four quiet-zone modules each side, totalling 65 widths. At 65 mm overall each module is about 1 mm; at 32.5 mm, about 0.5 mm, with less tolerance for ink spread or blur. Use the [QR size calculator](/qr-size-calculator) and [QR code sizes for printing](/blog/qr-code-sizes-for-printing); include the quiet zone in measurements.

Think of reliability as a margin shared by every decision. A short payload leaves room for a smaller printed size. A generous size leaves room for curvature, glare, or an older camera. Strong contrast leaves room for fading and poor light. Spending that margin in several places at once, through a long URL, small size, pale brand colour, logo, and glossy stock, leaves nothing for the reader who scans in rain, at an angle, with a cracked screen. Good production design therefore protects the weakest realistic scan, not the best demonstration. When a stakeholder asks for another decorative compromise, the useful question is which existing compromise will be removed to pay for it.

#### Quiet zone, contrast, and colour

The quiet zone is the blank margin, four modules on all sides, not spare whitespace. Text, borders, photos, or seams intruding can confuse detection. Keep it clear and matching the light modules.

Dark on light is safest. Scanners depend on luminance contrast, brightness difference, not colours merely looking different. Pale yellow on white may be too weak; dark blue on light grey may work. Check brand colours with the [QR contrast checker](/qr-contrast-checker); print and ageing reduce contrast.

At point of sale, some scanners use red illumination; colours reflecting red strongly can appear light to them. Red or orange modules are risky there. The [GS1 2D colour guide](https://ref.gs1.org/docs/2025/GS1-2D-colour-guide-i10-f-25-02-10) shows retail colour constrained by scanner physics. Black on white remains the benchmark.

Inverted light-on-dark codes work on some cameras, not all scanners, and need a matching dark quiet zone; test widely and add a readable alternative. Gradients, rounded modules, and reshaping spend reliability, especially where contrast fades or module centres blur. Important codes deserve little decoration.

#### Logos and error correction

A centred logo occludes modules; error correction reconstructs them. Higher correction tolerates more damage but densifies the code. Oversized, busy, or badly placed logos can defeat it. Keep logos modest with a clean border, test final artwork, and never combine logo, shrinkage, and low contrast: each consumes the same margin.

#### Vector, raster, and print resolution

Vector SVG or PDF keeps print edges sharp at any size. Raster PNG works if exported large and scaled without interpolation; enlarging a small PNG blurs edges. Give modules whole pixels where possible and disable smoothing.

Resolution arithmetic exposes impossible demands. At 300 dots per inch, a 0.5 mm module spans about 5.9 dots; 0.25 mm spans about 3, leaving little room for dot gain. A 203-dot-per-inch thermal printer's dots are about 0.125 mm, so 0.5 mm is roughly four dots. Judge physical print, as with the [printed QR tester](/printed-qr-tester), not screen previews.

#### Materials and placement

Gloss, foil, clear film, and shrink-wrap cause reflections or distortion; curved surfaces bend patterns, tighter curves more. Keep folds, seams, perforations, embossing, and die-cuts away from symbol and quiet zone. Thermal labels fade with heat, sunlight, and abrasion, so match stock to environment and life. Outdoors, covers must not add glare. Position away from glare at comfortable height with room to hold phones steady; use the [QR placement guide](/qr-placement-guide), but visit the site.

GS1 retail specifies X-dimension 0.396–0.990 mm, target 0.495 mm, 4X quiet zone, and quality 1.5/12/660. That is a scoped example, not a universal consumer rule. Its lesson: specify and verify size, quiet zone, and print quality.

### 11. Testing and quality assurance

Decoding in the generator or on a new phone indoors is only the easiest test. Reproduce real, awkward conditions.

Proof at final size and material, through the same printer and finishing. Confirm quiet zone, trimming, folds, and proportions. Test several phones, systems, and apps, including older devices. Cameras, third-party scanners, and dedicated scanners differ; staff models matter most. Record passes and struggles.

Vary distance, angle, glare, dim light, and installed height. Check reflections behind glass or on screens, and packaging after filling and sealing. Simulate damage cautiously: small smudges or wear reveal margin, but never assume heavily damaged codes will work.

Verify exact payload and destination. Use the [QR payload inspector](/qr-payload-inspector) to compare raw content character by character. Follow URLs and confirm the page is correct, current, mobile-friendly, and free of surprise redirects. Check WiFi, contact, calendar, and message actions. Opening the wrong page quickly is still wrong.

Sample print runs at start, middle, and end for fading, misregistration, and misalignment; retain samples with date, version, payload, and destination. Check screens at real brightness and distance, with enough display time and no blur. Photographed codes may circulate, so destinations should still make sense later.

Check the readable alternative is accurate and legible; type printed URLs manually. Register payload, destination, owner, location, version, and review date for each code. Retest after destination, domain, resolver, redesign, or provider changes: dynamic codes break quickly, static ones rot silently.

Set acceptance criteria before testing begins. Decide how many attempts are acceptable, how quickly the correct action should appear, which devices must pass, and what counts as failure: no detection, wrong payload, slow destination, unreadable alternative, or a landing page that does not work on mobile. Log failures by cause rather than simply retrying until one scan succeeds. Include representative users where possible, because staff who already know where to stand and what should happen are poor substitutes for first-time visitors. Repeat checks on a schedule proportionate to risk: frequently for public payment or safety codes, and whenever print, premises, destination, or ownership changes for the rest.

| Test area | Minimum check | Pass condition |
|---|---|---|
| Proof | Final size and material, intact quiet zone | Scans without hunting or retries |
| Devices | Several phones, systems, relevant scanner apps | Correct action on each target device |
| Conditions | Distances, angles, glare, dim light | Reliable in realistic worst conditions |
| Payload | Raw content against intended payload | Exact match, including domain and parameters |
| Destination | Follow link or complete offered action | Correct, current, no surprise barrier |
| Print run | Start, middle, and end samples | Consistent quality and alignment |
| Screen | Real display, brightness, viewing distance | Scans within display time |
| Alternative | Reach information without scanning | Same information by another route |
| Maintenance | Register after destination or provider change | Owner, payload, review date current |

Record results. Retail, healthcare, transport, or payment uses may need formal verification too. The decisive test is where the code lives, with people's devices.

### 12. Security, privacy, and accessibility

Neat, fast QR codes feel official, but that is not evidence. The pattern has no inherent encryption or authentication and proves neither creator nor destination safety; it can be copied and reprinted in seconds. Security comes from destination, account controls, payment confirmation, and inspectability.

Signed or encrypted payloads are separate application designs: dedicated apps may verify data or read protected information using their keys. That is not a general QR property, and copies carry no authority unless receiving systems check reuse.

#### Risks for people who scan

Quishing uses malicious codes for phishing, fraudulent payments, or credential harvesting. Stickers may cover legitimate codes on meters, menus, or terminals and redirect to lookalikes. The Federal Trade Commission urges pausing over unexpected codes: [see a QR code parked somewhere, don't scan it yet](https://consumer.ftc.gov/consumer-alerts/2026/09/see-qr-code-parked-somewhere-dont-scan-ityet).

Preview URLs and check domains. Distrust unexpected codes, urgency, and ill-fitting payment or credential requests. Confirm payment recipient and amount before authorising; mismatch means stop. Use official apps where schemes require them. The [QR safety checker](/qr-safety-checker) and [QR scanner](/qr-scanner) help inspection, but cannot make untrusted contexts trustworthy. When in doubt, use contact details you already trust.

Resolver accounts and domains are risks: compromise can redirect many codes; expiry can send them elsewhere. Use strong authentication, limit editors, monitor changes, and plan print replacement. Destination expiry, DNS changes, and abandoned subdomains create similar liabilities.

Resolvers may record scan time, approximate location, and device signals; destinations may track visits. Keep measurement proportionate and disclosed. Static payloads avoid intermediaries, but WiFi and vCard data are plain to anyone decoding them: share only needed fields.

#### Duties for publishers

Make inspection easy: organisation name, readable destination, and plain purpose beside the code. Do not cover codes with your own stickers, training readers to accept tampering. Inspect public codes for overlays and replace them promptly.

Monitor destinations; retire dead pages, expired offers, and former employees' details. Keep the register and owners current, withdraw unmaintainable print, and explain controlled redirects on landing pages.

Plan for incidents before they happen. If a public code is overlaid, a resolver account is compromised, or a destination is hijacked, remove or cover affected print, warn users through channels they already trust, rotate exposed WiFi passwords, revoke sessions, audit redirect changes, and replace codes whose destination cannot be verified. If scans are measured, say so in plain language near the code or on the landing page, and collect only data with a defined purpose. Incident readiness is part of publishing, not an optional extra after the first complaint.

#### Accessibility: never QR-only

Never make QR the only route to essential information. People may lack smartphones, steadiness, sight, reach, data, or supported apps. QR-only menus, tickets, payments, or safety instructions exclude them.

Provide a legible short URL, phone number, reference, staff help, or printed information. Text alternatives should serve equivalent purpose, as W3C explains in [text alternatives](https://www.w3.org/WAI/WCAG21/Understanding/text-alternatives.html): give the destination or information, not merely announce a code.

Instructions should be brief, plain, and in audience languages, including failure options. Place codes within reach and sight lines, allowing space for mobility aids. Surrounding text needs contrast too.

A visible short URL aids verification, non-scan access, and staff diagnosis. The trustworthy code has exact payload, owned and monitored destination, obvious alternative, and scanning as convenience, not barrier.

### 13. Practical uses and when another code is better

A QR code earns its place when it removes a step someone would otherwise type, remember, or look up. The best uses are narrow: one code, one job, one clear destination.

#### Group uses by the job, not by the industry

**Link.** Menus, packaging, posters, and manuals often point to an address too long to print in full. A [URL QR code](/url-qr-code-generator) keeps the printed piece short while the page behind it can be maintained. Print a short human-readable address beside it too, for people who cannot or will not scan. The choice behind that link is explained in [static vs dynamic QR codes](/blog/static-vs-dynamic-qr-codes).

**Connect.** Network and contact details involve exact strings people mistype. A [WiFi QR code](/wifi-qr-code-generator) carries the network name, security type, and password in the format phones expect. A [vCard QR code](/vcard-qr-code-generator) does the same for name, phone, email, and organisation. Both are convenience tools, not security tools: anyone who can see the code can usually read it, so treat a printed WiFi password as published.

**Identify.** Asset labels, inventory tags, equipment plates, and event tickets need a machine-readable identifier that survives handling. Often the code holds only an ID, with the record behind it. For tickets, the value is checked at the door. A QR code proves a string was presented; it does not prove the presenter is entitled to anything.

**Pay or verify.** These are the highest-stakes uses, because a substituted code can send money or trust to the wrong place. The process carries the safety: a fixed display, a named recipient before payment is confirmed, and staff who notice a new sticker. Always tell the payer whose name should appear on the confirmation screen.

**Instruct.** Manuals, safety cards, and machinery labels can link to the exact page or diagram for that model instead of a general homepage. The gain is precision. Keep essentials printed on the label; the scanner may have no signal there.

Give every code a visible text alternative: a label saying where it leads, plus the address in ordinary print. That helps assistive-technology users, broken cameras, and anyone weighing trust before scanning.

#### When a different code, or no code, fits better

- **Micro QR** is a smaller relative with one finder pattern, for tight spaces and short payloads such as a brief ID. It holds far less data, and not every scanner reads it, so confirm support before a print run.
- **rMQR** (rectangular Micro QR) fits narrow labels, such as a shelf strip or small component where a square will not.
- **Data Matrix** is common in industrial marking, healthcare, and electronics, where tiny symbols are printed or etched onto parts. Match it if your supply chain already scans it.
- **Aztec Code**, familiar from transport tickets, has a central finder pattern and suits cramped layouts with limited quiet zone.
- **PDF417** is a wide, stacked symbol carrying comparatively large payloads, seen on some identity documents and boarding passes.
- **NFC** replaces aiming with a tap, suiting fixed points such as a desk or door. Tags cost more than ink, and support varies.
- **A short printed URL** sometimes wins outright. If the address is short and memorable, print it large and skip the symbol. Many good designs offer both.

#### Model 1, Model 2, mirrored, and reversed symbols

Everyday QR codes are Model 2, the form defined by the current standard, ISO/IEC 18004. Model 1 was the earlier, lower-capacity form; do not target it. Two variants cause quiet trouble. A mirrored symbol is flipped left to right, as in a mirror or some printing setups. A reversed-reflectance symbol swaps polarity, with light modules on a dark background. Some decoders handle one or both, some only with a setting enabled, and some not at all. Never choose either for style alone. Test light-on-dark on your audience's phones, with a conventional fallback. The [placement guide](/qr-placement-guide) covers the physical side.

### 14. Troubleshooting and common myths

When a code fails, identify the layer: payload, symbol, print, placement, or scanner. Changing the wrong one wastes a print run.

#### Failure diagnosis matrix

| Symptom | Likely layer | Check | Fix |
|---|---|---|---|
| Nothing happens when aimed at | Print or placement | Whole symbol visible, flat, lit, with its quiet zone? | Enlarge it; move it from glare and curves; restore the margin |
| Recognised but will not decode | Symbol | Dense, damaged, low contrast, or partly covered? | Shorten payload, raise error correction, remove overlay, add contrast |
| Decodes to the wrong place | Payload | Read the exact text with a [payload inspector](/qr-payload-inspector) | Regenerate from corrected text; check for an old sticker or wrong file |
| Works on one phone, fails on another | Scanner | Camera focus, distance, app, symbology support | Test several devices; simplify the symbol for weaker cameras |
| Works on screen, fails in print | Print | Actual size, ink spread, paper, finish | Proof at final size; follow the [printed QR tester](/printed-qr-tester) checks |
| Decodes, then the page errors | Destination | Open the address manually; check redirects and expiry | Fix the page or redirect; the symbol may be blameless |
| Works close up, fails at intended distance | Size and density | Module size against distance in the [size calculator](/qr-size-calculator) | Print larger or reduce data so modules grow |

#### Myths that cause real damage

**A dynamic QR code is a different type of QR code.** It is not. The symbol is an ordinary QR code holding a short address; a service can change or count what sits behind that address. The flexibility and the risk live in the service, not the squares.

**Error correction means any 30 percent can be covered.** Level H can recover roughly 30 percent of codewords, not 30 percent of the area in any shape. Damage over finder, timing, or format patterns can defeat a symbol far earlier, and a centred logo removes a concentrated set of modules.

**Adding a logo is free.** A logo spends the budget that would otherwise absorb scratches, dirt, and poor printing. Keep it small, raise the correction level, leave clear space around it, and test the printed result. The [error correction simulator](/error-correction-simulator) shows how fast the margin shrinks.

**QR codes must be black and white.** They must be readable: strong contrast, expected polarity. Dark blue on white can work; pale yellow on white cannot. Check pairs with the [contrast checker](/qr-contrast-checker), not by eye on a bright monitor.

**A bigger payload is better.** Extra characters can push the symbol to a denser version with smaller, harder modules. Carry the shortest string that does the job. The [capacity calculator](/qr-data-capacity-calculator) makes the trade visible before you commit.

**If it scans, it is safe.** Decoding only reveals a string, which can lead to a lookalike payment page or credential-harvesting form. Read the destination before acting, especially on public stickers, and use the [safety checker](/qr-safety-checker) when something looks off.

**QR codes expire.** A static symbol does not expire; the ink keeps encoding the same text. What expires is what sits behind it: a domain, redirect service, campaign page, or ticket window. Plan for the destination's lifespan.

**A screenshot test proves print will work.** A screen is backlit, sharp, and usually larger than the printed piece. Print at final size, on the final material, and scan it where it will live.

**All scanners behave the same.** Decoders differ in speed, damage tolerance, supported symbologies, and how they present links. Test with the devices your audience carries, including an older phone if you can.

### 15. Make and check a QR code with the tools on this site

Use these tools in order, catching problems while they are free to fix. This assumes a static code.

1. **Choose the payload first.** Pick the single job from section 13, then the matching generator: [URL](/url-qr-code-generator) for a link, [WiFi](/wifi-qr-code-generator) for a network, [vCard](/vcard-qr-code-generator) for contact details.
2. **Shorten the payload.** Use the shortest stable address you control, drop tracking parameters you do not need, and keep contact fields to those people will use.
3. **Check capacity.** Run the payload through the [data capacity calculator](/qr-data-capacity-calculator) to see the version and density at each error-correction level. Shorten further if crowded.
4. **Choose error correction deliberately.** Compare levels in the [error correction simulator](/error-correction-simulator) against expected wear, dirt, or a logo. Higher is not automatically better, because it adds density.
5. **Size it for the distance.** The [size calculator](/qr-size-calculator) relates printed size to scanning distance. A table tent and a platform poster are different objects, even with identical payloads.
6. **Check colour and contrast.** For anything other than dark-on-light, use the [contrast checker](/qr-contrast-checker). Keep the quiet zone in the background colour, free of text and images.
7. **Export for the job.** Download the format the generator offers that fits: a vector file such as SVG or PDF where the code will be scaled for print, or a generously sized PNG for slides and documents. Never stretch a small raster file, and never crop the quiet zone.
8. **Proof it printed.** Print one copy at final size on the final material and work through the [printed QR tester](/printed-qr-tester) checks: distance, angle, lighting, second device.
9. **Verify what it contains.** Scan the proof with the [QR scanner](/qr-scanner), confirm the decoded text in the [payload inspector](/qr-payload-inspector) character for character, and run an unfamiliar destination through the [safety checker](/qr-safety-checker).

Keep the source text, exported file, and a note of where each version was printed. That record later shows which pieces still carry the old string.

Nothing here needs an account, and a static code has no dashboard, scan counts, or switch to flip later. Editable destinations or measurement are a service decision, with the expiry and privacy questions from section 14 answered first.

#### Preflight checklist

| Check | Pass condition |
|---|---|
| Payload | Decoded text matches the intended string exactly |
| Density | No denser than the job requires |
| Error correction | Level chosen for wear or logo, not habit |
| Size | Modules large enough for the scanning distance |
| Contrast | Dark on light, verified rather than assumed |
| Quiet zone | Blank margin on all four sides |
| Print proof | Final size and material, scanned successfully |
| Devices | Tested on more than one phone or scanner |
| Fallback | Short address or instructions printed beside it |
| Destination | Page and ownership outlive the print |

### 16. References and final decision rule

A QR code is a small promise: scan this and something specific happens. Short payload, simple symbol, generous print, maintained destination: that is what keeps it.

**Decision rule.** If the job is one clear action, the payload stays short, the size suits the distance, and you control the destination for as long as the print lives, use a static QR code and test the proof. If the destination must change, the data is long, the space is tiny or narrow, or your scanners already speak another symbology, choose the redirect service, alternative code, NFC, or printed short address that fits, and say so beside the symbol.

#### References

- [DENSO WAVE, QR Code history](https://www.denso-wave.com/en/system/qr/qr30th/), for the origin and development of the symbology.
- [DENSO WAVE, versions and capacity](https://www.qrcode.com/en/about/version.html), for how version, error correction, and capacity relate.
- [IEC, ISO/IEC 18004:2024 record](https://webstore.iec.ch/en/publication/99495), for the current QR Code specification.
- [GS1, 2D Barcode Colour and Quality Guide](https://ref.gs1.org/docs/2025/GS1-2D-colour-guide-i10-f-25-02-10), for colour, contrast, and print-quality practice.
- [Federal Trade Commission, consumer alert on QR scams](https://consumer.ftc.gov/consumer-alerts/2026/09/see-qr-code-parked-somewhere-dont-scan-ityet), for sticker substitution and checking destinations.
- [W3C, Understanding Text Alternatives](https://www.w3.org/WAI/WCAG21/Understanding/text-alternatives.html), for why a code needs a text equivalent beside it.
- [Nayuki, Creating a QR Code step by step](https://www.nayuki.io/page/creating-a-qr-code-step-by-step), for encoding, error correction, and module placement.

More reading is collected in the [blog](/blog), including [QR code sizes for printing](/blog/qr-code-sizes-for-printing). QR Code is a registered trademark of DENSO WAVE INCORPORATED.
`;

export const howQrCodesWorkFaqs: { question: string; answer: string }[] = [
  {
    question: 'Do QR codes expire?',
    answer:
      'A static QR code does not expire, because the printed modules permanently encode the same text. What can expire is the destination behind it: a domain registration, redirect service, campaign page, ticket validity period, or account that hosts the linked content. Before printing, ask who controls that destination, how long it will be maintained, and what scanners will see if it disappears.',
  },
  {
    question: 'What is the difference between static and dynamic QR codes?',
    answer:
      'A static code contains its final text directly, such as a web address, WiFi details, or contact card. A dynamic code usually contains a short redirect address managed by a service, allowing the destination to change and scans to be counted. The printed symbol itself is still an ordinary QR code; the difference is the service standing behind the address it carries.',
  },
  {
    question: 'How much data can a QR code hold?',
    answer:
      'Capacity depends on the version, error-correction level, and type of characters. At the maximum version and lowest correction level, a QR code can hold thousands of digits, but practical codes should carry far less. More data creates a denser symbol with smaller modules, which is harder to print and scan. Short links, IDs, and concise text usually outperform long embedded content.',
  },
  {
    question: 'How much damage or logo coverage can a QR code survive?',
    answer:
      'Error correction can recover some missing or obscured codewords, with level H offering the most protection and level L the least. It does not guarantee that any fixed percentage of the area can be covered, because finder and timing patterns matter greatly. Keep logos small, use a higher correction level, preserve clear space around the symbol, and test the printed result.',
  },
  {
    question: 'What is the minimum size for a printed QR code?',
    answer:
      "There is no universal minimum, because scanning distance, payload density, print quality, lighting, and camera quality all matter. A simple code read at arm's length can be much smaller than a dense code across a room. Use a size calculator as a starting point, print at the final size on the final material, and test from the real distance before production.",
  },
  {
    question: 'Can a QR code be coloured or inverted?',
    answer:
      'Yes, provided the modules keep strong contrast against their background and scanners can distinguish them reliably. Dark colours on a light background are safest. Pale colours, gradients, busy images, and light modules on dark backgrounds often fail, especially in poor light or on older phones. Check the colour pair, keep the quiet zone plain, and test the actual printed piece.',
  },
  {
    question: 'Is it safe to share WiFi details with a QR code?',
    answer:
      'It is convenient, but the code normally contains the network name and password in readable form. Anyone who photographs or scans it may be able to join the network or extract the password. Use WiFi codes only where that access is acceptable, prefer a guest network for visitors, and change the password and reprint the code if access should end.',
  },
  {
    question: 'Can a QR code track me or invade my privacy?',
    answer:
      'The printed symbol alone does not track you; it simply contains text. Privacy questions arise when that text opens a website or redirect service, which may log the visit, device details, approximate location, or campaign source like any other web request. Read the destination before opening it, avoid unnecessary tracking parameters, and use a static code when measurement is not needed.',
  },
  {
    question: 'Which file format should I use for printing a QR code?',
    answer:
      'Choose a vector format such as SVG or PDF when the generator offers it and the code will be placed in print artwork, because it scales without becoming blurry. A large PNG can work for documents and slides if it is not enlarged beyond its resolution. Whatever the format, keep the quiet zone intact and proof the code at final printed size.',
  },
  {
    question: 'Why does my QR code scan on screen but fail when printed?',
    answer:
      'Screens are backlit and sharp, while print introduces smaller size, ink spread, paper texture, glare, folds, and imperfect lighting. The printed modules may also be denser or lower in contrast than they appeared during design. Shorten the payload, enlarge the symbol, strengthen contrast, restore the quiet zone, and test a physical proof with more than one phone.',
  },
  {
    question: 'Should I use Micro QR or Data Matrix instead of QR?',
    answer:
      'Consider Micro QR when space is very tight, the payload is short, and every intended scanner supports it. Consider Data Matrix for tiny industrial, healthcare, or component marking, especially where existing equipment already reads it. For public-facing links, contacts, and WiFi, ordinary QR remains the safer default because phone cameras support it widely and users recognise what to do.',
  },
  {
    question: 'Can a QR code contain a file or image directly?',
    answer:
      'Not in any practical general-purpose sense. A QR code stores a limited amount of encoded text or bytes, far too little for a normal photo, PDF, or document. The usual approach is to host the file at a stable address and encode that link instead. Remember that the file then depends on the host, its permissions, and the address continuing to work.',
  },
];
