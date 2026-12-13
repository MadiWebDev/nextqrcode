import { p, ul, ol, note, table, type ToolContent } from './types';

export const content: ToolContent = {
  path: '/json-formatter',
  name: 'JSON Formatter & Validator',
  title: 'JSON Formatter, Validator and Minifier Online',
  description:
    'Paste JSON to format it with clean indentation, validate the syntax with line and column error messages, minify it for production or sort the keys. Private, runs in your browser.',
  badge: 'Developer Tool',
  appCategory: 'DeveloperApplication',
  lead: `Paste JSON to pretty-print it, minify it, sort its keys or check whether it is valid. If the syntax is wrong, the tool shows the error with its line and column so you can fix it quickly. Nothing is uploaded; parsing happens in your browser.`,
  reviewed: 'December 2026',
  sections: [
    {
      id: 'what-it-does',
      title: 'What the JSON formatter does',
      blocks: [
        p(
          `JSON, short for JavaScript Object Notation, is the most common format for sending data between web servers, mobile apps, browsers and configuration files. It is designed to be easy for machines to read and write, which usually means it arrives as one long line with no spaces, a form that is compact but very hard for a person to read. This tool takes that dense text and rearranges it so that structure becomes visible, or does the reverse for production use.`
        ),
        ul(
          `Format (pretty-print): re-indents the data so that each nested object and array starts on its own line. Choose two spaces, four spaces or tab characters, whichever your team uses.`,
          `Minify: removes all insignificant whitespace, producing the smallest valid text. Useful for reducing payload size, embedding JSON in a URL or an attribute, and comparing two documents.`,
          `Validate: checks that the text is valid JSON and reports a summary, including the top-level type, the number of keys, the maximum nesting depth and the input size in bytes. If it is not valid, you get an error message that includes the line and column where the parser stopped.`,
          `Sort keys: orders object keys alphabetically at every level, which makes two versions of a file easier to compare in a diff.`
        ),
        p(
          `Everything is performed by the browser's own JSON parser, so the tool follows the same rules as JavaScript's JSON.parse and JSON.stringify. If your data validates here, it will parse in any browser or in Node.js. Other languages and libraries follow the same specification, though a few accept extensions such as comments, which this tool deliberately rejects because they are not valid JSON.`
        ),
        note(
          `Privacy: your JSON is processed locally in the page. There is no server call, no logging and no storage, so it is reasonable to paste configuration or API responses. As a general habit, avoid pasting real secrets such as passwords, private keys or live access tokens into any online tool.`
        ),
      ],
    },
    {
      id: 'syntax-rules',
      title: 'The JSON syntax rules in one place',
      blocks: [
        p(
          `JSON has a small grammar, which is a strength: there are only a handful of rules to learn. Most syntax errors come from a short list of mistakes, many of which are valid in JavaScript but not in JSON.`
        ),
        table(
          ['Rule', 'Valid JSON', 'Common invalid form'],
          [
            'Keys must be strings in double quotes',
            '{"name": "Ali"}',
            "{name: 'Ali'} or {'name': 'Ali'}",
          ],
          ['Strings use double quotes only', '"hello"', "'hello'"],
          ['No trailing commas', '[1, 2, 3]', '[1, 2, 3,]'],
          ['No comments', '{"a": 1}', '{"a": 1 // note}'],
          ['Numbers have no leading zeros or plus sign', '10, -5, 3.14, 1e3', '010, +5, .5'],
          ['Only three literals', 'true, false, null', 'True, undefined, NaN'],
          [
            'Values: string, number, object, array, boolean, null',
            '{"a": [1, {"b": null}]}',
            'Functions, dates as objects',
          ],
          [
            'Control characters in strings are escaped',
            '"line1\\nline2"',
            'A raw line break inside quotes',
          ]
        ),
        p(
          `The data types are few. A string is text in double quotes with backslash escapes for characters such as the quote, the backslash, the line break (\\n), the tab (\\t) and any Unicode character written as \\uXXXX. A number is a decimal number with an optional fraction and exponent; JSON does not distinguish integers from floating-point numbers, and it has no way to represent infinity or not-a-number. A boolean is true or false in lower case. Null is the explicit absence of a value. An array is an ordered list of values in square brackets. An object is an unordered collection of key-value pairs in curly braces, with each key a string.`
        ),
        p(
          `The specification is formally defined in RFC 8259 and in ECMA-404. A top-level value can be any of the types, not only an object or an array, so the text 42 or "hello" is a valid JSON document on its own in modern parsers, although some older systems expect an object or array at the top.`
        ),
      ],
    },
    {
      id: 'fixing-errors',
      title: 'How to fix the most common JSON errors',
      blocks: [
        p(
          `When the tool reports an error, it quotes the message from the browser's parser and, where possible, adds the line and column. Parser messages differ between browsers; the underlying causes are the same. Look at the reported position and also at the character just before it, because the parser often only notices the problem when it reaches the next token.`
        ),
        ul(
          `"Unexpected token" or "Unexpected character" after a comma or before a closing bracket usually means a trailing comma. Remove the last comma in the list or object.`,
          `"Unexpected token ' in JSON" means single quotes were used. Replace them with double quotes, for both keys and string values.`,
          `"Expected property name or '}'" typically means a key is unquoted or there is a stray comma at the start of an object. Wrap the key in double quotes.`,
          `"Unexpected end of JSON input" means the text stops before the structure is closed, often because of a missing closing bracket or brace, or because the paste was cut off. Count your opening and closing brackets.`,
          `"Unexpected non-whitespace character after JSON" means there is extra text after the document ended, such as two objects pasted back to back, or a stray character. If you have several objects, wrap them in an array with commas between them, or use the JSON Lines format with one object per line and validate each line separately.`,
          `"Bad control character in string literal" means a raw line break or tab inside a string. Replace it with the escape sequence \\n or \\t.`,
          `"Unexpected token u" or "undefined" errors usually come from code, not from the data: something tried to parse the value undefined, which means the source variable was empty. Check the code that supplies the text.`,
          `A byte order mark or invisible characters at the start of a file copied from some editors can also cause an error at position 0 or 1. Retype the first character or save the file as plain UTF-8 without a BOM.`
        ),
        p(
          `If you copied the data from a JavaScript object literal in source code, remember that it may contain unquoted keys, single-quoted strings, comments, trailing commas, functions and undefined values. Those need to be converted before the text counts as JSON. The easiest route in a browser console is to run JSON.stringify(yourObject) and copy the resulting text.`
        ),
        p(
          `If you copied the data from a web page or a document, watch for typographic quotes. Word processors and chat apps convert straight quotes into curly quotes, which look similar but are different characters, and the parser rejects them. Replace them with the plain double quote character.`
        ),
      ],
    },
    {
      id: 'when-to-format-minify',
      title: 'When to format and when to minify',
      blocks: [
        p(
          `Formatted JSON is for people; minified JSON is for machines. Use the formatted form in source control, documentation, configuration files and logs you read by eye. Use the minified form for network responses and storage where size matters.`
        ),
        p(
          `The saving from minification depends on the data. A deeply indented document may shrink by 20 to 40 percent when whitespace is removed, but when the server also uses HTTP compression such as gzip or Brotli, which is standard, the difference in transferred bytes is much smaller, because compression handles repeated whitespace very efficiently. So minification still helps, but compression delivers most of the benefit. If you need substantial size reductions, consider whether the payload contains fields nobody uses, repeated key names that could be avoided, or numbers stored as long strings.`
        ),
        ol(
          `Receive a compact API response and paste it here.`,
          `Press Format to see the structure and find the fields you need.`,
          `Turn on Sort keys if you are comparing it with another version.`,
          `Edit the data in your editor, then paste it back and validate.`,
          `Minify the final text if you need to embed it in a request or a configuration value.`
        ),
        p(
          `Sorting keys can change the order in which a program sees the data, but the JSON specification treats objects as unordered collections of pairs, so a correct consumer should not depend on key order. Arrays, on the other hand, are ordered, and the tool never reorders them. If a system you use does depend on key order, do not sort the data you send to it.`
        ),
      ],
    },
    {
      id: 'numbers-and-precision',
      title: 'Numbers, dates and other values that need care',
      blocks: [
        p(
          `JSON itself does not define a date type, so dates appear as strings, usually in ISO 8601 format such as 2026-12-13T09:30:00Z, or as numbers representing a Unix timestamp. Which one is used is a convention between sender and receiver, so always check the documentation. ISO 8601 strings sort correctly as text and are unambiguous about the time zone when they include a Z or an offset.`
        ),
        p(
          `Numbers deserve more caution. JavaScript, and therefore this tool, stores numbers as 64-bit floating-point values. Whole numbers are exact only up to 9,007,199,254,740,991, known as the maximum safe integer. Larger values, such as 64-bit identifiers used by some databases and social platforms, can silently lose precision when parsed and reformatted. If you see an identifier change in the output, the original value exceeded this limit. The standard remedy is for the API to send large identifiers as strings.`
        ),
        p(
          `Decimals can show similar surprises. Values such as 0.1 and 0.2 cannot be represented exactly in binary floating point, so arithmetic on them can produce results like 0.30000000000000004. Money is better represented as an integer number of minor units, such as cents or paisa, or as a string, to avoid rounding drift.`
        ),
        p(
          `Finally, remember that formatting only changes whitespace and, if you choose it, key order. It never changes values. A number like 1.0 is parsed and written back as 1, which is the same number in JSON, though some systems treat the two differently. If you need to preserve the exact original text of numbers, compare with the original in a text editor.`
        ),
      ],
    },
    {
      id: 'json-vs-others',
      title: 'JSON compared with other data formats',
      blocks: [
        table(
          ['Format', 'Strengths', 'Weaknesses', 'Typical use'],
          [
            'JSON',
            'Simple, widely supported, easy to parse',
            'No comments, no date type, verbose for large tables',
            'Web APIs, configuration, data exchange',
          ],
          [
            'XML',
            'Attributes, namespaces, schemas, comments',
            'Verbose, more complex to parse',
            'Enterprise systems, document formats',
          ],
          [
            'YAML',
            'Readable, supports comments',
            'Whitespace sensitive, subtle parsing pitfalls',
            'Configuration files',
          ],
          [
            'CSV',
            'Compact for flat tables, opens in spreadsheets',
            'No nesting or types, quoting varies',
            'Spreadsheet exports, simple tables',
          ],
          [
            'Protocol Buffers',
            'Compact, fast, typed',
            'Needs a schema, not human readable',
            'High-volume internal services',
          ],
          [
            'JSON Lines',
            'One record per line, streamable',
            'Not a single JSON document',
            'Logs, large datasets',
          ]
        ),
        p(
          `JSON became dominant for web APIs because it maps directly to the data structures of most programming languages, is readable, and is natively supported by browsers. Its simplicity has trade-offs, mainly the lack of comments and of a standard date representation. Configuration formats that allow comments, such as YAML or TOML, are often preferred for files edited by humans, while JSON dominates machine-to-machine communication.`
        ),
        p(
          `Some tools accept a relaxed variant often called JSON5 or JSONC, which permits comments, trailing commas and unquoted keys. Those variants are convenient for configuration, but they are not JSON, and standard parsers reject them. If you need to convert such a file for a strict consumer, remove the comments and trailing commas first, then validate here.`
        ),
      ],
    },
    {
      id: 'security-practices',
      title: 'Good practice when working with JSON data',
      blocks: [
        ul(
          `Treat JSON from unknown sources as untrusted input. Parsing it is safe, but the values may be malformed, enormous or deliberately misleading, so validate fields before using them.`,
          `Never evaluate JSON with eval or by inserting it unescaped into a page. Use a proper parser, as browsers and languages provide.`,
          `Do not put secrets, passwords or personal data in examples you share publicly. Replace them with placeholders before pasting into a forum or issue tracker.`,
          `When embedding JSON inside an HTML script block, escape the characters that could end the block early, in particular the sequence that closes a script element.`,
          `Define and document a schema for important data. JSON Schema lets you describe the allowed fields and types and validate data automatically in your build or at runtime.`,
          `Keep API responses consistent: the same field should always have the same type, and absent values should be represented consistently, either as null or as an omitted key.`,
          `Use clear, stable key names. Changing a key name is a breaking change for every consumer.`
        ),
        p(
          `If you maintain an API, formatting sample responses in your documentation with this tool helps readers, and sorting the keys keeps examples consistent when you update them.`
        ),
      ],
    },
    {
      id: 'schema-and-tools',
      title: 'Going further: JSON Schema, command-line tools and editors',
      blocks: [
        p(
          `A formatter answers the question "is this text valid JSON?". A different question is "is this the JSON my program expects?". JSON Schema is a vocabulary for describing the shape of a document: which properties exist, their types, which are required, allowed ranges and patterns. With a schema, a validation library can reject a payload with a missing email field or a negative quantity before it reaches your business logic. Many API description formats, including OpenAPI, build on JSON Schema, so the effort of writing one pays off in documentation and tests too.`
        ),
        p(
          `For large files or repeated tasks, command-line tools are faster than a web page. The widely used jq program can filter, transform and format JSON from the terminal, and most languages ship a JSON module for the same job. In Python, json.tool offers a one-line pretty-printer, and in Node.js you can read a file and write it back with JSON.stringify and an indent argument. Pipelines that process millions of records usually use JSON Lines, where each line is a separate JSON document, so a program can stream through the file without loading it all into memory.`
        ),
        p(
          `Code editors also help. Most editors highlight JSON syntax errors as you type, fold nested sections so you can navigate long documents, and format on save with a configurable indent. Setting a consistent indent and key order in your project, and enforcing it with a formatter in your build, avoids noisy diffs where a whole file changes because one person used tabs and another used spaces.`
        ),
        p(
          `Use this page when you need a quick, private check without installing anything: a snippet from a bug report, a response copied from a browser panel, or a configuration value you want to read. For anything repeated, automate it.`
        ),
      ],
    },
    {
      id: 'troubleshooting-workflow',
      title: 'A reliable workflow for debugging a failing payload',
      blocks: [
        p(`When a request fails and you suspect the data, a methodical approach saves time.`),
        ol(
          `Capture the exact text of the request or response from your browser's network panel, your logs or a tool such as curl. Copy the raw body, not a pretty-printed view that may already have altered it.`,
          `Paste it here and press Validate. If it is invalid, the position tells you where the parser stopped.`,
          `Fix the first error only, then validate again. A single error can cause the parser to report many misleading follow-up errors, so fix one at a time.`,
          `Once valid, press Format and read the structure. Check field names, types, nesting and array lengths against the documentation.`,
          `Compare with a known good example. Sort keys on both and compare them in a text diff tool to spot missing or extra fields.`,
          `Check numbers that look suspicious, particularly very long integers, and strings that should be numbers, or the reverse.`,
          `If the data is valid and still rejected, the problem is probably the schema, not the syntax: a required field is missing, a value is out of range, or the content type header is wrong.`
        ),
        p(
          `Remember that valid syntax does not mean correct data. This tool tells you whether the text is well formed. It cannot tell you whether the values mean what your application expects.`
        ),
      ],
    },
  ],
  faqs: [
    {
      q: 'What does a JSON formatter do?',
      a: `It parses JSON text and writes it back with consistent indentation and line breaks so the structure is easy to read. This tool can also minify the text, validate it and sort keys.`,
    },
    {
      q: 'Why does my JSON say invalid?',
      a: `The most common causes are trailing commas, single quotes instead of double quotes, unquoted keys, comments, and missing or extra brackets. The error message includes the line and column to help you find the problem.`,
    },
    {
      q: 'Is it safe to paste my JSON here?',
      a: `The tool runs entirely in your browser and does not send your data anywhere. Even so, avoid pasting real passwords, private keys or live tokens into any online tool.`,
    },
    {
      q: 'Does formatting change my data?',
      a: `It changes only whitespace and, if you enable sorting, the order of object keys. Values are unchanged, with the exception that numbers are normalised, for example 1.0 is written as 1, and very large integers beyond 9,007,199,254,740,991 can lose precision.`,
    },
    {
      q: 'Can JSON have comments?',
      a: `No. Standard JSON does not allow comments. Some tools accept JSONC or JSON5, but a strict parser, including this one, will reject them.`,
    },
    {
      q: 'What is the difference between JSON and a JavaScript object?',
      a: `JSON is a text format with strict rules: double-quoted keys and strings, no comments, no trailing commas and no functions or undefined values. A JavaScript object literal in code is more flexible.`,
    },
    {
      q: 'How do I sort JSON keys?',
      a: `Tick Sort keys A–Z and press Format or Minify. Keys are sorted alphabetically at every nesting level. Arrays keep their original order.`,
    },
    {
      q: 'What is the size limit?',
      a: `There is no fixed limit, but very large documents of tens of megabytes may slow your browser, because the whole text is parsed in memory. For huge files, use a command-line tool such as jq.`,
    },
    {
      q: 'Why did a long ID number change?',
      a: `JavaScript stores numbers as 64-bit floats, which are exact only up to 9,007,199,254,740,991. Larger integers lose precision when parsed. APIs should send such identifiers as strings.`,
    },
  ],
};
