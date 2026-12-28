# Margins

A phone-first study app for CPA Australia, built to live on the iPhone home screen.
All six modules of Strategic Management Accounting are loaded. It opens on a tower with one floor for each module.

## What's in it

- **Home**: a tower drawn from the street up: office, coffee shop, library, workshop, cinema, rooftop (Modules 1 to 6). Windows and bulbs light up as each room fills. Tap a floor to go in, or the yellow button for the next piece.
- **Rooms**: one run-down room for each module. Tap a plus sign, answer what that piece asks for, then choose one of three designs for it. About half the pieces ask for a case and the rest for a mini case study, a written answer or a worksheet, where the module has them. A quick case or a free piece always works instead. The first piece is free. Tap anything you've placed to change it. Finished rooms have a before and after to slide across.
- **Practice**: tap-only questions with no end. New ones come from the module you're studying, reviews from every module (spaced 1, 3, 7, 14, 30 days). A missed question comes back after three others, has to be right twice, and is back again the next day. Questions missed often come up more. Every 5 right answers earn a free piece for a room, and the first 5 each day keep the streak.
- **Tricky cases**: a case you miss, in any case set, comes back in that module's room a few cases later. Miss it twice and it counts as tricky: it shows all four options and keeps coming back until you've got it right three times, the third on a later day. Drill the worst five from **Tricky cases** on the home page to earn your next piece.
- **Study page**: open it from a room. One yellow button picks the next step (a part's post-its, then its mini case study, then written answers, then cases), with post-its, cases and written answers below it. Single parts, mini case studies, sorting, drills and the BCG matrix are under **More practice**.
- **Post-it deck**: flashcards in the same colour key as the paper post-its (yellow = definitions, pink = lists, green = exam moves, blue = section tabs).
- **Mini case studies** (`boss` in the code): one longer scenario per part (30 in all) with 4 linked questions. Get 3 or more to mark the part Cleared. The first clear earns a free piece.
- **Worksheets** (Module 3 so far): a case and a table to fill in step by step, with a built-in number pad. Each cell is checked. A total that follows correctly from an earlier mistake is marked yellow and counts as right.
- **Written answers** (Module 1 so far): the book's own questions, reworded. Tap the points a good answer needs and avoid the traps, write or say the answer, then tick the points you covered. Questions with missed points come back in 1 to 3 days, full ones in 14.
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

One notification a day at a random time between 10 am and 10 pm (Singapore time). Tapping it opens Practice.

To turn it on: open Margins **from the Home Screen icon** (iOS 16.4 or later), tap **More → Daily study nudge → Turn on**, allow notifications, then tap **Open GitHub → Create**. A "Nudges are on" notification confirms it. Turn it off in the same place.

How it works: iPhone web apps can't schedule their own notifications, so a GitHub Action (`.github/workflows/study-reminder.yml`) sends a web push. Turning on opens a ready-made "Nudge on" issue holding the phone's push subscription, encrypted to the Action's key. Only the repo owner's issues count. The Action adds the phone to the encrypted list in `.github/nudge-phones.enc`, confirms with a push and closes the issue. It then sends the nudge in a randomly picked hour each day. The only secret is `NUDGE_PRIVATE_KEY` (repo **Settings → Secrets → Actions**); its public half is `NUDGE_KEY` in `index.html` and `PUB` in `scripts/send-reminder.mjs`.

To change the window or time zone, edit `TZ_NAME`, `START_HOUR` and `END_HOUR` in the workflow.

## Design notes

Inter Tight only. Flat, bold illustration with no gradients or shadows: a blue sky and tower on the home page, room pictures that run to the top of the screen, and white cards, white sheets and yellow buttons everywhere. The five parts of a module keep their own colours (orange, pink, blue, green, yellow), which fill the study screens. The icon is a lowercase m whose two arches are doors.

## Files

- `index.html`: the app (styles and logic)
- `rooms.js`: the rooms, their jobs and all the drawings. Progress is saved by key and design number, so keep the keys and only add designs to the end of a list
- `content/sma-1.js` to `sma-6.js`: one file per module. The shape is explained at the top of `sma-1.js`. Progress is saved by position, so only add to the end of a list
- `manifest.webmanifest`, `icon-*.png`: home-screen app settings and icon
- `sw.js`: offline cache and notification handling
- `scripts/send-reminder.mjs`, `.github/workflows/study-reminder.yml`: the daily nudge
