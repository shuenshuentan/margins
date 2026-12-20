// Margins daily study nudge. See .github/workflows/study-reminder.yml.
import { createHash, createECDH, createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import webpush from 'web-push';

const PUB = 'BPYfyz5IdIAK3-F-prXfAyu_0I1P54YqnmgaPoY1F0G4vRiXrT2vvb06-ojtnjTzKmspCBLHhxcGlGLmsyc69j0'; // must match NUDGE_KEY in index.html
const BOX = process.env.NUDGE_BOX_URL || 'https://ntfy.sh/margins-nudge-8d3ea8e755efc52f'; // must match NUDGE_BOX in index.html
const FILE = '.github/nudge-phones.enc';
const { NUDGE_PRIVATE_KEY: PRIV, SEND_NOW, TZ_NAME = 'Asia/Singapore' } = process.env;
const START = Number(process.env.START_HOUR || 10), END = Number(process.env.END_HOUR || 22);
if (!PRIV) { console.log('NUDGE_PRIVATE_KEY secret is missing, so no nudges yet.'); process.exit(0); }
const b64u = b => Buffer.from(b).toString('base64url'), unb = s => Buffer.from(s, 'base64url');

// 1. Saved phones, encrypted at rest so the public repo doesn't show them.
const storeKey = createHash('sha256').update('phones:' + PRIV).digest();
const load = () => { if (!existsSync(FILE)) return [];
  const [iv, tag, c] = readFileSync(FILE, 'utf8').trim().split('.').map(unb);
  const d = createDecipheriv('aes-256-gcm', storeKey, iv); d.setAuthTag(tag);
  return JSON.parse(Buffer.concat([d.update(c), d.final()]).toString()); };
const save = list => { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', storeKey, iv);
  const enc = Buffer.concat([c.update(JSON.stringify(list)), c.final()]);
  writeFileSync(FILE, [iv, c.getAuthTag(), enc].map(b64u).join('.') + '\n'); };
let phones = load();
const before = JSON.stringify(phones);

// 2. Collect on/off switches the app posted in the last 12 hours, oldest first. Re-applying is harmless.
const ecdh = createECDH('prime256v1'); ecdh.setPrivateKey(unb(PRIV));
const open = body => { const [eph, iv, c] = body.trim().split('.').map(unb);
  const key = createHash('sha256').update(ecdh.computeSecret(eph)).digest();
  const d = createDecipheriv('aes-256-gcm', key, iv); d.setAuthTag(c.subarray(-16));
  return JSON.parse(Buffer.concat([d.update(c.subarray(0, -16)), d.final()]).toString()); };
try {
  const res = await fetch(BOX + '/json?poll=1&since=all');
  const msgs = (await res.text()).split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(m => m.event === 'message').sort((a, b) => a.time - b.time);
  for (const m of msgs) {
    let x; try { x = open(m.message); } catch { continue; } // not ours
    if (x.op === 'on' && x.sub && x.sub.endpoint) { phones = phones.filter(p => p.endpoint !== x.sub.endpoint); phones.push(x.sub); }
    if (x.op === 'off' && x.endpoint) phones = phones.filter(p => p.endpoint !== x.endpoint);
  }
  phones = phones.slice(-5);
} catch (e) { console.log('Mailbox check failed, using saved phones:', e.message); }

// 3. Send today's nudge if this is the picked hour (seeded with the private key, so it can't be guessed).
const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ_NAME, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  .formatToParts(new Date()).map(p => [p.type, p.value]));
const date = `${parts.year}-${parts.month}-${parts.day}`, hour = Number(parts.hour), minute = Number(parts.minute);
const h = createHash('sha256').update(date + PRIV).digest();
const pickHour = START + (h[0] % (END - START)), pickMinute = 5 + (h[1] % 50), now = SEND_NOW === 'true';
console.log(`${phones.length} phone(s) on. Today's nudge: ${pickHour}:${String(pickMinute).padStart(2, '0')} ${TZ_NAME}. Now ${hour}:${parts.minute}.`);

const NUDGES = [
  ['Daily 5 time', 'Five questions, three minutes. Keep the streak going.'],
  ['Quick one?', 'Say a post-it out loud from memory, then flip it.'],
  ['Study break', 'Can you name the four BCG boxes and what each one needs?'],
  ['Margins', 'PEST or Porter? Try one case before you scroll anything else.'],
  ['Three minutes', 'Run the Daily 5 now and the rest of the day is free.'],
  ['Recall check', 'Walk through the strategic management cycle without looking.'],
  ['Pebble check', 'A part has gone overdue. Shrink it back with a quick review.'],
  ['Exam move', 'Pick a boss case and get 3 of 4 to clear the part.'],
  ['Tiny session', 'One drill, one post-it, done. Small wins stack up.'],
  ['Margins', 'SWOT vs PEST: which is internal? Answer it, then open the app.'],
];
let saved = before;
function commit() { // only when the phone list actually changed
  const cur = JSON.stringify(phones); if (cur === saved) return; saved = cur; save(phones);
  execSync(`git config user.name "margins-nudge" && git config user.email "41898282+github-actions[bot]@users.noreply.github.com" && git add ${FILE} && git commit -q -m "Update nudge phone list [skip ci]" && git pull -q --rebase && git push -q`, { stdio: 'inherit' });
}

commit();
if (phones.length && (now || hour === pickHour)) {
  if (!now && pickMinute > minute) await new Promise(r => setTimeout(r, (pickMinute - minute) * 60000));
  const [title, body] = NUDGES[h[2] % NUDGES.length];
  webpush.setVapidDetails('https://shuenshuentan.github.io/margins/', PUB, PRIV);
  for (const sub of [...phones]) {
    try { const r = await webpush.sendNotification(sub, JSON.stringify({ title, body, url: './#daily' }), { TTL: 4 * 3600 }); console.log('Sent:', title, `(${r.statusCode})`); }
    catch (e) { console.log('Push failed:', e.statusCode, e.body || e.message); if (e.statusCode === 404 || e.statusCode === 410) phones = phones.filter(p => p !== sub); }
  }
  commit();
}
