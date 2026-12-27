# Full-Site Content Update Program — freeqrcode.tools suite

**Owner order (2026-11-25):** update ALL pages listed in the sitemap / present in
the application to the AdSense-approval content standard demonstrated by the
exemplar article (`~/workspace/your_files/how-to-create-a-wifi-qr-code.md`,
"How to Create a WiFi QR Code").

**Status:** Inventory built · Batch 1 (top 10 REWRITE articles) rewritten and
gated · Batches 2–172 queued in `QUEUE.csv`.

---

## 1. The standard (from the exemplar)

For **article pages** (blog posts, guides):

- **2,200–3,000 words** total (body + FAQs), as long as it takes to be genuinely
  useful — no padding, no repetition, no keyword stuffing.
- Problem-first intro stating who the page is for.
- Step-by-step instructions for **our** tool, with links to the real tool pages.
- Practical, specific tips where relevant: sizes, contrast, error-correction
  levels, print resolution, testing before printing.
- Concrete real-world use cases with named settings (not abstractions).
- Common mistakes **and how to fix them**.
- Privacy & security notes that are truthful about our apps: processing happens
  in the visitor's browser, no uploads, no accounts, static QR codes never
  expire, no scan tracking. **Never invent features or statistics** — only
  verifiable claims (QR spec values, published standards, our real behaviour).
- FAQ of **6–8 real questions** (drives the FAQPage schema; structure preserved).
- Short conclusion pointing to the tool.
- **Meta title < 60 characters, meta description < 155 characters** (enforced
  per article via `META_OVERRIDES` in `src/lib/articles-seed.ts` where the H1
  or description would exceed the limits).
- H2/H3 structure (in the article corpus this is the `### N.` numbered-section
  markdown convention), short paragraphs, plain language, original wording.
- YMYL-adjacent topics (health, food safety, money, legal-adjacent): general
  information framing only, no advice beyond general information, and a short
  disclaimer line where the topic warrants it.

For **tool / generator / hub pages**: the standard's spirit — complete,
original, useful copy that helps the visitor complete the task; not a forced
2,500-word blog format.

For **sub-site pages** (invoice / imageresizer / socialcalendar / resumebuilder):
adapted per app — the content is app UI + guides; complete, original, useful;
applied last.

## 2. Inventory (INVENTORY.csv — 2,149 rows)

Built by running the site's real sitemap generator (`src/app/sitemap.ts`,
sections 0–11) and merging the Step-4 classification
(`seo-agent/output/url-actions.csv`), the indexing policy
(`src/lib/seo/indexing-policy.ts`) and the 2026-11-23 GSC Performance export.
Rebuild: `npx tsx seo-agent/tools/extract-sitemap-urls.mts` then
`python3 seo-agent/tools/build-content-inventory.py`.

**By sitemap presence:** 2,059 URLs emitted by the sitemap today + 90 classified
URLs it does not emit (87 REMOVE-410 + 3 ASSET-UTILITY).

**By type:**

| Type | Count |
|---|---:|
| Blog article | 1,591 |
| Tool page | 127 |
| Generator page | 61 |
| Sub-site page (imageresizer) | 61 |
| Industry page | 40 |
| Glossary | 40 |
| Bulk tool page | 32 |
| Suite page | 30 |
| Scan-guide | 30 |
| Template page | 30 |
| QR-size-guide | 26 |
| Sub-site page (invoice) | 23 |
| Sub-site page (resumebuilder) | 18 |
| Core page | 16 |
| Sub-site page (socialcalendar) | 8 |
| Label sheet page | 5 |
| WhatsApp country page | 5 |
| Payment scheme page | 3 |
| Classified non-sitemap URL (assets) | 3 |

**By Step-4 class:** KEEP-INDEX-READY 431 · PROTECT 191 · IMPROVE (rewrite) 144 ·
REMOVE 87 · ASSET-UTILITY 3 · unclassified 1,293 (mostly never in the Coverage
exports: the bulk of the tool/generator pages, family pages beyond the sample,
and all 110 sub-site URLs).

Note: the brief's "~2,033 URLs" was the Step-5-era sitemap count. The live
generator now emits **2,059** (blog section is 1,506 after REMOVE filtering;
sub-site sections 8–11 add 110). The inventory reflects the measured tree, not
the older figure.

## 3. Sequencing & batch plan (QUEUE.csv — 2,049 rows, batches of 12)

Treatment order fixed by the execution rules:

| Phase | Class / set | Treatment | Rows | Planned batches |
|---|---|---|---:|---|
| 1 | IMPROVE (rewrite) | Full rewrite to the standard | 144 (10 done in Batch 1, 134 queued) | 1 + 2–12 |
| 2 | KEEP-INDEX-READY | Verify-and-strengthen: fill missing sections, fix thin parts, no churn of strong content | 431 | 13–48 |
| 3 | PROTECT / NONE-DEFERRED | **Light touch only** — these earn clicks at positions 5–15; never restructure or retitle; at most add a genuinely missing FAQ/privacy note | 191 | 49–64 |
| 4 | Unclassified apex pages | Standard update (tools, generators, families, hubs) | 1,183 | 65–163 |
| 5 | Sub-site pages (sections 8–11) | Per-app adaptation | 110 | 164–172 |
| — | REMOVE-410 (87) + ASSET-UTILITY (3) | **DO NOT TOUCH** — not in the queue | 0 | — |

Within phases 1–3 the order is GSC earnings: clicks desc, impressions desc,
position asc, then Step-4 score desc. Within phase 4: sitemap section, then
earnings. Within phase 5: section, then URL.

**Total programme: 172 batches** (Batch 1 done; 171 remaining in QUEUE.csv with
`planned_batch` pre-assigned at 12 pages/batch).

## 4. Batch 1 — top 10 REWRITE articles (DONE, gated)

Selection: the 10 IMPROVE-class articles with the highest GSC earnings in the
2026-11-23 export (all 144 IMPROVE URLs were ranked clicks → impressions →
position; the top 10 all had 0 clicks, 11–13 impressions — the class earns
almost nothing yet, which is why it is rewritten first).

Each article: URL/slug preserved, FAQ schema structure preserved (3 → 7 FAQs),
category/keyword/publishedAt preserved, `updatedAt` unchanged (corpus-wide
helper constant), readTime recomputed from the real word count, meta enforced
via `META_OVERRIDES`. Word counts are content + FAQ words, measured on the
loaded article objects.

| # | Slug (batch file) | Before | After | Read | Title chars | Meta title | Meta desc |
|---|---|---:|---:|---|---:|---:|---:|
| 1 | qr-code-for-travel-agencies (Batch20) | 703 | 2,425 | 13 min | 75 | 47 | 148 |
| 2 | qr-code-for-airport-luggage (Batch24) | 732 | 2,371 | 12 min | 63 | 49 | 147 |
| 3 | kenya-mpesa-qr-code (Batch7) | 731 | 2,297 | 12 min | 59 | 48 | 148 |
| 4 | qr-code-for-car-dealerships (Batch26) | 715 | 2,220 | 12 min | 60 | 47 | 150 |
| 5 | qr-code-vs-data-matrix (Batch1) | 589 | 2,261 | 12 min | 53 | 45 | 147 |
| 6 | printing-bulk-shipping-labels-qr-codes (Batch159) | 1,082 | 2,269 | 12 min | 43 | 43 | 152 |
| 7 | qr-code-for-food-labelling (Batch8) | 716 | 2,404 | 13 min | 57 | 48 | 151 |
| 8 | how-to-print-a-qr-code-on-a-business-card (Batch115) | 1,129 | 2,342 | 12 min | 41 | 41 | 146 |
| 9 | qr-code-for-outdoor-billboards (Batch18) | 767 | 2,260 | 12 min | 59 | 47 | 147 |
| 10 | qr-code-for-hotels-and-hospitality (Batch38) | 778 | 2,251 | 12 min | 55 | 44 | 152 |

Notes per article:

- All 10 dropped the corpus's shared boilerplate tail ("Putting this into
  practice / Common mistakes / Quick checklist" — identical text across the
  corpus, a core thin-content signal) in favour of original, topic-specific
  sections.
- **qr-code-for-food-labelling** (YMYL-adjacent): rewritten on the rule
  "mandatory declarations stay on the pack; the code carries the extended
  layer", with an explicit general-information/not-legal-advice line.
- **kenya-mpesa-qr-code** (money-adjacent): no invented integration claims —
  the code carries till details for the customer to confirm; the confirmation
  screen + PIN remain the safety check; sticker-swap fraud covered with
  daily-inspection habits.
- **qr-code-for-outdoor-billboards**: leads with the honest constraint —
  drivers must never be the audience; sizing follows the one-tenth rule.
- Corpus invariants after regeneration: **1,591 articles, 1,591 unique slugs,
  slug order byte-identical** to pre-batch (`articles-meta.generated.ts`,
  `articles-sitemap-meta.generated.ts`, `loaders.generated.ts` regenerated).

**Gates:** typecheck `tsc --noEmit` clean · vitest **600/600 passed** ·
production build — see §5 · serve spot-check — see §5.

## 5. Batch 1 verification results (2026-11-25)

- **Typecheck:** `npm run typecheck` (`tsc --noEmit`) — clean, exit 0.
- **Tests:** `npm run test:run` — **600/600 passed**.
- **Production build:** `npm run build` — **exit 0**, "Generating static pages
  (2359/2359)" — page count unchanged (2,193 routes + 166 OG images).
- **Corpus invariants:** after `npx tsx scripts/generate-article-meta.ts` —
  1,591 metadata entries, 1,591 unique slugs, slug order byte-identical to
  the pre-batch list (diff-verified).
- **Serve spot-check** (`next start`, production build): 3 of 3 sampled
  rewritten articles returned **HTTP 200** with the new content present and
  the **FAQPage schema intact** carrying the new questions:
  - `/blog/qr-code-for-travel-agencies` — new §1 heading present; `<title>`
    serves the override "QR Codes for Travel Agencies: A Practical Guide".
  - `/blog/kenya-mpesa-qr-code` — "sticker swapping" section present; FAQPage
    with the sticker-swap question; override title served.
  - `/blog/qr-code-for-food-labelling` — "What must stay on the pack" section
    present; allergen FAQ in schema; override title served.
- **Staging:** `~/workspace/seo-push/content-batch1/` — 19 files (10 batch
  data files, `articles-seed.ts` overrides, 3 regenerated files, this
  programme's INVENTORY/QUEUE/PROGRAM docs, 2 inventory tools), NUL manifest
  with trailing NUL verified. Not pushed.

## 6. Working rules for every future batch

1. Edit article data in place (`src/lib/pages/Batch*.ts`, `articles-seed.ts`);
   match the `art()` schema exactly; never hand-edit `*.generated.ts`.
2. After any title/description/date change, re-run
   `npx tsx scripts/generate-article-meta.ts` and stage the regenerated files.
3. Corpus invariants are hard: 1,591 articles, slug uniqueness and order
   preserved; any exception must be reported, not silently shipped.
4. PROTECT pages: light touch only. REMOVE-410 pages: never touch.
5. Gates per batch: typecheck clean, full vitest green, production build
   exit 0 with the page count unchanged, per-article word/meta report,
   serve spot-check of a sample.
6. Stage each batch under `~/workspace/seo-push/content-batch<N>/` with a
   NUL-delimited manifest (trailing NUL). **Never push** — pushes are the
   parent agent's step, on the owner's tap.

## 7. One-page 10,000-word pilot — /blog/how-qr-codes-work (2026-12-11, staged, not pushed)

Owner-approved pilot instead of applying very long content site-wide. The
existing KEEP-INDEX-READY article was upgraded in place (slug, category,
primary keyword, and publishedAt preserved; updatedAt 2026-12-11): **1,049 →
10,335 visible words** (9,491 body + 844 FAQ words; conservative count on the
loaded `content + faqs`, Markdown syntax/link destinations stripped), 16
sections, 9 tables, 12 FAQs, meta title 48 chars, meta description 145 chars,
read time 52 minutes. Its QUEUE.csv verify-and-strengthen row was removed;
Batch 3 and all other queued rows were not altered.

Architecture: metadata stays in `articles-seed.ts`; the 69,440-byte body/FAQ
module is lazy-loaded only for this article (seed shrank by 6,913 bytes;
generated metadata grew by 252 bytes). The blog renderer is now a safe general
Markdown renderer for the whole article corpus, not a pilot special case:
corpus audit rendered all 1,591 articles with 11,015 source Markdown links →
11,015 rendered links and **0 literal Markdown links**, plus 166 tables → 166
rendered tables and 0 literal separators. Long articles get an accessible
table of contents; tables/code use mobile overflow wrappers.

Gates: focused renderer/long-form tests 14/14; `tsc --noEmit` clean; full
vitest 614/614; production build exit 0 at 2,359/2,359 pages; corpus remains
1,591 articles / 1,591 unique slugs / order unchanged / only pilot metadata
changed. Production serve check: pilot HTTP 200, 16/16 TOC anchors resolve,
9 tables, 0 literal Markdown links/separators, TechArticle + 12-question
FAQPage schema, correct canonical/meta; Batch 1, Batch 2, and seed-article
samples also returned 200 with 0 literal links. Staged under
`~/workspace/seo-push/content-pilot-10000/` (12 files, 2 NUL manifests = 2 push
taps if approved). **Not pushed and not live.**

Decision criteria before scaling: after owner-approved push/deploy, compare
indexing, impressions, clicks, and average position against the queued
baseline (0 clicks, 27 impressions, position 31.22 in the 2026-11-23 export)
over a sufficient Search Console window; check Worker startup/deploy health,
page weight, and whether the guide earns engagement/links. Scale only to a
small number of broad pillar topics with enough unique material; do not apply
10,000 words to every page or let length replace the 2,200–2,425-word batch
standard without evidence.

## 7. Batch 3 — next 12 IMPROVE rewrites (DONE, gated, staged 2026-12-11)

11 blog articles + 1 glossary entry rewritten to the standard (2,467–2,839
words, FAQs 3–4 → 7, meta title <60 / description <155 via `META_OVERRIDES`;
glossary meta derived from shortened shortDefinition, 130 chars). Slug,
category and publishedAt preserved; `updatedAt` set to 2026-12-11 per article
(batch-file entries use an `{ ...art(...), updatedAt }` override so the
corpus-wide helper constant is not falsely advanced for untouched articles).
Boilerplate tail dropped from all 11 articles. Payment articles (South
Africa, New Zealand, UPI intent) keep the honest framing: merchant codes are
provider-issued, verify on the payer screen and in your own settlement
record, sticker-swap fraud covered, no invented fees or statistics.

| Slug | Before | After | FAQs |
|---|---:|---:|---:|
| vcard-standard-compatibility-ios-android | 752 | 2,839 | 3→7 |
| qr-code-for-textile-mills | 716 | 2,605 | 3→7 |
| qr-code-for-bowling-alleys | 718 | 2,715 | 3→7 |
| glossary/upi-intent | 615 | 2,547 | 4→7 |
| qr-code-for-cosmetics-and-beauty-products | 710 | 2,826 | 3→7 |
| qr-code-for-corporate-training | 712 | 2,614 | 3→7 |
| qr-payments-in-south-africa | 1,366 | 2,467 | 3→7 |
| qr-code-for-nonprofit-fundraising | 786 | 2,716 | 3→7 |
| qr-code-for-pet-grooming | 734 | 2,639 | 3→7 |
| qr-code-for-sports-memorabilia | 722 | 2,623 | 3→7 |
| qr-code-for-government-services | 711 | 2,734 | 3→7 |
| qr-payments-in-new-zealand | 1,365 | 2,496 | 3→7 |

Programme state: 34 of 144 IMPROVE rewrites landed-or-staged (Batches 1–3);
QUEUE.csv now 2,024 rows (batches 4–172). Entire-application tier map:
`~/workspace/seo-push/entire-app-content-map.md`. Staged at
`~/workspace/seo-push/content-batch3/`; not pushed (owner tap required),
not live until owner deploys.

## 8. Batch 4 + scoped date fix (DONE, gated, staged 2026-12-11)

11 blog articles + 1 scan-guide entry rewritten to the standard
(2,589–2,836 words; scan guide 2,497 content+FAQ words plus generated
sections; FAQs 3–4 → 7; meta title <60 / description <155 via
`META_OVERRIDES`, scan-guide meta in `src/data/devices.ts`). Slug, category
and publishedAt preserved; `updatedAt` 2026-12-11. The two static-vs-dynamic
articles were differentiated: `static-vs-dynamic-qr-codes` is the deep
decision guide, `static-qr-vs-dynamic-qr` the quick-choosing/cost guide;
they cross-link. Nepal payments keep provider-issued honest framing.

Scoped date fix (no blanket bump): Batch 1 (10) and Batch 2 (12) articles
still carried the corpus helper date 2026-10-05; each now carries its real
rewrite date 2026-11-25 via the `{ ...art(...), updatedAt }` override.
Pilot and Batch 3 (incl. UPI glossary) already carried 2026-12-11 and were
verified unchanged. Sitemap blog lastmod already derives from stored
updatedAt; family adapters (scan-guide, glossary) now derive lastReviewed
from each entry's stored updatedAt instead of a pinned family date (glossary:
8 entries move 2026-10-19 → their stored 2026-10-20, UPI intent →
2026-12-11; scan guides unchanged except Pixel → 2026-12-11). Corpus date
diff verified: exactly 33 articles changed (22 date-fix + 11 Batch 4).

Programme state: 46 of 144 IMPROVE rewrites landed-or-staged (Batches 1–4);
QUEUE.csv now 2,012 rows (batches 5–172). Staged at
`~/workspace/seo-push/content-batch4/`; not pushed (owner taps required),
not live until owner deploys.

## 9. Batch 5 (DONE, gated, staged 2026-12-25)

10 blog articles + 1 glossary entry + 1 bulk tool page rewritten to the
standard (blog 2,410–2,707 words; glossary structured-append ~1,876;
bulk-vcard-qr tool page expanded with 7 FAQs; FAQs 3–4 → 7; meta title
<60 / description <155 in the article fields and glossary shortDefinition,
no META_OVERRIDES needed). Slug, category and publishedAt preserved;
`updatedAt` 2026-12-25 for exactly these 12 (batch entries use the
`{ ...art(...), updatedAt }` override; no blanket date bump). Payment
articles (Kenya, FPS) keep the honest framing: merchant codes are
provider-issued, verify on the payer screen and in your own settlement
record, sticker-swap fraud covered, no invented fees or statistics. Cost
articles teach a per-usable-unit method with clearly illustrative
arithmetic, no invented price lists. Expiry article states plainly that
static codes never expire and expiry lives in the destination system.

| Slug | Before | After | FAQs |
|---|---:|---:|---|
| qr-code-future-trends-2027 | 947 | 2,707 | 3→7 |
| qr-payments-in-kenya | 1,374 | 2,513 | 3→7 |
| glossary/structured-append | ~650 | ~1,876 | 4→7 |
| bulk-vcard-qr (tool page) | ~736 | ~1,555 | 3→7 |
| bulk-qr-codes-for-parking-permits-setup | 1,136 | 2,532 | 3→7 |
| mistakes-printing-qr-codes-on-glow-in-the-dark-film | 1,325 | 2,445 | 3→7 |
| qr-payments-with-fps | 1,356 | 2,418 | 3→7 |
| printing-bulk-feedback-cards-qr-codes | 1,084 | 2,431 | 3→7 |
| cost-of-bulk-business-cards-qr-codes | 1,061 | 2,430 | 3→7 |
| cost-of-bulk-invoices-qr-codes | 1,047 | 2,493 | 3→7 |
| how-to-set-an-expiry-date-on-a-qr-code | 1,100 | 2,470 | 3→7 |
| printing-bulk-price-tags-qr-codes | 1,083 | 2,410 | 3→7 |

Programme state: 58 of 144 IMPROVE rewrites landed-or-staged (Batches
1–5); QUEUE.csv now 2,000 rows (batches 6–172). Staged at
`~/workspace/seo-push/batch5/`; not pushed (owner taps required), not
live until owner deploys. Reconciled against remote main d415a515:
all touched files matched remote blob SHAs before editing.

## 10. Batch 6 (DONE, gated, staged 2026-12-26)

12 blog articles rewritten to the 2027-ready standard (2,604–2,777
content+FAQ words; FAQs 3–4 → 7; meta title <60 / description <155 in
article fields, no META_OVERRIDES needed). Slug, category, primaryKeyword
and publishedAt preserved; `updatedAt` 2026-12-26 for exactly these 12
(`{ ...art(...), updatedAt }` override; no blanket date bump). Honest
framing throughout: cost article teaches cost drivers/formula with no
invented prices; AI articles state QR alone is not proof and
personalisation needs consent/dynamic routing; medical articles say
never encode full records, access control is the real protection, not
medical/legal advice; payment fees left to the provider; Lightning
invoices expiry/single-use; bank-alert rule is never scan to verify.
Static-vs-dynamic limits stated (static: no expiry/edit/tracking).

| Slug | Before | After | FAQs |
|---|---:|---:|---:|
| qr-code-durability-on-coated-paper | 1,136 | 2,714 | 3→7 |
| cost-of-bulk-feedback-cards-qr-codes | 838 | 2,769 | 3→7 |
| ai-anti-counterfeit-qr-verification | 789 | 2,770 | 3→7 |
| ai-personalization-qr-campaigns | 765 | 2,674 | 3→7 |
| payment-qr-codes-for-small-shops-guide | 637 | 2,734 | 4→7 |
| qr-code-medical-records-access | 756 | 2,750 | 3→7 |
| qr-code-patient-wristband | 763 | 2,696 | 3→7 |
| qr-code-pet-id-tag | 747 | 2,718 | 3→7 |
| wedding-rsvp-qr-code-guide | 659 | 2,761 | 4→7 |
| bitcoin-qr-vs-lightning-invoice | 1,221 | 2,757 | 3→7 |
| how-to-measure-qr-location-mix | 745 | 2,604 | 3→7 |
| how-to-spot-fake-bank-alert | 564 | 2,743 | 3→7 |

Programme state: 70 of 144 IMPROVE rewrites landed-or-staged (Batches
1–6); 74 remain (batches 7–12). QUEUE.csv now 1,988 rows. Staged at
`~/workspace/seo-push/batch6/`; not pushed (owner taps required), not
live until owner deploys. Based on remote main 5b0f8381.

## 11. Batch 7 (DONE, gated, staged 2026-12-28)

Queue rows 61–72: 7 blog articles + 3 generator pages + 2 QR-size-guide
entries rewritten (blog 2,431–2,990 content+FAQ words; generator pages
1,521–1,669 visible words; size guides 1,623–1,660; FAQs 3–4 → 7 on every
page; meta title <60 / description <155). Blog slug, category,
primaryKeyword and publishedAt preserved; `updatedAt` 2026-12-28 for exactly
these 12 (blog entries use the `{ ...art(...), updatedAt }` override; no
blanket date bump). The size-guide content lives in `src/data/size-guides.ts`
(not `src/content/families/size-guide.ts`, which only maps it); the
email-signatures and real-estate-signs entries were merged into one file
based on current main. Generator layout meta corrected honestly: PNG/SVG
only (no PDF download claim), and the PDF generator states it does not
upload/host PDFs. No invented stats/fees.

| Slug / page                              | Before | After | FAQs |
| ---------------------------------------- | -----: | ----: | ---- |
| qr-code-vs-data-matrix-2                 |  1,448 | 2,871 | 3→7  |
| qr-pet-tag-vs-engraved-tag               |  1,461 | 2,919 | 3→7  |
| qr-workflows-for-churches-advanced       |  1,325 | 2,990 | 3→7  |
| job-application-qr-generator (generator) |      — | 1,669 | 4→7  |
| luggage-tag-qr-generator (generator)     |      — | 1,521 | 4→7  |
| pdf-qr-code-generator (generator)        |      — | 1,584 | 4→7  |
| qr-size-guide/email-signatures           |    670 | 1,660 | 4→7  |
| qr-size-guide/real-estate-signs          |    665 | 1,623 | 4→7  |
| bulk-qr-codes-for-inventory-labels-setup |  1,136 | 2,810 | 3→7  |
| bulk-qr-codes-for-invoices-setup         |  1,127 | 2,827 | 3→7  |
| bulk-qr-codes-for-menus-setup            |  1,127 | 2,536 | 3→7  |
| bulk-qr-codes-for-shelf-labels-setup     |  1,133 | 2,431 | 3→7  |

Programme state: 82 of 144 IMPROVE rewrites landed-or-staged (Batches
1–7); 62 remain (batches 8–12). QUEUE.csv now 1,976 rows. Staged at
`~/workspace/seo-push/batch7/`; not pushed (owner taps required), not live
until owner deploys. Based on remote main f93a510; all touched files
drift-checked against that head (only the 12 target pages/entries change).
`src/data/size-guides.ts` (160,968 bytes merged) exceeds the push_files
limit, so it is excluded from the push manifests and planned as a separate
GitHub web-UI upload tap — see `TAPS.md` in the staging folder.
