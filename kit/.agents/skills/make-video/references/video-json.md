# video.json

Paths are relative to the file. The result is a video, and an `.srt` file with the captions for YouTube and others.

```json
{
  "out": "demo.mp4",
  "size": "1920x1080",
  "voice": "en-US-AndrewNeural",
  "read": { "MySQL": "My S Q L" },
  "look": { "background": "#0c1a12", "accent": "#34d399" },
  "before": [
    { "open": "http://localhost:3000/login" },
    { "type": "demo@example.com", "into": "#email" },
    { "type": "$DEMO_PASSWORD", "into": "#password" },
    { "click": "text=Sign in" },
    { "waitFor": "text=My orders" }
  ],
  "scenes": [
    { "id": "01-title", "show": { "title": "College Canteen", "text": "Order first" }, "say": ["This is College Canteen."] },
    { "id": "02-demo", "show": "http://localhost:3000/orders",
      "say": ["Asha orders during class.", "The kitchen sees it at once."],
      "do": [
        { "on": 1, "click": "text=New order" },
        { "on": 1, "type": "Masala dosa", "into": "#dish" },
        { "on": 2, "press": "Enter" },
        { "on": 2, "after": 0.8, "mark": ".order", "for": 2 }
      ] }
  ]
}
```

## For the whole video
| Field | Meaning |
|---|---|
| `voice` | `computer`, `computer:Name`, a natural voice such as `hi-IN-MadhurNeural`, or `none` (captions only) |
| `rate` | Speed of the voice in percent, for example `-8` or `10` |
| `read` | Words that the voice must say differently |
| `zoom` | Size of web pages, normally `1.25`. More for phone videos and small text. The page thinks the window is smaller |
| `captions` | `false` switches them off |
| `music`, `musicVolume` | File with a licence for this use, normally `0.08` |
| `look` | `background`, `text`, `accent` as `#rrggbb`, and `font` |
| `before` | Steps before filming, for example signing in. The same browser is used for all scenes, and is deleted afterwards |

## A scene
| Field | Meaning |
|---|---|
| `id` | Short name such as `03-demo` |
| `say` | Sentences. A sentence can also be `{ "text": "...", "pause": 1, "read": "...", "audio": "my-voice.wav" }`. With `audio` your own recording is used |
| `show` | See below |
| `before` | Steps before this scene that nobody sees, such as going to the right place |
| `do` | Steps that are filmed |
| `from` | For a video clip: start at this second |
| `full` | `true`: whole picture without a frame |

| `show` | Result |
|---|---|
| `{ "title", "text", "points", "number", "code", "image" }` | Slide. Points appear one by one with the last sentences |
| `"http://localhost:3000/x"` | Real page in a frame |
| `"same"` | Goes on with the page of the scene before, without loading again |
| `"stage.html"` | Your own page for diagrams and animation. Elements with `data-on="2"` get the class `on` at sentence 2 |
| `"picture.png"` | Picture, slowly moving closer |
| `"record.mp4"` | Clip of a desktop program or phone. Its own sound is removed. If it is shorter than the voice, the last picture stays |

## Steps
Each has exactly one action. `on` is the number of the sentence (from 1), and `after` waits more seconds. Without `on` it follows the step before.

`open` address, `click`, `point` (only move the pointer), `type` with `into`, `press` (`Enter`, `Control+k`), `scroll` (pixels or element), `mark` with `for` seconds (everything else gets darker), `hide` (private things), `wait` seconds, `waitFor`.

An element is a CSS selector or `text=Save`, which finds the visible text, label or placeholder.

## When it goes wrong
| Message | Do this |
|---|---|
| Not found on the page | Look at `failed-....png` beside the other working files. Wrong page, not signed in, or another name |
| Began late | Fewer steps for this sentence, a longer sentence, or prepare it in `before` |
| Steps need more than the voice | Add a sentence or remove a step |
| No sound for a sentence | The voice does not speak this language |
| Voice service gave no sound | Change a word in that sentence, try later, or use `computer`. Finished sentences are kept |

Not possible: pages that forbid automated browsers, windows of the operating system inside the browser, frames from other addresses, and the sound of the page.
