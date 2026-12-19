// Sends today's study nudge to the phone that saved its setup code as the PUSH_SETUP secret.
import { createHash } from 'node:crypto';
import webpush from 'web-push';

const { PUSH_SETUP, SEND_NOW, TZ_NAME = 'Asia/Singapore' } = process.env;
const START = Number(process.env.START_HOUR || 10), END = Number(process.env.END_HOUR || 22);
if (!PUSH_SETUP) { console.log('No PUSH_SETUP secret yet. Turn on the nudge in the app and save its setup code.'); process.exit(0); }
const { sub, pub, priv } = JSON.parse(PUSH_SETUP);

const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ_NAME, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  .formatToParts(new Date()).map(p => [p.type, p.value]));
const date = `${parts.year}-${parts.month}-${parts.day}`, hour = Number(parts.hour), minute = Number(parts.minute);

// Today's random slot. Seeded with the private key, so it differs day to day and can't be guessed.
const h = createHash('sha256').update(date + priv).digest();
const pickHour = START + (h[0] % (END - START)), pickMinute = 5 + (h[1] % 50);
const now = SEND_NOW === 'true';
console.log(`Today (${date}) the nudge goes at ${pickHour}:${String(pickMinute).padStart(2, '0')} ${TZ_NAME}. It is ${hour}:${parts.minute}.`);
if (!now && hour !== pickHour) process.exit(0);
if (!now && pickMinute > minute) await new Promise(r => setTimeout(r, (pickMinute - minute) * 60000));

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
const [title, body] = NUDGES[h[2] % NUDGES.length];

webpush.setVapidDetails('https://shuenshuentan.github.io/margins/', pub, priv);
try {
  const r = await webpush.sendNotification(sub, JSON.stringify({ title, body, url: './#daily' }), { TTL: 4 * 3600, urgency: 'normal' });
  console.log('Sent:', title, '-', body, `(${r.statusCode})`);
} catch (e) {
  if (e.statusCode === 404 || e.statusCode === 410) { console.log('This phone is no longer subscribed. Turn the nudge on again in the app and save the new setup code.'); process.exit(0); }
  console.error('Push failed:', e.statusCode, e.body || e.message);
  process.exit(1);
}
