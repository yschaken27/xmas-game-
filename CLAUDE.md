# Christmas Party Quiz

A Kahoot-style multiplayer quiz website for a Christmas party with 15–20 friends.
The host runs a big screen (laptop on a TV); players join by scanning a QR code on
their phones, enter a nickname, and answer live. No app download, no accounts.

## How to work with the user (important)

- **Spec first, build later.** The spec below is complete and agreed. New ideas or
  changes are discussed first and recorded in this file before they are built.
- **Workflow: the user does not use VS Code or run code locally.** Claude writes and
  tests the code in the cloud session, commits and pushes to GitHub
  (`yschaken27/xmas-game-`), and Render auto-deploys it. The user reads the code on
  github.com and tests on the live site with laptop + phone. Explain every change so
  the user understands it; point to the files/lines on GitHub.

- The user is **learning to program**. The goal is understanding, not just working code.
- Build **step by step**. Before each step, explain the concept in beginner-friendly
  language; after writing code, explain the important parts.
- **Discuss decisions before implementing them.** Don't silently add features,
  libraries or files that weren't agreed on.
- Keep code **simple and readable** over clever. Prefer plain loops and clear names.
  Comment the *why*, not every line.
- Avoid unnecessary complexity: no frameworks, no build tools, no database, no TypeScript.
- End each step with something the user can run and see working, and suggest a small
  change they can try themselves.

## Game design

Kahoot-style: **what's on the laptop is public** (shown on the TV), and the game
controls sit on that same screen. Three pages + a server (see "Architecture"):
- **Admin page** (`/admin`, password) – used **before** the game, not shown to the
  public: quiz editor, game settings, Restore game. Its **"Launch game"** button
  opens the host screen.
- **Host screen** (`/host`, password, laptop → TV) – the public "stage": QR code,
  lobby, question, timer, reveal, leaderboard, final ranking, music. It shows the
  same as what everyone sees, **plus the admin's buttons** (Make teams, Start, Next,
  Pause/Resume, Remove player), placed small and out of the way.
- **Player screen** (`/play`, phones) – join, answer buttons, own result.
- **Server** – the single source of truth for players, scores, phase and timers.

Game flow is a **state machine** of phases:
`lobby → question → reveal → leaderboard → (next question …) → podium`

### Lobby (decided)

- **Game mode:** the admin chooses **solo** or **teams** before starting.
- **Joining:** player enters **name + emoji + selfie** (selfie is **required**, taken
  with the front camera). The photo is always shown next to the name.
  Selfies are shrunk on the phone (~200px) before sending, to keep things fast.
- **Duplicate names are blocked** ("That name is taken").
- Players **wait** on a waiting screen until the admin starts the quiz.
- **Lobby closes when the game starts**: nobody can join after that.
- **Teams:** the admin picks the **number of teams (2–4)**, then presses "Make teams"
  to shuffle players randomly and evenly, and can reshuffle.
- **First tap is final** for every player, in **both solo and team mode**.
- **Team photo:** in team mode everyone still joins with their **own selfie** (used in
  Most Likely To). After the shuffle, the app picks a **random captain** per team; only
  the captain's phone takes **one team photo**. Shown next to the team name in team
  mode. The admin's **Start button stays locked until every team has a photo**
  (admin screen shows e.g. "2/3 teams have a photo"). A reshuffle resets captains,
  team photos and team names.
- **Team names:** an admin setting: either **automatic Christmas names** (Team Rudolph,
  Team Grinch, Team Elf, Team Snowman) or **teams choose their own name**, typed in by
  the captain together with the team photo.
- **Team answering:** teams discuss **out loud** (phones do NOT show teammates' picks).
  Every member answers on their own phone.
- **Team scoring (per question):**
  1. The team's answer = the answer **most members** picked (majority).
  2. Majority answer wrong → team gets **0**.
  3. Majority answer correct → `teamPoints = questionPoints × (membersWhoPickedIt / teamSize)`
     (`questionPoints` includes the team speed bonus, see "Question flow").
     Example: team of 5, 4 pick correct B, 1 picks A, at max speed → 1000 × 4/5 = **800**.
     Example: 3 pick wrong A, 2 pick correct B → majority wrong → **0**.
  4. **Tie** for the most votes (e.g. 2 × A vs 2 × B) → team gets **0**, even if one
     of the tied answers is correct.
  5. A member who **doesn't answer in time counts as disagreeing** (they still count
     in `teamSize`), and the team then gets **no speed bonus**.
     Example: 4 correct + 1 no answer → 500 × 4/5 = **400**.
  Because this is a fraction of the team size, teams of different sizes compete fairly.
  The team's total score is the sum of its per-question `teamPoints`.
- **Lobby customisation:** the admin uploads **music** and a **background picture**
  in an admin settings page. Both are shown **only on the big screen** (phones keep a
  simple Christmas look). They are stored in the host laptop's browser, so they
  survive a restart of the free server.
- **Admin page is protected by a simple password** set by the admin.

### Question flow (decided)

- **Timer:** all times are **admin settings**, set **per question type**: one answer
  time for quiz questions (default 20 s) and one vote time for Most Likely To
  (default 30 s, finding a face takes longer), plus the reading time (default 5 s).
- **Phones show the full question + the 4 answer texts** (not just coloured buttons).
- **A question ends** when the timer runs out **or** everyone has answered, whichever
  comes first.
- **Reading time:** each question first shows **only the question for ~5 seconds**
  (on the big screen and phones), then the answers appear and the timer starts.
- **Admin control during a question:** **pause / resume** the timer. (No skip, no
  end-early.) Pause time doesn't count towards the speed bonus.
- **Speed bonus (solo and team):** a correct answer scores
  `500 + 500 × (timeRemaining / timeLimit)`, so between 500 (last second) and
  1000 (instant). The server measures the time.
- **Team speed bonus:** the team's time is the moment the **last member of the team**
  answered (whatever they picked). If **any member did not answer in time**, the team
  gets **no speed bonus**: `questionPoints = 500`.
  Then `teamPoints = questionPoints × (membersWhoPickedIt / teamSize)`.
  Examples (team of 5, correct majority):
  - all 5 answered, last one with half the time left, 4 picked correct →
    (500 + 250) × 4/5 = **600**
  - 4 picked correct, 1 didn't answer → no speed bonus → 500 × 4/5 = **400**

### Reveal & leaderboard (decided)

- **Big screen reveal, in this order:**
  1. the **correct answer** is highlighted (wrong ones fade);
  2. then an **anonymous bar chart** of how many picked each option (no names/selfies);
     in team mode also **team results**: each team's answer, how many members agreed,
     and the points earned;
  3. then the **leaderboard**.
  Pace: steps 1 → 2 happen **automatically** (chart animates in after ~2 s); the admin
  presses **Next** for the leaderboard, and **Next** again for the next question.

### Most Likely To (decided)

- Choices are the **names (+ selfies) of the joined players**.
- **Everyone votes individually**, also in team mode (no team consensus).
- Votes are **anonymous**: nobody sees who voted for whom.
- **Self-votes are allowed.**
- **Points (solo only):** **100** for voting for the person who got the most votes
  (no speed bonus). **No points in team mode**: there it's just for fun.
- **Tie for most votes:** all tied people are **joint winners**; voting for any of
  them earns the 100 points.
- **Reveal:** a **full ranked bar chart** of everyone who got votes, with selfies and
  vote counts, shown all at once.
- **Voting screen:** phones show a grid of **all joined players** (also offline ones),
  2 per row, selfie + emoji + name, sorted A–Z, own tile marked "(you)". The TV shows a
  wall of all faces + "7 / 15 voted".
- **Phone result:** "🏆 You picked the winner! +100 – you're 3rd" or "You voted for Tom,
  the winner was Anna", plus **how many votes you got yourself** ("You got 3 votes 😳",
  never who gave them).

### Reveal & leaderboard, continued (decided)

- **Phone reveal:** correct/wrong + points earned + current rank,
  e.g. "✅ Correct! +850 — you're 4th".
- **Leaderboard after every question.** Solo: the **top 5** with selfies. Teams: **all
  teams** ranked (no individuals). Shows **↑↓ arrows** for position changes since the
  last question. Every phone shows the player's own position.
- **Phone in team mode:** own answer + team result, e.g.
  "✅ You were right. Team Rudolph: 4/5 agreed, +600, team is 2nd".
- **End of game:** a **full final ranking** of everyone (or all teams) with scores.

### Admin page (decided)

- **Password-protected.** The password is set as a secret setting on the hosting
  site (environment variable `ADMIN_PASSWORD`), never in the code on GitHub.
- **Quiz editor** in the admin page: add / edit / delete / reorder questions; choose
  type (quiz or Most Likely To), the 4 answers and the correct one.
- **Optional picture per question** (e.g. "Which movie is this still from?"), shown
  big on the big screen and small on phones. Images are shrunk in the browser before saving.
- **Multiple saved quizzes** (e.g. a test quiz and the real party quiz); the admin
  picks one before starting a game.
- **Storage:** quizzes, music and background live in the **admin laptop's browser**
  (IndexedDB), with **Export / Import** to a file as a backup. When the admin starts a
  game, the chosen quiz is sent to the server. (Reason: the free server's disk is wiped
  on restart, the laptop's browser is not.)
- **Game settings** chosen before each game: solo / teams, number of teams (2–4),
  team names (auto Christmas / own choice), quiz answer time, Most Likely To vote time,
  reading time, quiz to play,
  lobby music, lobby background.

### Rounds (decided)

- A quiz is made of **rounds** (e.g. "Christmas Knowledge", "Most Likely To",
  "Movies & Music"), created in the editor. A round can **mix both question types**.
- Each round starts with a **title card** on the big screen and phones
  ("🎄 ROUND 2: Most Likely To" + number of questions). The admin presses **Next** to begin.
- **Questions are shuffled within each round** at the start of every game.
  Answer order (A–D) is **not** shuffled.
- A round can be marked **double points** in the editor: all points in that round
  ×2 (also the 100 Most Likely To points in solo).

### When things go wrong (decided)

- **Phone locks / loses connection:** the player is **back in automatically** on
  reopening the page (same name, selfie, team, score; via a player id in
  `localStorage`). If the current question is still running and they hadn't
  answered, they can still answer.
- **Player leaves for good:** the admin can **remove a player** during the game.
  Their team then counts as one member smaller from the next question on; in solo
  they disappear from the leaderboard.
- **Admin browser refresh / crash:** the game keeps running on the server; the admin
  logs in again and the big screen picks up where it was.
- **Server restart mid-game:** the host screen **saves a backup** (scores, teams,
  progress) in the laptop's browser after every question, and has a **"Restore game"**
  button. After a restore, players re-scan and rejoin with the **same name**, which
  links them back to their score and team (the closed lobby allows this only for
  names in the backup). Selfies are part of the backup.

### Look & feel (decided)

- **Style: cosy classic Christmas**: deep red, dark green, gold accents, snowflakes,
  warm fonts.
- **Big screen sounds:** **countdown ticking** in the last 5 seconds and **question
  music** while players answer (uploaded by the admin, like the lobby music).
- **Phone sounds:** small sound effects on phones (new question, correct, wrong).
  Browsers only allow sound after a tap, so the Join button "unlocks" audio.
- **Animations:** falling snow on the big screen, bars growing in the reveal chart,
  players sliding to their new position on the leaderboard, confetti on the
  final ranking.

Two question types: `quiz` (4 answers, one correct) and `vote` (Most Likely To).
Points are rounded to whole numbers.

## Rules that must hold

- **The server decides everything.** Clients only send requests (`join`, `answer`,
  `startGame`, `nextQuestion`); the server validates and broadcasts results.
- **Never send the correct answer to phones before the reveal.**
- **Timing is measured on the server**, not the client.
- One answer per player per question; ignore answers outside the question phase.
- Players must be able to **reconnect** (phone lock / network drop) and keep their
  name and score – store a player id in the phone's `localStorage`.
- Game state lives **in memory** (no database). A server restart loses it; recovery
  goes through the admin's backup + "Restore game" (see "When things go wrong").

## Tech stack

- Frontend: plain HTML, CSS, JavaScript (no framework)
- Backend: Node.js + Express (serves pages) + Socket.IO (real-time events)
- `qrcode` npm package for the join QR code
- Quizzes made in the admin editor, stored in the admin's browser (IndexedDB);
  exported/imported as JSON files
- Git + GitHub for version control
- Hosting: Render free tier (sleeps after ~15 min idle – wake it before the party);
  fallback: run on the laptop over home Wi-Fi.

## Architecture

### Tools
- **Building:** happens in Claude's cloud session (Node.js + npm + Git there). The user
  needs only a browser (Chrome, dev tools with F12) and a real phone for testing.
  Node.js on the laptop is only needed for the offline fallback (set up before the
  dress rehearsal).
- **Online:** **GitHub** stores the code; **Render** runs the server. Every push to
  GitHub makes Render auto-deploy the new version.
- **npm libraries (only these 3):** `express`, `socket.io`, `qrcode`.
  (Step 16 decided: confetti is our own ~25 lines, no library.)
- **Built-in browser features instead of libraries:** IndexedDB (admin storage),
  localStorage (player id), camera input (`<input type="file" accept="image/*"
  capture="user">`), canvas (shrinking photos), audio, CSS animations.

### How the parts connect
```
                   ┌──────────────────────────────┐
                   │  SERVER (Render / laptop)    │
                   │  Node + Express + Socket.IO  │
                   │  game.js: live game state    │
                   └──┬──────────┬─────────────┬──┘
                      │ Socket.IO│             │
     ┌────────────────┴─┐ ┌──────┴──────┐ ┌────┴──────┐
     │ /admin (before)  │ │ /host (TV + │ │ /play ×20 │
     │ editor, settings │ │  controls)  │ │           │
     └──────────────────┘ └─────────────┘ └───────────┘
```
- The pages never talk to each other directly: **everything goes through the server**.
- Flow on the laptop: log in on `/admin` → pick quiz + settings → **Launch game** →
  `/host` opens (full screen on the TV) and is used for the rest of the night.
- Only a logged-in browser can send control messages (Start, Next, …); the server
  checks this, so a player can't press Next.
- Socket.IO **rooms**: `host`, `players`, plus one room per team, so the server can
  send a message to exactly the right group.

### Where data lives
| Data | Where | Why |
|---|---|---|
| Quizzes, question pictures, music, background | Admin laptop browser (IndexedDB) | Survives server restarts; private until the game starts |
| Game backup (after every question) | Admin laptop browser (IndexedDB) | Saved by `/host` during the game; restored from `/admin` |
| Live game: players, teams, selfies, answers, scores, phase, timer | Server memory | One single truth |
| Player id | Each phone (localStorage) | Automatic reconnect |
| Music & background on the TV | `/host` reads them straight from IndexedDB (same laptop and browser as `/admin`, so they share it) | No need to send big files through the server |

### Running it
- **Building:** Claude runs `npm start` in the cloud session to test
  (`http://localhost:3000`), then pushes; the user tests on the Render URL.
- **Party:** Render, `https://xmas-game.onrender.com` (region Frankfurt, free tier). Fallback: the laptop over home Wi-Fi.
- Same code in both cases; the port comes from `process.env.PORT` (Render sets it).

## Planned file structure

```
xmas-game-/
├── CLAUDE.md
├── package.json
├── server.js          # Express + Socket.IO wiring: receives messages, calls game.js, sends results
├── game.js            # game state, phases, scoring rules (no Socket.IO code, so it's testable)
├── question-bank.js   # 678 quiz + 45 flag + 61 shape + 6 count + 79 photo + 123 Most Likely To questions + makeRandomQuiz (NOT in public/)
├── flags.js           # 45 country flags drawn as SVG text (NOT in public/)
├── country-shapes.js  # 61 country outlines as SVG paths, from Natural Earth (public domain) (NOT in public/)
├── count-puzzles.js   # 6 Christmas "Count it" puzzles drawn as SVG (NOT in public/)
├── photo-questions/   # JPEG photos for the Picture Round (5 from the user + 74 from Wikimedia Commons: landmarks, paintings, Christmas food and plants, animals; credits in CREDITS.md; NOT in public/)
└── public/            # everything the browsers download
    ├── admin.html / admin.js   # editor, settings, restore, launch (before the game)
    ├── host.html  / host.js    # the public TV screen + admin buttons
    ├── play.html  / play.js    # the phone screen
    ├── storage.js              # IndexedDB helpers (used by admin + host)
    ├── style.css               # shared Christmas styling
    └── sounds/                 # built-in sound effects (ticking, phone sounds)
```

## Socket.IO events

| Direction | Event | Payload |
|---|---|---|
| player → server | `join` (+ reply) | `{ name, emoji, photo }` (photo = 200×200 JPEG data URL) → `{ ok, playerId, name, emoji, photoUrl }` or `{ ok:false, error }` |
| player → server | `rejoin` (+ reply) | `playerId` → `{ ok, name, emoji, photoUrl }` |
| player → server | `answer` (+ reply) | `choice` (0–3) → `{ ok }` or `{ ok:false, error }` (first tap final) |
| host/admin → server | `hostLogin` (+ reply) | `password` → `{ ok, emojis, settings, limits, choices }` or `{ ok:false, error }` |
| host → server (logged in) | `startGame`, `next`, `pause`, `resume`, `resetGame` (+ reply) | – |
| host → server (logged in) | `makeTeams` (+ reply) | – (lobby + team mode only; shuffles all players evenly over `teamCount` teams, random captain per team; pressing it again = reshuffle) → `{ ok }` or `{ ok:false, error }` |
| player (captain) → server | `teamPhoto` (+ reply) | `{ photo, name }` (photo = 480×360 JPEG data URL ≤ 150 KB, or null to keep the current one; name only used when `teamNames` is 'own', 1–20 chars, unique ignoring capitals) → `{ ok }` or `{ ok:false, error }`. Only the team's captain, only in the lobby. |
| host → server (logged in) | `removePlayer` (+ reply) | player `name` (names are unique; the host never knows ids) → `{ ok }` or `{ ok:false, error }`. Works in every phase. |
| server → one player | `removed` | – (the host removed this player: the phone forgets its id and shows "The host removed you") |
| admin → server (logged in) | `launchGame` (+ reply) | `{ settings: { quizTime, voteTime, readingTime, mode, teamCount, teamNames }, quiz: { name, rounds } }` (times in whole seconds, numbers checked against `SETTING_LIMITS`, `mode`/`teamNames` against `SETTING_CHOICES`; changing a team setting clears the teams; quiz checked and cleaned by `checkQuiz`; only in the lobby) → `{ ok }` or `{ ok:false, error }`. |
| admin → server (logged in) | `randomQuiz` (+ reply) | `{ count (8, 12 … 40), avoid: [question texts already played] }` → `{ ok, rounds, freshLeft }` (a normal quiz's rounds; the admin saves it as a new quiz) |
| admin → server (logged in) | `restoreGame` (+ reply) | `{ base, progress }` from the laptop's IndexedDB → `{ ok }` or `{ ok:false, error }`. Only in the lobby (= after a restart). |
| server → host | `backupBase` | sent at Start (and on host login during a game): `{ gameId, savedAt, settings, quiz (null = test quiz; pictures as data URLs), order: [[roundIndex, originalIndex], …], players: [{ name, emoji, photo }], teams: [{ name, photo }] }` |
| server → host | `backupProgress` | after every question (and Start, remove player, host login): `{ gameId, savedAt, questionIndex (last FINISHED question), totalQuestions, players: [{ name, score, previousRank, teamIndex }], teams: [{ score, previousRank, captainName }] }` |
| player → server | `claimPlayer` (+ reply) | `name` (after a restore: "that's me") → like `join`'s reply, or `{ ok:false, error }` if already claimed |
| server → all | `lobbyUpdate` | `{ phase, quizName, quizQuestionCount, mode, teamCount, teamNames, unclaimed: [{ name, emoji, photoUrl }] (restored players whose phone hasn't tapped its name yet), teams: [{ name, photoUrl, ready, captainName, members: [names] }], players: [{ name, emoji, photoUrl, connected, team }] }` (`teams` empty until Make teams; `team` = team index or null; `name` null until an 'own'-name team chose one; `ready` = photo + name) (never player ids, never the questions!) |
| server → each screen | `serverVersion` | start time of this server run (pages reload when it changes) |
| server → all | `gameReset` | – (phones forget their player id) |
| server → host + each player | `gameState` | `{ phase, questionNumber, totalQuestions, question, answers (not during reading), paused, remainingMs, answerTimeMs, answeredCount, playerCount, readingTimeMs, imageUrl (only once the question is shown, if it has a picture), type ('quiz'|'vote'), isLastQuestion, nextStartsNewRound, round: { number, totalRounds, title, double, questionCount } }` (no `question`/`answers` during `roundTitle`); vote questions send `choices: [{ photoId, name, emoji, photoUrl }]` instead of `answers` (a vote = the chosen `photoId`); from `reveal` on also `{ correct, counts }` (quiz) or `voteResults: [{ photoId, name, emoji, photoUrl, votes, winner }]` (vote); in `leaderboard` also `leaderboard` (top 5); in `finished` also `ranking` (everyone). Ranking rows: `{ name, emoji, photoUrl, score, rank, change }`. Also `mode` ('solo'|'teams'). **Team mode:** `leaderboard` and `ranking` hold ALL teams (`{ name, photoUrl, score, rank, change, isTeam: true }`), and a quiz reveal adds `teamResults: [{ name, photoUrl, answer, agreed, size, points, tie, allAnswered }]`; each player's `myResult` adds `team: { name, score, rank, teamCount, + answer/agreed/size/points/tie }`, and `correct` = whether the player's OWN answer was right. Each player also gets `myAnswer` and `myResult` (`{ answered, correct, points, score, rank, playerCount }` + for votes `votedFor, pickedWinner, winnerNames, votesReceived`, from the reveal on). Who voted for whom is never sent. **`correct` is never sent before the reveal.** |

"(+ reply)" = Socket.IO acknowledgement: the sender passes a callback and the
server answers it directly.

Selfies are NOT sent inside socket messages after joining: each is served over
HTTP at `/photos/<photoId>` (a separate, shareable random id; cached by browsers),
and messages only carry the `photoUrl`. Question pictures work the same way:
`/question-images/<imageId>` (random id made at Launch; the url is only in `gameState`
once its question is shown). Pictures arrive with `launchGame` as JPEG data URLs
(≤ 300 KB each, checked by `decodeJpeg`), so Socket.IO's `maxHttpBufferSize` is 20 MB (a restore also carries all selfies).

Keep this table up to date when events change.

## Question format (as stored / exported)

Export file (`⬇ Export to file` on `/admin`, e.g. `Party 29 Dec.json`):
`{ "format": "xmas-quiz", "version": 1, "name": "…", "rounds": [ … ] }`. Import only
accepts files with `"format": "xmas-quiz"`, checks the shape (`roundsFromFile`) and always
adds a NEW quiz (" (imported)" is added when the name exists). The rounds look like:

```json
[ { "title": "Christmas Knowledge", "double": false, "questions": [
    { "type": "quiz", "question": "…", "answers": ["A", "B", "C", "D"], "correct": 0, "image": null },
    { "type": "vote", "question": "Who is most likely to …?", "image": null } ] } ]
```

## MVP scope

Everything in the "Game design" sections above is in scope (it was decided by the
user and replaces the earlier, smaller MVP list).

Later (only if time allows): funny result screens, reveal sounds (jingle, drumroll).

Out: player accounts, database, multiple simultaneous games.

## Build steps

**Party: 29 December 2026.** Order is chosen so a **playable solo game exists as
early as possible**; everything after milestone A builds on top of it. Dates are targets.

**A. Playable core (target 13 Dec)**
1. Setup: GitHub repo, Express "Hello" page, connect Render (auto-deploy from day one)
2. First live Socket.IO connection between two pages
3. Lobby: admin password, name + emoji join, duplicate names blocked, QR code,
   Start closes the lobby
4. Question loop with a built-in test quiz: reading time, timer, first tap final,
   end when all answered, pause/resume
5. Solo scoring (speed bonus), reveal (correct answer → bar chart), phone result,
   leaderboard top 5 with ↑↓, final ranking
6. Rounds: title cards, shuffle within round, double points
7. Most Likely To (solo rules)
8. Full test with real phones on Render: mostly checked while building; the full
   checklist test is done at the end, together with the dress rehearsal (28 Dec)

**B. Admin & content (target 18 Dec)**
9. Quiz editor: multiple quizzes, IndexedDB storage, export/import, game settings
10. Pictures in questions (done)
11. ~~Selfies (front camera, shrunk on phone)~~ (done early, together with step 3)

**C. Teams (target 22 Dec)**
12. Team setup: shuffle, number of teams, captain, team photo, team names,
    Start locked until all photos
13. Team scoring, team reveal, team leaderboard, team phone result

**D. Robustness (target 24 Dec)**
14. Reconnecting players, admin rejoin, remove player
15. Backup & "Restore game"

**E. Polish (target 27 Dec)**
16. Cosy classic design + animations (snow, bars, leaderboard slide, confetti)
17. Sounds: lobby & question music uploads, countdown ticking, phone sounds

**28 Dec:** enter the real questions, full dress rehearsal on the real hosting.

**If behind schedule, cut in this order:** phone sounds → animations → multiple
quizzes → picture questions. Never cut: reconnecting, backup/restore.

**Current step:** 28 Dec: real questions + dress rehearsal (all build steps done). (17 done: music uploads on /admin, ticking, phone sounds, podium drumroll + fanfare, 🔊 button. 16 done: fonts, gradients, snow, sliding leaderboard, podium + confetti, fuller question screen, growing vote bars, lobby picture. 15 done: backup on the host laptop, 🛟 Restore game on /admin, "tap your name" on phones. 14 done: remove player via the host's 👥 Players panel; phone/host refresh mid-question checked. 13 done: team scoring, reveal, leaderboard, phone results. 12 done: team settings, Make teams / Reshuffle, captain's team photo + name. Steps 9 (settings, editor, export/import) and 10 (pictures) done; 11 was done early. Steps 1–7 done, step 8 moved to the dress rehearsal; live at https://xmas-game.onrender.com, auto-deploy from `main` works.)

## Language

All screens and text in the game are in **English**.

## Commands

- `npm install` – download the libraries listed in `package.json`
- `npm start` – start the server (`node server.js`), on `http://localhost:3000`
  (or the port in `PORT`)
- Render settings: build command `npm install`, start command `npm start`
- Locally the host password comes from the environment, e.g.
  `ADMIN_PASSWORD=test npm start`. On Render it is set under Environment.
- `/admin` and `/host` use the same password check (`hostLogin`) and the same
  `sessionStorage` key `hostPassword`, so "Launch game" (same tab → `/host`) logs the
  host screen in automatically. The host lobby has a small "⚙ Admin" link back.
- Admin settings are remembered in the admin browser's `localStorage` (`settings`);
  the server keeps them in `game.settings` (in memory, defaults after a restart).
- Host screen has a temporary "New game" button (resets the lobby) for testing.
- Phases (`game.phase`): `lobby → roundTitle → (Next) reading (5 s) → answering (20 s) → reveal → (Next) leaderboard → (Next) reading or roundTitle … → finished`.
  After the last question's reveal, Next goes straight to `finished` (final ranking).
- Scoring: correct = `round(500 + 500 × remainingMs / answerTime)` (×2 in a double round), wrong/no answer = 0.
- Quiz format (in memory): a list of rounds `{ title, double, questions: [...] }`. `loadQuiz`
  shuffles each round's questions (Fisher–Yates) and flattens them into `game.questions`;
  each question gets `roundIndex` and `firstOfRound`.
  Rank = 1 + number of players with a higher score (equal scores share a rank);
  `change` = previous rank − new rank (null after the first question).
  game.js holds the rules and takes `now` as a parameter; server.js owns the clock
  and the single `phaseTimer`. Clients get `remainingMs` and compute their own
  local deadline (clocks differ between devices).
- Quiz editor (`/admin`): quizzes saved in the admin browser's IndexedDB via `public/storage.js`
  (`getAllQuizzes`, `saveQuizToBrowser`, `deleteQuizFromBrowser`; db `xmas-quiz`, store `quizzes`,
  one object `{ id, name, rounds, updatedAt }` per quiz). Autosave (0.4 s debounce). Last used quiz
  id in `localStorage` (`selectedQuizId`). First visit creates an "Example quiz". Rounds can be
  moved ↑↓; questions can't (they're shuffled per game anyway). "Launch game" lists problems
  (`findProblems`) before sending; the server keeps the launched quiz in `game.quiz` (kept
  across "New game", lost on a server restart → falls back to `TEST_QUIZ`).
- Question pictures: the editor shrinks them on a canvas to max 1024 px (JPEG, quality
  0.8 → lower until ≤ ~280 KB), stores them as data URLs in the quiz (also in exports).
- Built-in `TEST_QUIZ` (3 questions: round 1 = 1 quiz + 1 Most Likely To, round 2 = 1 quiz, double; kept short for quick testing)
- Settings: `game.settings` = `{ quizTime, voteTime, readingTime, mode, teamCount, teamNames }`
  (defaults 20 / 30 / 5 s, 'solo', 2, 'auto' in `DEFAULT_SETTINGS`; number limits in
  `SETTING_LIMITS`, choices in `SETTING_CHOICES`), set by the admin's "Launch game".
- Teams: `game.teams` = `[{ name, captainId }]`, each player has `teamIndex`. In team mode
  Start is refused (server + disabled button) until teams are made. A player who joins
  after Make teams goes into the smallest team (`addToSmallestTeam`). "New game" clears teams.
  The reading bar's CSS animation duration follows `readingTimeMs`.
- Team scoring (`teamResultFor` in game.js): majority answer; tie → 0; wrong → 0; right →
  `round((500 + 500 × slowestRemaining/answerTime, or 500 if anyone didn't answer) × agreed/size × double)`.
  Team size = members at that moment (offline members count, they just don't answer).
  Teams keep `score, lastPoints, previousRank, lastResult`; players get no points in team
  mode, and Most Likely To gives nobody points there ("just for fun").
- Remove player (`removePlayer` in game.js): their answer is deleted; during an open vote, votes
  FOR them are taken back (those voters may vote again); a removed captain gets a random
  successor; a team that becomes empty in the lobby → teams are cleared (Make teams again).
  If everyone left has answered, the question closes. The host's 👥 Players panel (lobby +
  host controls) lists everyone A–Z with 🟢 online / ⚪ offline and a Remove button.
- Backup & restore: the host page stores `backupBase` / `backupProgress` in IndexedDB
  (`public/storage.js`, DB version 2, store `backups`, ids 'base' and 'progress').
  `/admin`'s 🛟 Restore card shows it and sends both parts; `restoreGame` rebuilds players
  (new ids, `claimed: false`, offline), teams, quiz (new image ids), the shuffled order and
  scores, then continues on the leaderboard of the last finished question (or the lobby if
  none was finished). Phones show "Tap your name" (`claimPlayer`). `maxHttpBufferSize` 20 MB.
- Design (step 16): Google Fonts Playfair Display (titles) + Nunito (text), loaded in each
  page's <head>; colours in `style.css` (`--red`, `--green`, `--gold`, `--cream`). TV animations
  in `host.js`: `makeSnow` (40 CSS flakes), `slideToNewPlaces` (leaderboard rows start at their
  old row and slide; old rank = rank + change), `showPodium` (final ranking as a podium: drumroll
  captions, 3rd → 2nd → 1st with photo on a rising pillar, then `launchConfetti` (own code, no
  library), then 4th place and lower pop in below; phones wait `PODIUM_SHOW_MS` = 11.5 s before
  showing their place). Question screen: cream question banner, big timer circle (red in the
  last 5 s), "N of M answered" on the right, the picture or a swinging bauble in the middle;
  reveal bars have an A ▲ / B ◆ / C ● / D ■ label in the answer's colour underneath. Vote bars grow via a CSS transition.
  Lobby picture: chosen on /admin, shrunk to max 1920 px, stored in IndexedDB store `media`
  (DB version 3, `{ id: 'lobbyPicture', dataUrl, name }`), read by /host on the same laptop.
- Sounds (step 17): `public/sounds.js` (loaded by host + play) MAKES the sound effects with the
  Web Audio API (oscillators + noise), no sound files: `playTick`, `playNewQuestion`, `playCorrect`,
  `playWrong`, `playDrumroll`, `playCrash`, `playFanfare`, `playReveal` (TV, once per question when
  the reveal starts) and `playWhoosh` (TV, when the answer bars grow, only if still in the reveal). Audio is unlocked on the first tap/click
  (the phone's Join tap). Music: two files chosen on /admin (🎵 Music, max 15 MB, stored as a Blob
  in IndexedDB `media`: `{ id: 'lobbyMusic' | 'questionMusic', blob, name }`); /host plays lobby
  music in the lobby and question music while the timer runs (restarts each question, softer in
  the last 5 s), quiet otherwise. No file chosen → built-in music made in code (`SONGS` in
  sounds.js, a small step scheduler): lobby = Jingle Bells (public domain, 1857) on music-box bells
  + bass + sleigh bells; question = our own tense A-minor loop (running bass, drum, sleigh bells, bells). The TV's 🔊/🔇 button is remembered in `localStorage`
  (`soundOn`); a gold "Click anywhere…" hint shows while the browser blocks sound.
- Question bank (`question-bank.js`, server only, so phones can't download the answers):
  `QUIZ_BANK` per category, rows `[difficulty e/m/h, question, RIGHT answer, wrong, wrong, wrong]`;
  `VOTE_BANK` { normal, funny, spicy } as endings of "Who is most likely to …?". Rules for new
  questions (from the user's pub-quiz example): no answers that change over time (records,
  "the most", growing numbers), exactly one defensible answer, can be reasoned out, and fit 20–25 year olds (user found old-era trivia and
  year-guessing too hard, so those were removed; no Netherlands-specific questions).
  `makeRandomQuiz(count, avoid)`: rounds of 4 = 3 quiz (50% easy, 35% medium, 15% hard, easy →
  hard over the rounds, ~1 in 3 Christmas) + 1 vote (normal/funny/spicy in turns), answers
  shuffled, first round "Warm-up 🔥", last round "The Grand Finale 🎁" ×2. /admin's 🎲 button saves
  it as a new editable quiz; launched question texts go to localStorage `playedQuestions` and
  are avoided next time (reused only when the bank runs out).
  Flags: `FLAG_BANK` rows `[difficulty, country, wrong, wrong, wrong]` (country = key in
  flags.js; never a lookalike flag as a wrong answer). They mix in with the non-Christmas
  questions. Country shapes: `OUTLINE_BANK` (same row format, "Which country has this
  shape?", also non-Christmas). Count puzzles: `COUNT_BANK` in count-puzzles.js (counted
  by hand; they count as Christmas questions). A "Zoomed in" type was previewed and
  rejected by the user. Each generated question carries `bankKey` (question text, or
  `flag:<country>` / `shape:<country>` since those share their text) and picture questions
  `pictureSvg`; admin.js `drawingToJpeg` draws the SVG on a 900×600 canvas and stores it as
  `question.image` (JPEG), so they use the normal picture path. `playedQuestions` stores bankKeys.
  Picture Round: with 3+ rounds (12+ questions), the round just before the finale is
  "Picture Round 📸": 3 picture questions + 1 vote. Unplayed photos first (`PHOTO_BANK`,
  files in photo-questions/, sent as `image` data URLs, key `photo:<file>`; `keepOrder`
  keeps "Picture A / Picture B" answers in order), then unplayed drawings, then played ones.
  Photos only appear there; drawings can also show up in normal rounds (never twice per quiz).
- Team photos: `game.teams[i]` also has `photo` (bytes) + `photoId`; served at
  `/team-photos/<photoId>`, a new id on every retake (so no stale cached photo).
  Start needs every team `ready` (photo + name); a reshuffle makes new teams, so photos
  and own names are reset. The captain's phone opens the back camera
  (`capture="environment"`) and crops the middle 4:3 to 480×360.
- Auto-reload: the server sends `serverVersion` (its start time) on every connect;
  an open page that sees a different version reloads itself, so it never runs
  stale JavaScript after a deploy.
