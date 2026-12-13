import { p, ul, ol, note, table, type ToolContent } from './types';

export const content: ToolContent = {
  path: '/password-generator',
  name: 'Password Generator',
  title: 'Free Strong Password Generator with Strength Estimate',
  description:
    'Generate strong random passwords in your browser with adjustable length and character sets, see the entropy in bits and an offline crack-time estimate, and learn how to build safer password habits.',
  badge: 'Security Tool',
  appCategory: 'SecurityApplication',
  lead: `Create a random password of 8 to 64 characters, choose which character types to include, and see how many bits of entropy it carries. Everything runs locally in your browser using the Web Crypto API, so nothing you generate is sent to us or stored.`,
  reviewed: 'December 2026',
  sections: [
    {
      id: 'how-it-works',
      title: 'How this password generator works',
      blocks: [
        p(
          `This tool builds a password one character at a time from the character types you select. Each character is picked using the browser's cryptographically secure random number generator, the same source used for encryption keys, rather than the ordinary Math.random function that many simple generators rely on. Math.random is designed for speed and games, not for secrets, and its output can in some cases be predicted if an attacker observes enough of it. A secure generator removes that weakness.`
        ),
        p(
          `There is a second, subtler detail. A naive way to pick a random item from a list of 62 characters is to take a random number and use the remainder after dividing by 62. Unless the random number range divides evenly by 62, this slightly favours the first few characters. The effect is small, but it is real bias, and it is entirely avoidable. This generator uses rejection sampling: if the random number falls in the uneven tail, it is thrown away and a new one is drawn. Every allowed character therefore has exactly the same chance of appearing in every position.`
        ),
        p(
          `When you tick several character types, the generator first guarantees that at least one character from each selected type is present, then fills the remaining positions from the combined pool, and finally shuffles the whole result with an unbiased Fisher-Yates shuffle. This matters because many websites still insist on rules such as "at least one number and one symbol". A password that satisfies the rule by construction will not be rejected at sign-up, and the shuffle ensures the guaranteed characters do not always land at the start.`
        ),
        p(
          `The strength panel shows two figures. The first is entropy in bits, calculated as the password length multiplied by the base-2 logarithm of the pool size. The second is an estimate of how long an attacker would need, on average, to guess the password offline at ten billion guesses per second. Both numbers describe a password that was chosen uniformly at random by a machine. They do not apply to a password you invented yourself, because human-chosen passwords are far more predictable than random ones of the same length.`
        ),
        note(
          `Nothing is uploaded. The generator is plain JavaScript that runs on your device. If you disconnect from the internet after the page has loaded, it keeps working.`
        ),
      ],
    },
    {
      id: 'length-vs-complexity',
      title: 'Why length matters more than complexity',
      blocks: [
        p(
          `For many years the standard advice was to mix upper and lower case letters, digits and symbols, and to change the result every few months. That advice produced passwords such as "P@ssw0rd1!" which look complicated but are among the first guesses any cracking tool tries. Modern guidance has moved away from composition rules. The US National Institute of Standards and Technology, in its digital identity guidelines (SP 800-63B), recommends that services allow long passwords, check new passwords against lists of known compromised ones, and stop forcing periodic changes and arbitrary composition rules.`
        ),
        p(
          `The reason is arithmetic. Each extra character multiplies the number of possibilities by the size of the pool, so the search space grows exponentially with length but only linearly with the pool size. Going from 62 possible characters (letters and digits) to 94 (adding symbols) increases the strength of each position by about 0.6 bits. Adding one more character to the password adds almost 6 bits for a letters-and-digits pool and about 6.5 bits for the full pool. Four extra characters are worth far more than a symbol requirement.`
        ),
        p(
          `A concrete comparison makes the point. An eight-character password drawn from all 94 printable ASCII characters carries about 52 bits of entropy. A twelve-character password using only letters and digits carries about 71 bits. The second one has no symbols at all, yet it is roughly half a million times harder to guess by brute force, simply because it is four characters longer. If a site limits the character set, use the longest password it accepts rather than hunting for a way to fit in a symbol.`
        ),
        p(
          `That is why the length slider defaults to 16. At 16 characters from the full pool the entropy is about 105 bits, which is beyond the reach of any realistic brute-force attack. For most accounts anything from 14 to 20 random characters is comfortable. Going to 32 or 64 characters is useful for credentials that a password manager fills in automatically, because you never type them and so the inconvenience costs nothing.`
        ),
      ],
    },
    {
      id: 'entropy-explained',
      title: 'Entropy and crack-time estimates, explained',
      blocks: [
        p(
          `Entropy measures unpredictability in bits. A password with n bits of entropy is one of 2 to the power n equally likely possibilities, so an attacker who has to try them in order will, on average, find it after trying half of them. Adding one bit doubles the work. Adding ten bits multiplies it by about a thousand.`
        ),
        p(
          `The table below shows the entropy of several password styles and the average time to find each one under two different assumptions. The "fast" column assumes 10 billion guesses per second, which is plausible against passwords stored with a weak, quick hash such as unsalted MD5 or SHA-1 when an attacker has a rack of graphics cards. The "slow" column assumes 10 thousand guesses per second, closer to what an attacker achieves against a properly configured slow hash such as bcrypt, scrypt or Argon2. The figures are averages, not guarantees, and they are calculated from the formulas above.`
        ),
        table(
          ['Password style', 'Entropy', 'Fast hash (1e10/s)', 'Slow hash (1e4/s)'],
          ['8 digits', '26.6 bits', 'instant', '1.4 hours'],
          ['8 lowercase letters', '37.6 bits', '10 seconds', '121 days'],
          ['8 characters, all 94 symbols', '52.4 bits', '3.5 days', '9,658 years'],
          ['10 characters, all 94 symbols', '65.5 bits', '85 years', '85 million years'],
          ['12 letters and digits', '71.5 bits', '5,112 years', '5.1 billion years'],
          ['12 characters, all 94 symbols', '78.7 bits', '754,050 years', '754 billion years'],
          [
            '16 characters, all 94 symbols',
            '104.9 bits',
            'trillions of years',
            'effectively never',
          ],
          ['6 random diceware words', '77.5 bits', '350,270 years', '350 billion years'],
          ['7 random diceware words', '90.5 bits', '2.7 billion years', 'effectively never']
        ),
        p(
          `Two cautions apply. First, these numbers only describe attacks that guess the password directly. Most real-world compromises skip guessing entirely, as the next section explains. Second, the figures assume the password is random. A password such as "Summer2024!" has a tiny effective entropy no matter how many character types it uses, because attackers' dictionaries and rule sets already contain patterns like word, season, year and symbol.`
        ),
        p(
          `As a practical target, aim for at least 75 bits for ordinary accounts and 100 bits or more for anything that guards money, your email or your password manager. Your email account deserves special care because it is the recovery route for almost every other account you own.`
        ),
      ],
    },
    {
      id: 'how-attackers-work',
      title: 'How attackers actually get passwords',
      blocks: [
        p(
          `Understanding the real threats helps you spend your effort where it matters. Pure brute force against a well-designed login page is the least common route, because sites limit attempts and lock accounts. The methods below are far more common.`
        ),
        ul(
          `Credential stuffing. When one website is breached, the leaked email and password pairs are tried automatically on banking, shopping, email and social sites. If you reuse a password, one weak site compromises every account that shares it. This is the single biggest reason to use a different password everywhere.`,
          `Phishing. A convincing fake login page or message tricks you into typing the password yourself. Length and randomness do nothing against phishing, which is why two-factor authentication and passkeys matter so much.`,
          `Offline cracking of stolen databases. If a site's password database is stolen, attackers can test guesses at full speed on their own hardware. This is where entropy and the quality of the site's hashing both count. A random 16-character password survives this scenario; a short or predictable one does not.`,
          `Dictionary and rule-based guessing. Cracking tools combine lists of leaked passwords, words, names and dates with rules such as capitalising the first letter, appending digits and replacing letters with symbols. Human-made passwords fall quickly to these rules.`,
          `Malware and keyloggers. Software on an infected device records what you type or reads saved browser data. No password strength helps here; keeping devices updated and being careful with downloads does.`,
          `Shoulder surfing and shared devices. Someone watches you type or uses a computer where you left a session open. Screen locks and signing out on shared machines handle this.`
        ),
        p(
          `Notice that a strong random password directly defeats only two of these six: offline cracking and dictionary guessing. Uniqueness defeats credential stuffing. Two-factor authentication and passkeys blunt phishing and many stolen-password cases. Good password hygiene is a combination, not a single trick.`
        ),
      ],
    },
    {
      id: 'password-manager',
      title: 'Building a habit that actually works: a password manager',
      blocks: [
        p(
          `Nobody can memorise dozens of unique 16-character random strings, and nobody should try. A password manager solves the problem by remembering them for you. You protect the manager with one strong master password, and it creates, stores and fills a different password for every site.`
        ),
        p(
          `Reputable managers encrypt your vault on your device before anything is synced, so the company storing it cannot read it. Browsers and operating systems now include built-in managers that are a reasonable starting point; dedicated managers add features such as secure sharing, emergency access and breach monitoring. Whichever you choose, the important parts are that it generates unique passwords, fills them only on the correct website address (which helps against phishing), and is protected by a strong master password plus two-factor authentication.`
        ),
        p(`A sensible set-up in a few steps:`),
        ol(
          `Choose a manager and create a long master password, ideally a passphrase of six or more random words that you can type from memory.`,
          `Turn on two-factor authentication for the manager itself and store its recovery key somewhere physically safe, such as a printed copy in a drawer or safe.`,
          `Start with your email account, your bank and your phone carrier. Replace each password with a freshly generated one from this tool or the manager's own generator.`,
          `Work through other important accounts over the following weeks, replacing reused passwords first. You do not need to do everything in one sitting.`,
          `Turn on two-factor authentication wherever it is offered, starting with email and financial accounts.`
        ),
        p(
          `Use this generator when you want to see the settings, copy a password into a form manually, or create something on a device without your manager. For day-to-day use, the manager's built-in generator is usually quicker because it saves the result for you.`
        ),
      ],
    },
    {
      id: 'passphrases',
      title: 'Passwords you can remember: passphrases and the dice method',
      blocks: [
        p(
          `A few passwords still have to live in your head: the master password for your manager, the login for your computer, and perhaps the code that unlocks your phone. For these, a random passphrase is easier to remember than a random string of symbols and can be just as strong.`
        ),
        p(
          `The classic method is called Diceware. You roll physical dice to pick words from a list of 7,776 words, one word for every five dice rolls. Because each word is chosen from 7,776 equally likely options, each word contributes about 12.9 bits of entropy. Six words give about 77 bits and seven words give about 90 bits, as the table above shows. The strength comes from the words being chosen randomly, not from the words being unusual. A phrase you choose yourself, such as a lyric or a quotation, is not random and should not be treated as if it were.`
        ),
        p(
          `Rolling physical dice is a perfectly good way to avoid trusting any software. The official Diceware word lists are free to download and print. If you prefer software, many password managers include a passphrase generator that picks words from a list with the same properties.`
        ),
        p(
          `Tips for passphrases: use at least six words; separate them with a space or hyphen if the site allows it; do not swap letters for symbols, because that adds little strength and makes the phrase harder to remember; and never reuse a passphrase across accounts. If you cannot remember it after a few days, write it down on paper and keep the paper somewhere safe at home until it has become muscle memory, then destroy the paper.`
        ),
      ],
    },
    {
      id: 'common-mistakes',
      title: 'Common password mistakes to avoid',
      blocks: [
        ul(
          `Reusing a password across sites. Reuse turns one breach into many. If you do only one thing after reading this page, replace reused passwords on your email, bank and shopping accounts.`,
          `Using personal information. Names of children, pets, birthdays, phone numbers and favourite teams can be guessed from social media or public records, and cracking tools try them early.`,
          `Making small changes between sites. Using "Pass-Bank1" for your bank and "Pass-Shop1" for a shop is not unique in any meaningful way. Attackers who see one will try the pattern on the others.`,
          `Adding a predictable suffix on each forced change. "Winter2025!" becoming "Spring2026!" is exactly what rule-based guessing expects.`,
          `Storing passwords in an unprotected note or spreadsheet. A plain text file on a laptop that is lost or infected exposes everything. A password manager's encrypted vault is much safer.`,
          `Sending passwords in chat or email. Messages are stored in many places and for a long time. If you must share an account, use a manager's secure sharing feature or a separate invitation, and change the password afterwards.`,
          `Answering security questions truthfully. Mother's maiden name and first school can often be found online. Treat the answers as extra passwords: generate random answers and store them in your manager.`,
          `Ignoring breach alerts. If a service tells you your data was exposed, change that password promptly and anywhere else you used it.`
        ),
        p(
          `It is also worth remembering that "strong" is not the same as "secret". A random 24-character password that you pasted into a phishing page is no longer secret. Check the web address before you type, and let your manager's autofill help: if it refuses to fill a login on a site that looks identical to your bank, that is a warning sign.`
        ),
      ],
    },
    {
      id: 'special-cases',
      title: 'Special cases: Wi-Fi, PINs, shared accounts and recovery codes',
      blocks: [
        p(
          `Wi-Fi networks. A Wi-Fi password is typed on many devices, sometimes on a television remote, and shared with visitors. A random 16 to 20 character string of letters and digits, with the look-alike option switched on, gives a strong password that is still possible to read aloud without confusing the letter O with the digit 0. Because the network is only as safe as its password, avoid short or dictionary-word passwords on the router, and change the router's own administration password from the factory default too. You can turn the finished network name and password into a scannable code with our Wi-Fi QR code generator, so guests can join by scanning rather than typing.`
        ),
        p(
          `PINs. Four-digit PINs have only 10,000 possibilities, so they are only safe when the system limits attempts, as phones and cash machines do. Avoid birth years, repeated digits and keyboard patterns such as 1234 or 2580, which are the most commonly chosen. Where a device allows a longer numeric or alphanumeric passcode, choose it.`
        ),
        p(
          `Shared accounts. For streaming services, family tools or team logins, use a unique generated password and share it through a manager's sharing feature. When someone leaves the household or team, change the password. Where the service supports separate profiles or user seats, prefer those to sharing a single login.`
        ),
        p(
          `Recovery codes. When you switch on two-factor authentication, many services give you a set of one-time backup codes. They are as valuable as the password itself. Print them or store them in your password manager's secure notes, and do not leave them in an email inbox or an unprotected folder. Losing both your second factor and your recovery codes can lock you out permanently.`
        ),
        p(
          `Children and elderly relatives. For people who struggle with complexity, a long passphrase of random words is easier than a short, symbol-heavy password, and a family-managed password manager with emergency access can remove much of the burden. Teach the habit that matters most: never type a password into a page reached from a message or a link; open the site yourself instead.`
        ),
      ],
    },
    {
      id: 'passkeys-2fa',
      title: 'Two-factor authentication and passkeys: the next layer',
      blocks: [
        p(
          `A password is something you know. Two-factor authentication adds something you have, such as a code generated by an authenticator app, a hardware security key, or a prompt on your phone. Even if an attacker learns your password, they still cannot sign in without the second factor. Authenticator apps and hardware keys are generally safer than codes sent by text message, because text messages can be intercepted or redirected through SIM-swap fraud. Text-message codes are still much better than nothing, so enable them if nothing better is offered.`
        ),
        p(
          `Passkeys go a step further. Based on the FIDO2 and WebAuthn standards, a passkey replaces the password with a pair of cryptographic keys. The private key stays on your device and never leaves it; the website only stores the public key. When you sign in, your device proves it holds the private key after you unlock it with a fingerprint, face or device PIN. Because there is no shared secret to type, passkeys cannot be phished in the usual way and cannot be exposed in a server breach in a way that helps an attacker.`
        ),
        p(
          `Support for passkeys is growing across major services, and several password managers and operating systems can sync them between your devices. Where a site offers a passkey, it is usually a good idea to use it, while keeping a strong unique password as a fallback until you are confident in your recovery options. Passwords are not disappearing overnight, which is why a good generator is still useful.`
        ),
      ],
    },
    {
      id: 'after-breach',
      title: 'What to do if a password has been exposed',
      blocks: [
        p(
          `Breaches happen to well-run companies. What matters is how quickly you respond. Services such as Have I Been Pwned let you check whether your email address appears in known breaches, and they use a method called k-anonymity so that you do not send your full password anywhere when you check it. Many password managers and browsers now run similar checks for you.`
        ),
        ol(
          `Change the exposed password on that site immediately, using a freshly generated random one.`,
          `Change it on every other site where you used it, starting with email and financial accounts.`,
          `Sign out of other sessions or devices if the service offers that option.`,
          `Turn on two-factor authentication if it was not already enabled.`,
          `Watch for unusual activity: unexpected password-reset emails, new device alerts or transactions you do not recognise.`,
          `If financial details may have been exposed, contact your bank and consider a fraud alert or card replacement.`
        ),
        p(
          `Do not panic, and do not skip the steps because the breach was months ago. Leaked credentials are traded and tried repeatedly for years.`
        ),
      ],
    },
    {
      id: 'using-this-tool',
      title: 'Getting the most from this generator',
      blocks: [
        ul(
          `Pick the longest length the site accepts, up to 20 or so for accounts you type and up to 64 for ones your manager fills in.`,
          `Leave all four character types on unless a site forbids symbols. If it does, turn symbols off and add four or five extra characters to compensate.`,
          `Use the look-alike option for passwords that will be read aloud, typed from a screen onto another device or printed on a label.`,
          `Press New for a fresh password at any time. Each press produces an independent result.`,
          `Copy the password straight into your manager or the site's form. Avoid pasting it into a note, chat or document, and clear your clipboard afterwards if your device keeps clipboard history.`,
          `Never share a password you created for yourself. If someone needs access, use a sharing feature or create a separate account.`
        ),
        p(
          `A final reminder: this page cannot protect a password once you have copied it somewhere unsafe, and it cannot defend against malware already running on your device. Treat the generator as one part of a wider habit that includes unique passwords, two-factor authentication, up-to-date devices and healthy suspicion of unexpected links.`
        ),
      ],
    },
  ],
  faqs: [
    {
      q: 'Is it safe to generate a password on a website?',
      a: `It is safe when the page generates the password locally and does not transmit it. This generator runs entirely in your browser using the Web Crypto API, and it makes no network request when you press New or Copy. You can confirm this by opening your browser's network panel while using it. As a general rule, treat any password generator that sends results to a server with suspicion.`,
    },
    {
      q: 'How long should a password be in 2026?',
      a: `For accounts you type regularly, 14 to 20 random characters is a comfortable target. For passwords stored in a manager, 24 to 64 characters costs you nothing. For a memorised master password, use a random passphrase of at least six words. Longer is almost always better than more complicated.`,
    },
    {
      q: 'Do I really need symbols?',
      a: `Not always. Length contributes more entropy than symbols. A 16-character password of letters and digits has about 95 bits of entropy, which is already very strong. Include symbols when a site requires them or when length is capped, but do not shorten a password just to fit one in.`,
    },
    {
      q: 'What does the entropy number mean?',
      a: `Entropy in bits tells you how many equally likely possibilities a random password could be: 2 to the power of the number of bits. Every extra bit doubles the number of guesses an attacker needs on average. It describes machine-generated passwords only; it does not apply to a password you invented.`,
    },
    {
      q: 'Is the crack-time estimate accurate?',
      a: `It is an average under stated assumptions, not a promise. The tool assumes 10 billion guesses per second against a fast hash. Real attackers may be faster or slower, and services use different hashing methods. Use the estimate to compare passwords with each other rather than as an exact timetable.`,
    },
    {
      q: 'Should I change my passwords regularly?',
      a: `Current guidance from bodies such as NIST advises against forced periodic changes for ordinary passwords. Change a password when you have reason to think it was exposed, when you shared it, or when you find you reused it elsewhere. Frequent forced changes tend to produce weaker, predictable passwords.`,
    },
    {
      q: 'Can a generated password be remembered?',
      a: `A 16-character random string is very hard to memorise, which is why a password manager is recommended. For the few passwords you must remember, use a random passphrase of six or more words instead of a random string.`,
    },
    {
      q: 'Are passkeys better than passwords?',
      a: `For sites that support them, passkeys are generally more secure because they cannot be typed into a phishing page and there is no shared secret stored on the server. Keep a strong unique password and a recovery method as a fallback until you are confident you can regain access.`,
    },
    {
      q: 'Does this tool store or log what I generate?',
      a: `No. The password exists only in your browser's memory while the page is open. Closing or refreshing the page discards it. We do not receive, log or store generated passwords.`,
    },
  ],
};
