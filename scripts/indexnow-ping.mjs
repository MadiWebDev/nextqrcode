#!/usr/bin/env node
// Notify IndexNow-participating search engines (Bing, Yandex, Naver, Seznam)
// that URLs changed. Usage:
//   node scripts/indexnow-ping.mjs https://freeqrcode.tools/ [more URLs...]
// The key is public by design: it is also served at
// https://freeqrcode.tools/<key>.txt so engines can verify ownership.

const HOST = 'freeqrcode.tools';
const KEY = '75291bbdb76f62d37f7c33284150af69';
const ENDPOINT = 'https://api.indexnow.org/indexnow';

const urlList = process.argv.slice(2).filter(Boolean);

if (urlList.length === 0) {
  console.error('Usage: node scripts/indexnow-ping.mjs <url> [more urls...]');
  process.exit(1);
}

for (const url of urlList) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    console.error(`Invalid URL: ${url}`);
    process.exit(1);
  }
  if (parsed.hostname !== HOST) {
    console.error(`URL host must be ${HOST}: ${url}`);
    process.exit(1);
  }
}

const response = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList,
  }),
});

console.log(`IndexNow responded ${response.status} ${response.statusText}`);
if (response.status !== 200 && response.status !== 202) {
  console.error(await response.text());
  process.exit(1);
}
