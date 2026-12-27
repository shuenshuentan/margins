# Margins

A phone-first study app for CPA Australia, built to live on the iPhone home screen.
Module 1 of Strategic Management Accounting is loaded; more modules get added as the notes are built.

## What's in it

- **Learner check** (3 min): 5 preference questions, 4 tiny lessons (draw / say / write / do), then 4 recall questions. Recall counts double, so the result is based on what actually stuck.
- **Post-it deck**: flashcards in the same colour key as the paper post-its (yellow = definitions, pink = lists, green = exam moves, blue = section tabs).
- **Daily 5**: five mixed questions a day from every part. Spaced review in boxes: blanks come back tomorrow, nailed ones come back later (1, 3, 7, 14, 30 days). Completing it keeps your streak. Pebbles on the home screen grow back when cards go overdue.
- **Your company**: a building that grows as you study. Module 1 has 10 levels, two per part. Clear 4 questions to finish a level, then pick one of three designs for a floor or something outside it, and one of eight wallpapers or colours. The sky follows the time of day on the phone. Missed questions come back before the level ends, and send their post-it back to the Daily 5. Each finished Daily 5 hires a new person.
- **Boss cases**: one longer scenario per part with 4 linked questions. Get 3 or more to mark the part Cleared.
- **Say it, then check**: post-its, cases and the Daily 5 ask you to answer from memory first, then rate yourself Blank / Close / Nailed it.
- **Cases**: 22 exam-style scenarios with four options each, covering SWOT, PEST/PESTEL, CSFs, SMA vs traditional MA, CSR and GRI reporting, EMA, ethics and which tool fits which task. Each answer explains why and gives the textbook page.
- **Sequences**: tap the steps into order (strategy cycle, Alpha's control loop, responsibility centres, PLC, business cycle).
- **BCG sorter**: place products in the matrix, with the high-share-on-the-left trap built in.
- **Number drills**: Alpha shortfall, Basel basis points, Ferguson Plarre payback.
- **Exam index**: type the words a question uses, get the textbook page.

Progress is saved on the phone only (localStorage).

## Put it on your iPhone

1. Turn on GitHub Pages: repo **Settings → Pages → Deploy from branch → `main` / root**.
2. Open the Pages URL in **Safari** on the iPhone.
3. Tap **Share → Add to Home Screen**. It opens full-screen like an app and works offline after the first visit.

## Daily study nudge

One notification a day at a random time between 10 am and 10 pm (Singapore time). Tapping it opens the Daily 5.

To turn it on: open Margins **from the Home Screen icon** (iOS 16.4 or later), tap **Daily study nudge → Turn on**, allow notifications, then tap **Open GitHub → Create**. A "Nudges are on" notification confirms it. Turn it off in the same place.

How it works: iPhone web apps can't schedule their own notifications, so a GitHub Action (`.github/workflows/study-reminder.yml`) sends a web push. Turning on opens a ready-made "Nudge on" issue holding the phone's push subscription, encrypted to the Action's key. Only the repo owner's issues count. The Action adds the phone to the encrypted list in `.github/nudge-phones.enc`, confirms with a push and closes the issue. It then sends the nudge in a randomly picked hour each day. The only secret is `NUDGE_PRIVATE_KEY` (repo **Settings → Secrets → Actions**); its public half is `NUDGE_KEY` in `index.html` and `PUB` in `scripts/send-reminder.mjs`.

To change the window or time zone, edit `TZ_NAME`, `START_HOUR` and `END_HOUR` in the workflow.

## Design notes

Index × Flow: Inter Tight only, Module 1 split into five flat colour bands (Value, Strategy, Roles, Change, Tools) joined by soft wavy edges. Organic pebbles shrink as you learn each part. Study screens fill the screen with the part's colour, a big soft shape behind the question, and a black panel with a wavy top for actions. Inspired by Alright Studio.

## Files

- `index.html`: the whole app (content, styles, logic)
- `manifest.webmanifest`, `icon-*.png`: home-screen app settings and icon
- `sw.js`: offline cache and notification handling
- `scripts/send-reminder.mjs`, `.github/workflows/study-reminder.yml`: the daily nudge
