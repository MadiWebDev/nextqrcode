import { p, ul, ol, note, table, type ToolContent } from './types';

export const content: ToolContent = {
  path: '/word-counter',
  name: 'Word & Character Counter',
  title: 'Free Word Counter, Character Counter and Reading Time Tool',
  description:
    'Count words, characters, sentences and paragraphs as you type, estimate reading and speaking time, check limits for posts, SMS and SEO tags, and see your most-used words. Private and runs in your browser.',
  badge: 'Writing Tool',
  appCategory: 'UtilitiesApplication',
  lead: `Paste or type your text to see live counts of words, characters, sentences, paragraphs and lines, plus reading time, speaking time, platform character limits and your most frequently used words. Your text never leaves your browser.`,
  reviewed: 'December 2026',
  sections: [
    {
      id: 'what-it-counts',
      title: 'What this word counter measures',
      blocks: [
        p(
          `The counter updates on every keystroke and reports eight figures plus two small analyses. Understanding exactly what each number means helps you compare it with the count your word processor, your university portal or a publisher's submission form will show, because different programs sometimes disagree by a few words.`
        ),
        ul(
          `Words. A word is a run of letters, digits or connecting characters separated by spaces or punctuation. Where the browser supports it, the tool uses the built-in Intl.Segmenter, which follows Unicode rules for word boundaries and understands many languages, including those that do not put spaces between words. Contractions such as "don't" and hyphenated terms such as "well-known" count as one word each, which matches the behaviour of most word processors.`,
          `Characters. The total number of characters including spaces, punctuation and line breaks. Emoji and accented letters are counted as single visible characters rather than as several code units, so a flag or a heart emoji does not inflate the number the way a naive JavaScript length check would.`,
          `Characters without spaces. The same total with all whitespace removed, which some assignments and translation quotes specify.`,
          `Sentences. Text divided at full stops, question marks, exclamation marks and their Arabic-script equivalents. Abbreviations such as "Dr." or "e.g." can cause a sentence to be counted twice, so treat this figure as an estimate.`,
          `Paragraphs. Blocks of text separated by at least one blank line.`,
          `Lines. The number of line breaks plus one, useful for poems, code comments and captions.`,
          `Reading time. Words divided by 238 words per minute, the average silent reading speed for adults reading non-fiction found in a large 2019 review of reading research by Marc Brysbaert. Fiction is read slightly faster, and technical or unfamiliar material slower.`,
          `Speaking time. Words divided by 140 words per minute, a comfortable pace for a presentation. Conversational speech is often 120 to 160 words per minute, and audiobook narrators typically read at about 150.`
        ),
        p(
          `The tool also lists your most-used words with their share of the text. Use it to spot repeated words, check whether a target keyword appears naturally, and notice when a favourite filler word has crept in too many times.`
        ),
        note(
          `Counts are calculated locally in your browser. There is no upload, no account and no storage, so it is safe to paste drafts, essays and confidential notes.`
        ),
      ],
    },
    {
      id: 'why-counts-differ',
      title: 'Why different programs give slightly different counts',
      blocks: [
        p(
          `Word counting looks simple until you compare tools. The differences come from decisions about what counts as a word, and none of them is universally right.`
        ),
        table(
          ['Situation', 'Typical treatment', 'Effect on the count'],
          [
            'Hyphenated words (mother-in-law)',
            'Most tools count one word',
            'Lower count than splitting on hyphens',
          ],
          [
            'Dashes with no spaces (word—word)',
            'Some tools treat as one word, some as two',
            'Can differ by dozens in a long essay',
          ],
          ['Numbers and dates (12/03/2026)', 'Counted as one word', 'Same in most tools'],
          ['URLs and email addresses', 'Counted as one word', 'Same in most tools'],
          [
            'Headers, footnotes, text boxes',
            'Included or excluded depending on settings',
            'Large differences in formal documents',
          ],
          [
            'Languages without spaces (Chinese, Japanese)',
            'Need dictionary-based segmentation',
            'Basic space-splitting counts the whole line as one word',
          ],
          [
            'Emoji and combined characters',
            'Count as one visible character in modern tools',
            'Older tools may count two or more',
          ]
        ),
        p(
          `If a rule matters, such as a 1,500-word limit on a graded essay, check how the person or system enforcing the limit counts, and leave a margin of two or three percent. Whether the count includes the bibliography, headings, captions and quotations is usually specified in the assignment brief, and it often makes more difference than the choice of counting tool.`
        ),
        p(
          `For languages written in Arabic script, such as Urdu, Arabic and Persian, the word count is based on spaces and Unicode word boundaries, which works well. One practical wrinkle is the zero-width non-joiner used inside some Urdu and Persian words; it does not create a word break in this tool. For Chinese, Japanese and Thai, browsers with Intl.Segmenter support produce reasonable counts, while older browsers fall back to splitting on spaces and will undercount.`
        ),
      ],
    },
    {
      id: 'reading-speaking-time',
      title: 'Reading time and speaking time: how to use them',
      blocks: [
        p(
          `Reading time estimates are useful for planning how much to ask of your audience. Blog posts that display a reading time help visitors decide whether to start; managers appreciate briefings labelled "3 minute read"; and newsletter writers use the figure to keep issues consistent.`
        ),
        p(
          `Different publishers use slightly different speeds. Medium displays an estimate based on 265 words per minute, many news sites assume 200 to 250, and academic research on adult readers finds an average close to 240 for non-fiction and 260 for fiction, with a wide spread between individuals. The 238 figure used here is a balanced middle value. Add 10 to 20 percent for text with many images, tables or code samples, because readers pause on them.`
        ),
        p(
          `Speaking time matters for talks, video scripts and podcasts. At 140 words per minute, a five-minute talk is about 700 words, a ten-minute talk about 1,400, and a twenty-minute keynote about 2,800. Allow extra time for pauses, slides, demonstrations and audience questions. If you will be speaking in a second language or presenting technical material, slow down to 110 to 130 words per minute.`
        ),
        table(
          ['Spoken length', 'Approximate words at 140 wpm', 'Typical use'],
          ['30 seconds', '70', 'Voice message, elevator pitch'],
          ['1 minute', '140', 'Short video, advert voice-over'],
          ['3 minutes', '420', 'Lightning talk, product demo'],
          ['5 minutes', '700', 'Short presentation, toast'],
          ['10 minutes', '1,400', 'Conference session segment'],
          ['20 minutes', '2,800', 'Keynote or lecture block']
        ),
        p(
          `A practical workflow is to write your script, paste it here to get the speaking time, and then trim or extend it until it fits the slot with a minute or two spare. Then read it aloud once with a timer, because real pacing varies with delivery and emphasis.`
        ),
      ],
    },
    {
      id: 'platform-limits',
      title: 'Character limits for posts, messages and search results',
      blocks: [
        p(
          `Many places on the web cap text at a fixed number of characters. The tool shows how many characters remain or how far you are over for five common limits. The numbers below are the figures widely in use at the time of writing. Platforms change limits occasionally, particularly for paid accounts, so check the official help page if the exact number matters to you.`
        ),
        table(
          ['Where', 'Limit', 'Notes'],
          [
            'X (Twitter) post',
            '280 characters',
            'Longer posts are available on some paid plans; links count as a fixed length',
          ],
          [
            'SMS, one segment',
            '160 characters',
            'Applies to the basic GSM-7 alphabet; messages containing Urdu, Arabic, many accented letters or emoji use Unicode and fit only 70 characters per segment',
          ],
          [
            'Meta description (search snippet)',
            'about 155 to 160 characters',
            'Google may show a different snippet and truncates by pixel width rather than by count',
          ],
          [
            'SEO title tag',
            'about 50 to 60 characters',
            'Roughly 600 pixels of display width on desktop results',
          ],
          [
            'Instagram caption',
            '2,200 characters',
            'Only the first lines show before the "more" link',
          ],
          [
            'LinkedIn post',
            'about 3,000 characters',
            'The first 200 or so are visible before truncation in the feed',
          ]
        ),
        p(
          `SMS deserves a closer look because the limit surprises people. A single text message can carry 160 characters using the standard GSM-7 character set. When a message is longer, it is split into parts, each holding 153 characters because some space is used for reassembly information. If even one character outside the GSM-7 set appears, such as a curly quote pasted from a word processor, an emoji, or any Urdu or Arabic letter, the whole message switches to Unicode encoding and each segment holds just 70 characters, or 67 when concatenated. Counting characters before you send a campaign can therefore change the cost significantly.`
        ),
        p(
          `For search results, treat the title and description limits as a design target rather than a hard rule. Put the important words first so that a shortened title still makes sense, write a description that reads as a natural sentence or two, and avoid padding it with keywords. Google rewrites snippets often, so a well-written page matters more than a perfectly measured description.`
        ),
      ],
    },
    {
      id: 'writing-length',
      title: 'How long should your writing be?',
      blocks: [
        p(
          `There is no universal ideal length. The right length is what lets you answer the question completely without padding. Still, a few ranges are useful starting points when you plan a piece.`
        ),
        table(
          ['Type of writing', 'Typical length', 'Planning notes'],
          [
            'Email',
            '50 to 200 words',
            'One purpose per email; put the request in the first two sentences',
          ],
          ['Cover letter', '250 to 400 words', 'Fits on one page; three or four short paragraphs'],
          [
            'Product description',
            '50 to 300 words',
            'Lead with what the product does, then specifications',
          ],
          [
            'Blog post',
            '800 to 2,000 words',
            'Longer for in-depth guides; depth should match the topic',
          ],
          ['Newsletter', '300 to 800 words', 'Mix of one main story and a few links'],
          [
            'School essay',
            '500 to 1,500 words',
            'Follow the brief exactly; the limit is part of the task',
          ],
          ['Academic abstract', '150 to 300 words', 'Many journals set strict maximums'],
          ['Short story', '1,000 to 7,500 words', 'Magazines specify their own ranges'],
          ['Novel', '50,000 to 120,000 words', 'Genre expectations vary widely']
        ),
        p(
          `A double-spaced page in a standard 12-point font holds about 250 to 300 words, and a single-spaced page about 500 to 600. These conversions are rough, but they help when a teacher or client talks in pages.`
        ),
        p(
          `For web content, resist the idea that more words always rank better. Search engines try to surface pages that satisfy a query, and readers leave pages that waste their time. A 600-word page that fully answers a narrow question can outperform a 3,000-word page that wanders. Use word count as a check on coverage, not as a goal in itself.`
        ),
      ],
    },
    {
      id: 'keyword-density',
      title: 'Using the most-used words list, and the truth about keyword density',
      blocks: [
        p(
          `The word-frequency panel lists the eight words you use most, optionally skipping very common words such as "the", "and" and "of". It is useful in three ways.`
        ),
        ol(
          `Spotting repetition. If the same adjective or verb dominates the list, vary your wording. Repetition is a common reason that drafts feel flat.`,
          `Checking focus. For an article on a specific topic, the main topic words should rise to the top. If they do not, the piece may have drifted.`,
          `Auditing keyword use. If you are optimising a page for a phrase, you can see roughly how often the individual words appear and whether the share looks natural.`
        ),
        p(
          `On the last point, there is a persistent myth that pages need a particular keyword density, such as two or three percent, to rank. Search engines do not work that way, and Google has said for years that there is no ideal density. Writing for people in natural language, covering the topic thoroughly, using related terms and clear headings, serves both readers and search. Repeating a phrase to hit a percentage tends to read badly and can look like keyword stuffing, which search quality guidelines discourage.`
        ),
        p(
          `If you do use the percentage figures, treat them as a smell test. A key term at 8 or 10 percent of a short text is probably too repetitive. A key term that never appears in a page that is supposed to be about it may be a sign you have not addressed the topic directly.`
        ),
      ],
    },
    {
      id: 'editing-tips',
      title: 'Editing tips that the numbers can point to',
      blocks: [
        p(
          `Counts become useful when they guide revision. After a first draft, look at the sentence and word totals. Dividing words by sentences gives the average sentence length. For general audiences, an average between 15 and 20 words reads comfortably. Much higher suggests long, tangled sentences; much lower can feel choppy. Variation matters more than the average: mix short sentences for emphasis with longer ones that develop an idea.`
        ),
        p(
          `Paragraph count relative to length is another clue. On screens, paragraphs of two to four sentences are easier to scan than blocks of ten lines. If your text has 1,000 words and only three paragraphs, consider breaking it up.`
        ),
        p(`A simple revision routine, using this tool:`),
        ol(
          `Write the first draft without worrying about length.`,
          `Paste it in and note the word count against your target.`,
          `Cut first: remove throat-clearing openings, repeated points, and qualifiers like "really", "very" and "quite".`,
          `Check the most-used words and vary any that repeat unnaturally.`,
          `Read the result aloud. Use the speaking time to confirm that it fits any slot you have.`,
          `Recount and keep a small margin under any hard limit.`
        ),
        p(
          `If you need to shorten a text by 20 percent, aim to remove whole sentences and weak phrases rather than shaving single words everywhere. Look for passive constructions, repeated explanations and examples that illustrate the same point twice.`
        ),
      ],
    },
    {
      id: 'students-professionals',
      title: 'Who uses a word counter, and for what',
      blocks: [
        ul(
          `Students check essays, abstracts and discussion posts against assignment limits, and estimate the length of presentations.`,
          `Writers and bloggers track chapter and article lengths, and check headlines and meta descriptions against display limits.`,
          `Marketers and social media managers confirm that posts, ad copy and SMS campaigns fit their channel limits before scheduling them.`,
          `Translators and freelancers measure source text to prepare quotes, since many are priced per word or per character.`,
          `Speakers and video creators convert a script into minutes before recording.`,
          `Job seekers keep cover letters and application answers within the maximum a form allows.`,
          `Developers and designers test interface labels and translated strings for length.`
        ),
        p(
          `If you price translation or copywriting work per word, always agree in advance how the count is made, including whether headings, numbers and repeated text are included, and which tool or program is the reference.`
        ),
      ],
    },
    {
      id: 'characters-bytes',
      title: 'Characters, bytes and why storage limits differ from character limits',
      blocks: [
        p(
          `Developers and content managers sometimes meet a limit that looks like a character limit but is really a byte limit. Computers store text as bytes, and the number of bytes needed per character depends on the encoding. In UTF-8, the dominant encoding on the web, plain English letters and digits use one byte each, accented European letters and Arabic-script letters such as those used in Urdu use two bytes, most Chinese, Japanese and Korean characters use three bytes, and many emoji use four. A 100-character Urdu sentence therefore occupies roughly 200 bytes, and a post made mostly of emoji can be several times larger than its character count suggests.`
        ),
        p(
          `This matters in a few everyday situations. Some database columns are defined with a byte length rather than a character length. Certain SMS gateways bill by encoded segments. Some file names and URL slugs have byte limits on particular systems. If a form rejects text that your counter says is under the limit, check whether the limit is expressed in bytes and whether your text contains non-English characters or emoji.`
        ),
        p(
          `A related subtlety is that what a person sees as one character can be several Unicode code points joined together. A family emoji, a flag, or a letter with several stacked accents is a single visible symbol made of multiple code points. This counter reports visible characters, which is what readers experience. Programming languages often report code units or code points instead, which is why the same text can produce different numbers in different tools.`
        ),
        p(
          `When you prepare text for a system with a strict limit, test with a realistic sample, including the least convenient characters your audience will use, rather than relying only on plain English text.`
        ),
      ],
    },
    {
      id: 'privacy',
      title: 'Privacy and how this tool treats your text',
      blocks: [
        p(
          `Drafts often contain sensitive material: unpublished manuscripts, legal wording, performance reviews, client names. The counter is written so that this material never leaves your device. All calculations happen in JavaScript inside the page you are viewing. There is no text field that submits to a server, no analytics on what you type and no saving of drafts. Refreshing or closing the tab clears the text.`
        ),
        p(
          `Because of that design, there is also no recovery if you close the tab by accident. If you are working on something important, keep your master copy in a document editor and use this tool as a quick check. If you use the Paste button, your browser may ask permission to read the clipboard; if you decline, you can paste with the usual keyboard shortcut instead.`
        ),
        p(
          `On shared computers, clear the text box when you finish, and clear any copy left on the clipboard if you handled confidential content.`
        ),
      ],
    },
  ],
  faqs: [
    {
      q: 'How does the counter decide what a word is?',
      a: `It uses the browser's Intl.Segmenter for Unicode word boundaries when available, and falls back to splitting on whitespace otherwise. Contractions and hyphenated compounds count as a single word, similar to common word processors.`,
    },
    {
      q: 'Why is my count different from Microsoft Word or Google Docs?',
      a: `Programs make different choices about dashes, hyphens, numbers, footnotes and text boxes. Differences of one or two percent are normal. If a limit is strict, check which program the recipient uses and leave a small margin.`,
    },
    {
      q: 'Does it work with Urdu, Arabic and other languages?',
      a: `Yes. Counting is Unicode-aware, and sentence detection recognises Arabic-script punctuation such as the Urdu full stop and the Arabic question mark. For languages written without spaces, accuracy depends on your browser's segmenter support.`,
    },
    {
      q: 'What reading speed is used for reading time?',
      a: `238 words per minute, based on research averages for silent reading of non-fiction by adults. Individual speeds vary widely, so treat the result as a guide.`,
    },
    {
      q: 'Is my text saved or uploaded anywhere?',
      a: `No. All counting happens in your browser. Nothing is sent to a server, and the text disappears when you close or refresh the page.`,
    },
    {
      q: 'How many characters is an SMS?',
      a: `One segment holds 160 characters in the basic GSM-7 alphabet, or 70 if the message contains characters outside it, such as emoji or Urdu letters. Longer messages are split into segments of 153 or 67 characters.`,
    },
    {
      q: 'What is a good length for a meta description?',
      a: `Aim for about 150 to 160 characters, written as a clear summary of the page. Google truncates by pixel width and sometimes rewrites the snippet, so focus on accuracy and usefulness rather than hitting an exact count.`,
    },
    {
      q: 'Do emoji count as one character?',
      a: `In this tool, yes: each visible emoji is counted once. Some platforms count emoji as two or more characters, so allow some margin on strict limits.`,
    },
    {
      q: 'Is there a keyword density I should aim for?',
      a: `No. Search engines do not use a target density. Write naturally, cover the topic thoroughly and use the frequency list only to catch awkward repetition.`,
    },
  ],
};
