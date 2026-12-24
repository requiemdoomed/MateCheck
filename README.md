## [MateCheck](https://requiemdoomed.github.io/MateCheck/)

**Chess, played backwards.**

In normal chess you start with a full army and end up (if things go badly) with a lonely king. MateCheck flips that. Both sides start with only a king and a queen, the fallen pieces come back one by one, and the first player to stand their whole army in the classic starting position calls **MateCheck** and wins.

MateCheck runs in a browser with HTML, CSS and JavaScript. Play against the computer with an optional chess clock. The opening story, **The Last Square**, follows the Ivory King and Seren through five chapters of an animated paper theatre.

![MateCheck cover](assets/img/cover.png)

## Play it:

**Option 1: just open it.** Download or clone this repo and double-click `index.html`. That's it. No install, no server, works offline.

**Option 2: GitHub Pages.** Fork the repo, go to *Settings > Pages*, pick the `main` branch and the root folder, and your copy will be live at `https://<your-username>.github.io/MateCheck/` in a minute or two.

## How the game goes?

1. Choose **Play the game** to watch the 1 minute 52 second opening. Choose **Quick start** to skip the story.
2. On your first visit you get a short **tutorial**: twelve quick lessons on the real board. Each one has a small task, and a *Show me* button if you get stuck.
3. Then you pick your opponent, your colour, how the match ends, a chess clock and a battlefield, and the match begins.

### Rules:

- Each side starts with only its **king and queen**. Everything else waits in the reserve.
- **Rally:** when one of your pieces leaves a square on your **muster ground** (ranks 3-4 for White, 5-6 for Black), a piece from your reserve can rise on the square it just left. Most good moves raise someone.
- **Sealing:** when a pawn, knight, bishop or rook reaches its own starting square, it's sealed there for good. It can't move and can't be taken.
- **Pawns walk backwards**, toward their own second rank. From the fourth rank they can jump two squares back.
- **Bishops keep their colour.** You have a light-square bishop and a dark-square bishop in reserve.
- **Only kings and queens can capture.** Capturing doesn't kill anything, it **banishes** the piece back to its owner's reserve. Other pieces never capture and never give check.
- **Shields:** in its own half of the board, a piece with a friend standing next to it can't be banished.
- **Courts are closed:** no piece may step into the enemy's two home ranks.
- **Check exists, checkmate doesn't.** You can't leave your king in check, and a move that would leave the other king with no escape isn't allowed.
- **Recall:** if one of your pieces gets stuck, you can send it back to the reserve instead of moving.
- **Dawn:** if nobody finishes, the game ends after 100 moves each, and whoever has more pieces home wins. There's no draw by repetition, so stalling never saves you.

### Two endings:

**MateCheck at Dawn** (the classic): stand all sixteen pieces on their starting squares and you win on the spot. If nobody manages it, dawn breaks after 100 moves each and more pieces home wins. With a clock, running out of time loses.

**The Grand Revival** (the idea MateCheck started from): every fallen piece has to be revived and walked back to its square. MateCheck still wins instantly, but when a clock runs out (or dawn breaks) nobody loses on time. The revival is counted instead:

| | Points |
|---|---|
| each comrade (pawn, knight, bishop, rook) standing anywhere on the board | 1 |
| each piece standing on its home square, royals included | +1 |

So a sealed rook is worth 2, a knight still walking home is worth 1, and a full army at home is 14 + 16 = 30. The higher score wins. If the scores are level, more pieces home wins; if that is level too, the side whose flag fell loses, and at dawn it's a draw. Banishing an enemy comrade knocks its score down, so the royals matter right to the last second, and the computer leans harder on the count as its clock runs low. Both scores are shown live in the side panels.

The one piece of advice I'd give: **fill your back rank first.** Sealed pawns never move again, so if you close your pawn wall too early your rooks, bishops, king and queen can never get home.

### Controls:

- Click a piece, then click where it should go. Or drag it.
- When a comrade can rise behind your move, a small picker pops up. Press `1`-`5` to choose, `0` for nobody, `Esc` to cancel. (You can switch the picker off in the settings and let the game choose for you.)
- Select a piece and press **Recall** under the board to send it back to the reserve.
- `Ctrl+Z` takes back a move, `H` asks for a hint. Arrow keys and `Enter` work on the board too.
- During the story, use the left and right arrows to step through the dialogue, `P` to pause or resume, and `Esc` to skip. When the stage has focus, `Space` and `Enter` advance the story.

### Timer:

Pick a time control when you start a match: **untimed**, **15 + 10**, **10 + 0**, **5 + 3** or **3 + 2** (minutes each, plus seconds added after every move). Your clock runs on your turn, the computer's on its turn. In the classic ending whoever hits zero first loses; in the Grand Revival a falling flag ends the match and the revival is counted. The last ten seconds tick. Undo puts the time back the way it was, and the clock pauses if you leave the board or switch to another tab, so a casual game is never lost to a phone call. You can also **resign** from the top bar.

### The Last Square

![The Ivory King under a paper moon in Act II](assets/img/last-square.jpg)

The bells of Castle Ivory ring once for every friend who comes home. One evening the king hears a single bell. His wish to hear a second becomes the first move of MateCheck.

**Cinematic** plays automatically. Switch to **Storybook** for time to read each line. Open the book at the upper left to jump to any chapter. The lower-left voice control uses your browser’s speech synthesis when available. The game honours reduced motion. During a match, **Story** pauses the clock and returns you to your position after playback.

See the [story guide](STORY.md) for the chapter timings, artwork, music, notebook and film export.

### Match music

The Grand Hall continues the orchestral music of *The Last Square*. Flute, harp, celesta and strings accompany the tutorial and six changing landscapes. The music shifts to Steel and Thunder when a match gets tense. Wins, losses and draws each have their own ending. The Music slider controls all twelve cues. The Effects slider controls sounds such as piece moves and checks.

### Game Modes:

- **Beginner-friendly** looks one move ahead for each side and sometimes picks a weaker idea on purpose. Good for learning.
- **Expert Courtroom** searches up to eight half-moves deep in about a second, guards its muster ground and punishes loose pieces. It's not unbeatable, but it doesn't give much away.

### Battlefields

- **The Last Stand:** both kings shield their queens near home. The default, and the easiest to learn on.
- **Crossroads:** the royals start out in open country. Expect early raids.
- **The Long Road:** each royal pair wakes up deep in enemy land and has to march home.

## Languages Used:

Plain HTML, CSS and JavaScript. All game assets ship with the repo. No frameworks or build step are required. Optional speech depends on the voices your device provides.

- **Rules engine:** a 64-square board array, incremental Zobrist hashing, make/unmake with an undo stack. The "no checkmate" rule is enforced by checking, for every move that gives check, whether the other side still has a way out.
- **Computer opponent:** negamax with alpha-beta and principal variation search, iterative deepening, a transposition table, killer and history move ordering, late move reductions, check extensions and a quiescence search over captures. It runs in a Web Worker so the board never freezes, with a fallback to the main thread if workers aren't available.
- **Evaluation:** "work remaining". For each army it adds up how many moves every piece still needs to get home, using breadth-first search around that army's own sealed pieces, so it understands when a piece is locked out for good.
- **Sound:** the theatre plays a local stereo MP3. Match music is decoded with the Web Audio API and looped sample-accurately (the MP3 encoder's lead-in is skipped using exact lengths from `manifest.js`). Move sounds are synthesized live with oscillators and noise. There's an optional narrator that uses your browser's built-in voices.
- **Clock:** measured with `performance.now()`, charged when a move is made, with the increment added and a snapshot kept per move for undo.
- **Privacy and saves** — Play is temporary by default. Choose **Privacy** on the landing page to save matches, settings and tutorial progress in this browser. You can also load an earlier save, stop saving or erase MateCheck data. The game sets no cookies and includes no analytics.

Use a modern browser with Canvas 2D and HTML dialog support.

Made by **Swayam Shakya** ([@requiemdoomed](https://github.com/requiemdoomed)).

[Limelight](https://fonts.google.com/specimen/Limelight) by Sorkin Type, [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) by Cadson Demak and Cormorant Garamond by the Cormorant Project Authors use the SIL Open Font License. See `assets/fonts/` and `assets/story/OFL.txt`. The Last Square uses AI-assisted illustration, orchestral music and rain ambience. The new instrumental score was created with Sound and edited for looping and level balance. The new instrumental score was created with Sound and edited for looping and level balance. The new instrumental score was created with Sound and edited for looping and level balance.
