# Audio Player Web Component

**Live Demo:** https://audio-player-web-component.vercel.app

This project features a custom `<audio-player>` element built with a JavaScript class, the Shadow DOM, and no dependencies. The page uses the element to showcase three of my own compositions.

![Screenshot of the Audio Player Web Component page showing three tracks with progress bars and playback controls.](https://d239iudnqz2nm2.cloudfront.net/github/audio-player-web-component/readme/audio-player-web-component-screenshot.png)

## Features

- **Drop-in element:** Add a player with one tag: `<audio-player title="..." src="..."></audio-player>`.
- **Encapsulated markup and styles:** Each player renders its own title, progress bar, and controls inside a shadow root, so page styles don't leak in.
- **Custom progress bar:** Shows current time, total time, and remaining time. Click or drag the timeline to seek.
- **Skip controls:** Buttons jump back or forward 10 seconds.
- **Keyboard shortcuts:** These will control the active player.

  | Key               | Action             |
  | ----------------- | ------------------ |
  | <kbd>Space</kbd>  | Play or pause      |
  | <kbd>&larr;</kbd> | Back 10 seconds    |
  | <kbd>&rarr;</kbd> | Forward 10 seconds |

- **One track at a time:** Starting a player pauses any other player on the page and makes it the active player for keyboard shortcuts.
- **Reliable seeking in Safari:** Seeks made during playback are queued and applied one at a time, each waiting for the `seeked` event, so desktop Safari doesn't jump back to the old position while buffering.
- **Animated background:** A slow animation of ambient colors fills the background while music plays. When playback stops, it dims and the animation pauses after 5 seconds.

## The Music

I wrote each of these and performed the electric bass parts.
 - **The Beginning:** Composition for full orchestra, composed and mixed in Logic Pro with Spitfire's BBC Symphonic Orchestra sound library. This one is the most recent of the three.
 - **Slap Bass Solo:** Funk bass solo, recorded in Cakewalk. Drums created with General MIDI. Written not long after I attended [Berklee College of Music](https://www.berklee.edu/), where I studied slap bass lines with [Anthony Vitti](https://www.berklee.edu/faculty/anthony-vitti).
 - **Electric Bass Concerto in E Minor – 1st Movement:** Composition for full orchestra and solo 6-string bass, composed and mixed in Cakewalk with E-mu SoundFonts and effects. Written for a personal demo of performance and composition skills.

## How to Run

The scripts are ES modules, so the page needs a server to run. The `index.html` file cannot be opened directly in the browser.

From the project's root folder, start any static server. Here are a few examples using port 3000:

### Node.js

```bash
npx http-server -p 3000
```

### Python

```bash
python3 -m http.server 3000
```

Then open <http://localhost:3000>.

The Live Server extension for VS Code is another option.

## Using the Component

`AudioPlayerClass.js` is imported via the page script, so import [`./scripts/script.js`](./scripts/script.js) into [`index.html`](index.html).

```html
<script type="module" src="./scripts/script.js"></script>
```

Add as many players as you need, specifying an `id`, `title`, and `src`.

```html
<audio-player
  id="player-one"
  title="Player One"
  src="./audio/firstSong.mp3"
></audio-player>
```

Then for each player, query the DOM for the component using its `id`, assign it to a variable, and place it in the `allPlayers` array in [`./scripts/script.js`](./scripts/script.js). The component you place first in the `allPlayers` array will become the active player when the page loads. This means the keyboard shortcuts will initially be assigned to that player.

```javascript
const playerOne = document.querySelector('#player-one');
const playerTwo = document.querySelector('#player-two');
const asManyAsYouNeed = document.querySelector('#as-many-as-you-need');

const allPlayers = [playerOne, playerTwo, asManyAsYouNeed];
```

### Attributes

| Attribute | Description                                                                                  |
| --------- | -------------------------------------------------------------------------------------------- |
| `id`      | A unique identifier for the component. Used in [`./scripts/script.js`](./scripts/script.js). |
| `title`   | Text to be displayed at the top of the player. This text is inserted as HTML.                |
| `src`     | The location of the audio file to be played.                                                 |

### Page-Level Wiring

The component handles seeking, skipping, and the timeline on its own. The page script, [`scripts/script.js`](scripts/script.js), handles everything that involves more than one player, using these public members:

| Member                         | Description                                                                       |
| ------------------------------ | --------------------------------------------------------------------------------- |
| `audioElement`                 | The player's internal `<audio>` element. Listen to its `play` and `pause` events. |
| `isActive`                     | When `true`, this player responds to keyboard shortcuts.                          |
| `pause()`                      | Pauses playback.                                                                  |
| `flipPlayPauseButtonToPlay()`  | Shows the pause icon when the track is playing.                                   |
| `flipPlayPauseButtonToPause()` | Shows the play icon when the track is paused.                                     |

Note that the play/pause icon is switched by the page script, not by the component. If you reuse the component elsewhere, call `flipPlayPauseButtonToPlay()` on `play` and `flipPlayPauseButtonToPause()` on `pause`, as [`scripts/script.js`](scripts/script.js) does.

## Project Structure

```text
.
├── audio                        # Contains the audio files for the demo.
├── index.html                   # Where the <audio-player> elements are placed.
├── scripts
│   ├── AudioPlayerClass.js      # The <audio-player> element.
│   ├── background.js            # Starts and stops the background animation.
│   └── script.js                # Connects the players, background, and loading screen.
└── styles.css                   # CSS styles for the page layout and background.
```

## License

The code is licensed under the [MIT License](LICENSE).

The music in the [`audio`](audio) folder is licensed separately under [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/). You may share it unchanged for noncommercial purposes with credit to Russell Edward Propert. See [`audio/LICENSE`](audio/LICENSE) for details.
