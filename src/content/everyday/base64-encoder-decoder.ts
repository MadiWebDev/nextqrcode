import { p, ul, ol, note, table, type ToolContent } from './types';

export const content: ToolContent = {
  path: '/base64-encoder-decoder',
  name: 'Base64 Encoder & Decoder',
  title: 'Base64 Encoder and Decoder with UTF-8 and URL-Safe Support',
  description:
    'Encode text to Base64 or decode Base64 back to text, with correct UTF-8 handling for Urdu, Arabic, accents and emoji, a URL-safe option and clear error messages. Private and runs in your browser.',
  badge: 'Developer Tool',
  appCategory: 'DeveloperApplication',
  lead: `Convert text to Base64 and back instantly. The tool handles UTF-8 properly so non-English text and emoji round-trip correctly, offers the URL-safe alphabet used by JWTs and web addresses, and explains errors in plain language. Your input never leaves your browser.`,
  reviewed: 'December 2026',
  sections: [
    {
      id: 'what-is-base64',
      title: 'What Base64 is and why it exists',
      blocks: [
        p(
          `Base64 is a way of writing any sequence of bytes using only 64 ordinary printable characters: the uppercase letters A to Z, the lowercase letters a to z, the digits 0 to 9, and the two symbols plus and slash. A 65th character, the equals sign, is used for padding at the end. Because every one of those characters survives copying, pasting, email, HTML and JSON without being altered or rejected, Base64 lets you move binary data, such as an image, a file or an encryption key, through systems that were designed only for text.`
        ),
        p(
          `The need arose in the early days of email. The original email system could only carry 7-bit ASCII text, so attachments such as pictures had to be converted into a text-safe form before sending and converted back on arrival. Base64, standardised for this purpose in the MIME specifications and later formalised in RFC 4648, became the common solution, and it has stayed in use ever since. Today you meet it in data URIs, authentication headers, JSON Web Tokens, email attachments, certificates and keys in PEM files, configuration values and API payloads.`
        ),
        p(
          `It is important to be clear about what Base64 is not. It is an encoding, not encryption and not compression. Anyone can decode a Base64 string in seconds, as this page demonstrates, so it provides no secrecy at all. And it makes data larger, not smaller, by about a third. Treat Base64 as packaging: a way to carry data safely, not a way to protect it.`
        ),
        note(
          `Because decoding Base64 is trivial, never rely on it to hide passwords, tokens or personal data. If something is Base64 encoded in a URL, a cookie or a log, assume that anyone who sees it can read it.`
        ),
      ],
    },
    {
      id: 'how-it-works',
      title: 'How Base64 encoding works, step by step',
      blocks: [
        p(
          `The method is simple enough to do by hand. The data is processed in groups of three bytes, which is 24 bits. Those 24 bits are split into four groups of 6 bits. Each 6-bit group is a number from 0 to 63, which is used as an index into the Base64 alphabet to select one character. So three bytes become four characters.`
        ),
        p(
          `Take the three letters "Man". In ASCII they are the bytes 77, 97 and 110, which in binary are 01001101, 01100001 and 01101110. Joined together the 24 bits are 010011010110000101101110. Split into four 6-bit groups they become 010011, 010110, 000101 and 101110, which are the numbers 19, 22, 5 and 46. In the Base64 alphabet, index 19 is T, 22 is W, 5 is F and 46 is u. The result is TWFu, the standard textbook example.`
        ),
        p(
          `What if the input is not a multiple of three bytes? The final group is padded with zero bits to make full 6-bit groups, and equals signs are added so the output length is a multiple of four. Two input bytes produce three characters followed by one equals sign, and one input byte produces two characters followed by two equals signs. For example, "Ma" encodes to TWE= and "M" encodes to TQ==. Decoders use the padding to know how many bytes the final group contained.`
        ),
        table(
          ['Input', 'Base64 output', 'Why'],
          ['Man', 'TWFu', 'Exactly three bytes, no padding'],
          ['Ma', 'TWE=', 'Two bytes, one padding character'],
          ['M', 'TQ==', 'One byte, two padding characters'],
          ['Hello', 'SGVsbG8=', 'Five bytes: one full group plus two bytes'],
          ['QR Studio', 'UVIgU3R1ZGlv', 'Nine bytes: three full groups'],
          ['admin:secret', 'YWRtaW46c2VjcmV0', 'Twelve bytes, used in HTTP Basic authentication']
        ),
        p(
          `Decoding reverses the process: each character is converted to its 6-bit value, four characters give 24 bits, and those are regrouped into three bytes. The tool does this for you, and it also tolerates missing padding and line breaks in the input, which are common in copied text.`
        ),
      ],
    },
    {
      id: 'size-overhead',
      title: 'How much bigger does Base64 make data?',
      blocks: [
        p(
          `Every three bytes become four characters, so Base64 output is about 33 percent larger than the input. The exact length is four times the input length divided by three, rounded up. For very short inputs the padding makes the overhead larger in percentage terms.`
        ),
        table(
          ['Input size', 'Base64 size', 'Overhead'],
          ['1 byte', '4 characters', '300%'],
          ['3 bytes', '4 characters', '33.3%'],
          ['100 bytes', '136 characters', '36%'],
          ['1,000 bytes', '1,336 characters', '33.6%'],
          ['1 MB (1,048,576 bytes)', '1,398,104 characters', '33.3%']
        ),
        p(
          `This overhead has practical consequences. Embedding a 300 KB image as Base64 inside a web page adds about 400 KB to the page, and that data cannot be cached separately from the page. Small icons are often fine to inline, since the saving of one network request can outweigh the extra bytes, but large images are almost always better served as separate files. Sending files through a JSON API as Base64 strings also inflates the payload and uses more memory on both ends, so for large uploads a multipart request or a direct upload URL is more efficient.`
        ),
        p(
          `Compression can offset part of the cost. Base64 text compresses with gzip or Brotli, but only to about the original size, because the underlying data is already close to random if it was a compressed image or an archive. Do not expect Base64 plus compression to beat sending the raw bytes.`
        ),
      ],
    },
    {
      id: 'utf8',
      title: 'Text, UTF-8 and why Urdu, Arabic and emoji need care',
      blocks: [
        p(
          `Base64 operates on bytes, but people think in text. To encode a piece of text you first need to turn it into bytes using a character encoding, and the receiver must use the same encoding to turn the bytes back into text. On the web, the standard is UTF-8, which represents English letters in one byte each, accented letters and Arabic-script letters in two bytes, most Chinese, Japanese and Korean characters in three, and emoji in four.`
        ),
        p(
          `Many simple Base64 snippets fail on non-English text. The browser function btoa, which is the usual way to encode in JavaScript, only accepts characters in the range of the first 256 code points. Passing it an Urdu word or an emoji throws an error, and some code works around this incorrectly by using an escape trick that produces output other tools cannot decode. This page first converts your text to UTF-8 bytes with the standard TextEncoder, then encodes those bytes, and on the way back decodes strictly as UTF-8, so every language and emoji round-trips correctly.`
        ),
        p(
          `For example, the Arabic word مرحبا encodes to 2YXYsdit2KjYpw==, which decodes back to the same word in any UTF-8 aware tool. If you decode text produced by a system that used a different encoding, such as Windows-1252 or UTF-16, the result may show strange characters or the tool may report an error. In that case the data is valid Base64 but not valid UTF-8 text, which is the typical sign of binary data such as an image or an archive.`
        ),
      ],
    },
    {
      id: 'url-safe',
      title: 'Standard Base64 versus URL-safe Base64',
      blocks: [
        p(
          `The standard alphabet uses plus and slash, and both have special meanings in web addresses: a plus can be read as a space in a query string, and a slash separates path segments. The equals sign is also used in query parameters. To avoid constant percent-encoding, RFC 4648 defines a URL-safe variant, often called base64url, that replaces the plus with a hyphen and the slash with an underscore, and frequently omits the trailing padding.`
        ),
        table(
          ['Feature', 'Standard Base64', 'Base64url'],
          ['Characters 62 and 63', '+ and /', '- and _'],
          ['Padding', 'Usually kept (=)', 'Often removed'],
          ['Safe in URLs and file names', 'Not without escaping', 'Yes'],
          [
            'Typical uses',
            'Email attachments, data URIs, PEM files',
            'JWTs, URL parameters, some APIs and QR payloads',
          ]
        ),
        p(
          `As an example, the bytes for the text "?>>>" encode to Pz4+Pg== in standard Base64 and Pz4-Pg== in the URL-safe form. When decoding, this tool accepts either alphabet and restores missing padding, so you can paste a token or URL fragment directly. When encoding, tick the URL-safe option when the result will be placed in a link, a cookie, a file name or a token. Untick Keep padding if the receiving system expects unpadded values, as JSON Web Tokens do.`
        ),
      ],
    },
    {
      id: 'use-cases',
      title: 'Where you will meet Base64 in practice',
      blocks: [
        ul(
          `Data URIs. A small image or font can be embedded directly in HTML or CSS as data:image/png;base64, followed by the encoded bytes. This avoids an extra request but increases page size.`,
          `HTTP Basic authentication. The Authorization header contains the word Basic followed by the Base64 encoding of username:password. For example, admin:secret becomes YWRtaW46c2VjcmV0. It is trivially reversible, which is why Basic authentication must only be used over HTTPS.`,
          `JSON Web Tokens. A JWT has three Base64url parts separated by dots: a header, a payload and a signature. The header {"alg":"HS256","typ":"JWT"} encodes to eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9. Anyone can decode the first two parts to read the claims, so never put secrets in a token payload. Only the signature protects integrity.`,
          `Email attachments. MIME email encodes binary attachments as Base64, wrapped at 76 characters per line, which is why decoders must tolerate line breaks.`,
          `Cryptographic material. PEM files for certificates and keys contain Base64 between header and footer lines. API keys and secrets are often distributed as Base64 strings.`,
          `APIs and configuration. Services accept files or binary values as Base64 strings inside JSON, and tools like Kubernetes store secret values as Base64, which is encoding for transport, not protection.`,
          `QR codes. Binary payloads are sometimes Base64 encoded so that they can be carried in a text QR code, though QR codes can also store binary data directly. The extra third of size reduces how much data fits, so check the capacity before encoding.`
        ),
        p(
          `If you generate QR codes, you can use this tool to prepare or inspect an encoded payload, then paste the result into one of our QR generators. Keep payloads short, because each extra character makes the code denser and harder to scan.`
        ),
      ],
    },
    {
      id: 'errors',
      title: 'Troubleshooting Base64 errors',
      blocks: [
        p(`When decoding fails, the cause is usually one of a small number of problems.`),
        ul(
          `Invalid characters. Base64 contains only letters, digits, plus, slash and equals signs, or hyphen and underscore in the URL-safe form. A stray quote, comma, bracket or a prefix such as data:image/png;base64, must be removed before decoding. Copied text from chat apps sometimes includes invisible characters or smart punctuation.`,
          `Incorrect length. The length of the cleaned string, once padded, must be a multiple of four. A length that leaves a remainder of one character is never valid, which usually means the string was truncated during copying.`,
          `Spaces and line breaks. The tool ignores them, but some strict decoders in code do not. Strip whitespace first if your program complains.`,
          `Wrong alphabet. A URL-safe string given to a standard decoder will fail on hyphens and underscores, and the reverse is also true. This tool accepts both.`,
          `Result looks like garbage. The Base64 was valid, but the original bytes were not UTF-8 text. It may be an image, a PDF, a compressed file or an encrypted value. Decode it to a file with a suitable tool instead.`,
          `Double encoding. If decoding the result produces another Base64-looking string, the data was encoded twice. Use the Use as input button to decode again.`,
          `Unexpected extra characters at the start. In some data URIs the encoded part begins after the comma; copy only the part after it.`
        ),
        p(
          `If the string came from code and decodes fine here but fails there, compare the alphabet, the padding rule and whether the library expects line breaks or not. In many languages the strict decoder and the lenient decoder behave differently.`
        ),
      ],
    },
    {
      id: 'in-code',
      title: 'Base64 in code and on the command line',
      blocks: [
        p(
          `Every mainstream language has Base64 support in its standard library, so you rarely need to write the algorithm yourself. The important detail is always the same: convert text to bytes first, and be explicit about the encoding and the alphabet.`
        ),
        ul(
          `JavaScript in the browser: use TextEncoder to turn a string into UTF-8 bytes, convert the bytes to a binary string, then call btoa. To decode, call atob, convert to a byte array and use TextDecoder. Calling btoa directly on text with non-Latin characters throws an error.`,
          `Node.js: Buffer.from(text, 'utf8').toString('base64') encodes, and Buffer.from(encoded, 'base64').toString('utf8') decodes. Recent versions also accept 'base64url' as an encoding name for the URL-safe form.`,
          `Python: the base64 module provides b64encode and b64decode for the standard alphabet and urlsafe_b64encode and urlsafe_b64decode for the URL-safe one. They work on bytes, so call encode('utf-8') on strings first.`,
          `Command line on Linux and macOS: echo -n "text" | base64 encodes and base64 --decode (or -d on Linux, -D on some older macOS versions) decodes. Use echo -n so that a trailing newline does not become part of the data.`,
          `PowerShell on Windows: [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("text")) encodes, and [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String("...")) decodes.`
        ),
        p(
          `A subtle bug appears when text is encoded with a trailing newline on one side and not on the other. The resulting Base64 differs, which breaks comparisons and signatures. When two systems disagree on a value that looks identical, decode both here and compare the exact bytes, paying attention to line endings and invisible characters.`
        ),
        p(
          `Another common issue is line wrapping. Some tools, particularly older command-line programs and email libraries, insert a line break every 76 characters. Others produce a single long line. A decoder that follows the standard ignores the breaks, but strict ones do not, so remove the line breaks if a service rejects your value. Using this page to check what your own code produces, and to see exactly what a token or header decodes to, is a quick way to spot such differences without writing any test code.`
        ),
      ],
    },
    {
      id: 'alternatives',
      title: 'Base64 compared with other encodings',
      blocks: [
        table(
          ['Encoding', 'Size overhead', 'Characters used', 'Typical use'],
          ['Base64', 'about 33%', '64 characters plus padding', 'Email, data URIs, tokens, PEM'],
          ['Base64url', 'about 33%', 'Base64 with - and _', 'JWTs, URLs, file names'],
          [
            'Base32',
            'about 60%',
            'A–Z and 2–7',
            'One-time password secrets, case-insensitive systems',
          ],
          ['Hexadecimal', '100%', '0–9 and a–f', 'Hashes, colours, debugging'],
          ['Base85 / Ascii85', 'about 25%', '85 printable characters', 'PDF and PostScript data'],
          ['Percent-encoding', 'Varies, up to 200%', 'Reserved characters as %XX', 'URL components']
        ),
        p(
          `Base64 strikes a practical balance of compactness and compatibility, which is why it dominates. Hexadecimal is easier to read and compare, so it is the standard way to show hashes, at twice the size. Base32 is case insensitive and avoids ambiguous characters, which makes it suitable for values that people type or read aloud, such as the secret shared when setting up two-factor authentication in an authenticator app.`
        ),
        p(
          `Whenever you choose an encoding for your own project, ask who or what will read it. If a machine in the middle might alter case or whitespace, choose one that is robust to that. If humans will type it, prefer a smaller alphabet without look-alike characters.`
        ),
      ],
    },
    {
      id: 'safe-use',
      title: 'Using Base64 safely',
      blocks: [
        ol(
          `Remember that Base64 is not secret. If data needs protection, encrypt it with a modern, well-reviewed library and then Base64 encode the ciphertext for transport.`,
          `Use HTTPS whenever credentials or tokens are sent, whether or not they are Base64 encoded.`,
          `Do not paste live secrets into any online tool unless you trust it. This tool runs locally, but your browser extensions, shared screens or clipboard history may still expose what you paste.`,
          `Validate decoded data before using it. A decoded value is untrusted input like any other: check its length, type and content.`,
          `Limit the size of Base64 inputs your own services accept, since large values consume memory and can be abused to slow a server.`,
          `Prefer binary uploads over Base64 for large files, and set clear size limits.`
        ),
        p(
          `With those habits, Base64 is a safe and reliable tool for moving data through systems that only understand text. Use this page to encode and decode quickly, to inspect what a token or header really contains, and to prepare compact text payloads, and keep the golden rule in mind: encoding is not encryption.`
        ),
      ],
    },
  ],
  faqs: [
    {
      q: 'What is Base64 used for?',
      a: `It represents binary data as plain text so that it can travel through systems built for text, such as email, JSON, HTML, URLs and HTTP headers. Common examples are data URIs, email attachments, JWTs and authentication headers.`,
    },
    {
      q: 'Is Base64 encryption?',
      a: `No. It is a reversible encoding that anyone can decode without a key. It provides no confidentiality, so never use it to hide sensitive information.`,
    },
    {
      q: 'Why does Base64 end with equals signs?',
      a: `The equals signs are padding. Base64 works on groups of three bytes. When the input does not fill the last group, one or two equals signs pad the output to a multiple of four characters.`,
    },
    {
      q: 'Why is the Base64 output longer than the input?',
      a: `Every three bytes become four characters, so the output is about 33 percent larger than the input, plus a little for padding.`,
    },
    {
      q: 'What is URL-safe Base64?',
      a: `It replaces plus with a hyphen and slash with an underscore, and often drops padding, so the result can be used in URLs and file names without escaping. JSON Web Tokens use this form.`,
    },
    {
      q: 'Does the tool support Urdu, Arabic and emoji?',
      a: `Yes. Text is converted to UTF-8 bytes before encoding, and decoding is strict UTF-8, so all languages and emoji survive a round trip.`,
    },
    {
      q: 'Why does decoding show an error or strange characters?',
      a: `The input may contain characters outside the Base64 alphabet, may be truncated, or may represent binary data such as an image rather than text. Remove prefixes like data:image/png;base64, and check that the string was copied completely.`,
    },
    {
      q: 'Can I encode a file or image here?',
      a: `This tool is designed for text. Files need to be read as binary data, which is better handled by a file-based tool or a command such as base64 on the command line.`,
    },
    {
      q: 'Is my input sent to a server?',
      a: `No. Encoding and decoding happen in your browser, and nothing is uploaded, logged or stored.`,
    },
  ],
};
