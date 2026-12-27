# Margins

A phone-first study app for CPA Australia, built to live on the iPhone home screen.
All six modules of Strategic Management Accounting are loaded. It opens on a room to do up. Everything else is on the **Study** page: pick a module there with the 1 to 6 buttons, and the post-its, cases, drills and building follow it.

## What's in it

- **Rooms** (the first screen): turn a run-down office, coffee shop and rooftop into finished rooms. Tap a plus sign, get one case right, then choose one of three designs for that piece. The first piece is free. Tap anything you've placed to change it. Finished rooms have a before and after to slide across. New cases come from every module unless you pick one under **Cases**, and every answer feeds the Daily 5.
- **Tricky cases**: a case you miss, on any screen, comes back in your rooms a few cases later. Miss it twice and it counts as tricky: it shows all four options and keeps coming back until you've got it right three times, the third on a later day. Drill the worst five from the **Tricky cases** button to earn your next piece.
- **Learner check** (3 min): 5 preference questions, 4 tiny lessons (draw / say / write / do), then 4 recall questions. Recall counts double, so the result is based on what actually stuck.
- **Post-it deck**: flashcards in the same colour key as the paper post-its (yellow = definitions, pink = lists, green = exam moves, blue = section tabs).
- **Daily 5**: five mixed questions a day. New ones come from the module you're studying, reviews from every module. Spaced review in boxes: blanks come back tomorrow, nailed ones come back later (1, 3, 7, 14, 30 days). Completing it keeps your streak. Pebbles on the Study page grow back when cards go overdue.
- **Your company**: one building per module that grows as you study. Each has 10 levels, two per part. Clear 4 questions to finish a level, then pick one of three designs for a floor or something outside it, and one of eight wallpapers or colours. The sky follows the time of day on the phone. Missed questions come back before the level ends, and send their post-it back to the Daily 5. Each finished Daily 5 hires a new person.
- **Boss cases**: one longer scenario per part (30 in all) with 4 linked questions. Get 3 or more to mark the part Cleared.
- **Say it, then check**: post-its, cases and the Daily 5 ask you to answer from memory first, then rate yourself Blank / Close / Nailed it.
- **Cases**: 22 to 25 exam-style scenarios per module with four options each. Each answer explains why and gives the textbook page.
- **Sort**: tap the steps of a process into order.
- **BCG sorter** (Module 1): place products in the matrix, with the high-share-on-the-left trap built in.
- **Number drills**: calculations from the book, such as variances, EVM, NPV, activity-based costing and customer profitability.
- **Exam index**: type the words a question uses, get the textbook page. Search covers all six modules.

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

Index × Flow: Inter Tight only, each module split into five flat colour bands (Module 1: Value, Strategy, Roles, Change, Tools) joined by soft wavy edges. Organic pebbles shrink as you learn each part. Study screens fill the screen with the part's colour, a big soft shape behind the question, and a black panel with a wavy top for actions. Inspired by Alright Studio.

## Files

- `index.html`: the app (styles and logic)
- `rooms.js`: the rooms, their jobs and all the drawings. Progress is saved by key and design number, so keep the keys and only add designs to the end of a list
- `content/sma-1.js` to `sma-6.js`: one file per module. The shape is explained at the top of `sma-1.js`. Progress is saved by position, so only add to the end of a list
- `manifest.webmanifest`, `icon-*.png`: home-screen app settings and icon
- `sw.js`: offline cache and notification handling
- `scripts/send-reminder.mjs`, `.github/workflows/study-reminder.yml`: the daily nudge
