# The Last Square

The opening of **MateCheck** runs for 1 minute 52 seconds. Its last move demonstrates a rally. The king steps off a square and a pawn rises there. The sixty-fifth square belongs to the story. The rules and playable board still use 64 squares.

## Install on GitHub Pages

1. Start with a clean checkout of [MateCheck](https://github.com/requiemdoomed/MateCheck). The update was built against commit `545d8f085966d6ecf3c022ec9a85a11efab87215`. Keep any local work in its own commit or branch first.
2. Use **one** archive. The update ZIP contains changed paths only. Extract its contents into the repository root, with `index.html` beside `README.md`. Merge the `assets` and `tests` folders, keeping files absent from the update. If your copy has newer edits, compare those files before replacing them. The full ZIP already contains the complete project under `MateCheck/`.
3. Open `index.html`. Choose **Play the game**. Check the book icon, Voice, Storybook, pause and Skip. For an HTTP preview run `python -m http.server 8000` from the project root and visit [localhost](http://localhost:8000/).
4. Review the diff and include the new files when committing to your Pages source branch. Keep the existing publishing folder. The MP4 is a separate preview. The live page draws the scenes itself.

## Chapter timings

| Start | Chapter | Animation and sound |
| --- | --- | --- |
| 0:00 | Sixty-four lands | Morning bells sound over a coastal kingdom. The map folds into a chessboard. |
| 0:16 | The last defence | Seren intercepts the rook. Three ink panels break across the stage. Her ruby strikes the board. |
| 0:40 | The king who never won | One bell answers the falling rain. Ghosts appear in the reflected court. |
| 1:04 | The wish | The king asks for both sides to have the same chance. Rain stops, reverses and carries the ruby home. Two bells sound as the first pawn rises. |
| 1:36 | The sixty-fifth square | A shadow interrupts the reunion. The story closes on the game title. |

## Files and editing

| Path | Purpose |
| --- | --- |
| `index.html`, `assets/css/matecheck.css`, `assets/js/main.js` | Landing buttons, screen changes, story markup and integration with the existing sound settings. |
| `assets/js/game.js` | Keeps a copy of the current save in memory for same-tab replay if storage is denied. Persistent saves still require browser storage. |
| `assets/js/story.js` | Chapter boundaries, speakers, dialogue and one silent cue for the reversal. Times are seconds from the beginning. |
| `assets/js/stage.js` | Canvas drawing at 1280 × 600, including curtains, royal pieces, panels, weather, highlights and the returning pawn. Each frame depends on the playhead. |
| `assets/js/theatre.js`, `assets/css/story.css` | Music, timing, keyboard and touch controls, chapter menu, speech, captions and responsive layout. |
| `assets/story/` | Seven WebP illustrations, the final stereo `bells.mp3` mix, Cormorant Garamond Bold and its licence. Preserve the original image proportions and the royal piece cutouts when replacing art. |
| `MateCheck.ipynb` | Rebuilds the web scripts and styles. Keep the supplied HTML, story media and extra development tools alongside it. Mirror code edits in the relevant writefile cell before running the notebook again. |
| `README.md`, `assets/img/last-square.jpg` | Player guide and in-game screenshot. |
| `tests/story.test.js`, `tests/story-browser.cjs` | Cue checks and optional Chromium integration tests. |
| `tools/film.cjs` | Reuses the stage and cue sheet for a captioned video without player controls. |

**Audio.** The stereo mix combines a new orchestral score, rain, synthesized bells and ruby impacts, and the original game’s closing sting. Changes to the length of a scene need corresponding edits to the cue sheet, stage timings and audio. The game offers browser-generated narration using the available system voices. The video uses captions and instrumental audio.

**Accessibility.** The book opens a chapter list. Left and right arrows step through the lines. P pauses or resumes. Escape closes the chapter list or skips the story. The stage also responds to a tap. Storybook holds each spoken or written line. The silent reversal runs through to Seren’s next line. Reduced motion shows a still for each beat. Leaving the tab pauses playback. If audio is unavailable, captions and navigation keep working.

## Verification

Run these from the repository root with Node.js installed.

```sh
node tests/engine.test.js
node tests/tutorial.test.js
node tests/story.test.js
node tests/selfplay.js 3 beginner beginner
```

The following developer-only steps use Playwright. To test an existing Chromium executable, set the environment variable `CHROME` to its path. Set `MATECHECK_URL` to a local HTTP address to test that build instead of opening the local file.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/story-browser.cjs
```

## Optional video export

From Bash with FFmpeg on the path, export 1280 × 720 H.264 video and AAC audio. The renderer writes raw binary frames to the pipe. On Windows use Git Bash or WSL.

```sh
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
node tools/film.cjs | ffmpeg -f rawvideo -pixel_format rgba -video_size 1280x720 -framerate 24 -i - -i assets/story/bells.mp3 -c:v libx264 -crf 17 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart film.mp4
```

Keep developer dependencies and exported films outside your commit. Players only need the supplied game files.
