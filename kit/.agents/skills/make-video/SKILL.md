---
name: make-video
description: Makes a finished video file with voice, captions, slides and the real app being used, for a demo, product tour, tutorial, presentation, advert or short phone clip. Use when the user wants a video, a screen recording with explanation, a voice-over, or a script that will be filmed.
---

# Make a video

Order that works: **words, then voice, then pictures.** The length of each spoken sentence decides when something happens on the screen. Never the other way round.

## 1. Clarify (at most four questions, with a suggestion for each)
Who watches and what should they do afterwards? How long? Which language and voice? Wide (`1920x1080`) or phone (`1080x1920`)?

## 2. Check the tools
```
node .agents/kit-tools/video.cjs ready
```
If something is missing, show the install command and ask first. **Voice:** `computer` works offline, but sounds like a machine. Voices such as `en-US-AndrewNeural` or `hi-IN-MadhurNeural` sound natural, but they send the spoken text to Microsoft through the free, unofficial `edge-tts`. Say this once and get a yes. For paid or public advertising advise a voice service with a clear licence, or the user's own recording. See choices with `video.cjs voices en`.

## 3. Write the script and show it
Follow `references/script.md`. Show the user a table: scene, what we see, what is said, seconds. **Wait for the yes.** Changing words now takes a minute, later it means filming again. Every claim must be true in the real product.

## 4. Prepare the film
`video.cjs init` writes `docs/video/video.json`. All fields are in `references/video-json.md`.
- Look at the real page for buttons and names. Do not guess selectors.
- Start the app with `run-app`. Use a **test account and invented data**. No real names, emails, keys or customer data in the picture.
- Passwords never go into the file: `"type": "$DEMO_PASSWORD"` reads an environment variable that the user sets.
- Steps are really clicked. Do not film steps that pay, send, publish or delete real things.
- Desktop, phone or editor program? The user records it with the system recorder (Windows: `Win+Alt+R`), and the file becomes a scene.
```
node .agents/kit-tools/video.cjs plan
```

## 5. Make it
```
node .agents/kit-tools/video.cjs make --draft
```
`--draft` is fast and smaller. Filming takes as long as the video. Close heavy programs first, and do not run builds or tests at the same time, or steps come late. Only some scenes again: `make 03-demo`. At the end run `make` without `--draft`.

## 6. Look at it. This step is not optional
1. Open the picture `docs/video/.video-work/look-1.jpg` and look at **every** field: right screen for the sentence, nothing cut off, no error message, no empty page, no private data, captions readable.
2. Repair each line that begins with "Late" or "Check".
3. You cannot hear. Ask the user to listen once: names spoken correctly, speed, language. Correct a word with `read`.
4. Repair only the affected scenes, then look again.

Report: file, length, voice, what was really filmed and what is only a slide, what you could not check.

## Never
- A copied voice or face of a real person without their clear consent. No invented customers, reviews or numbers.
- Music or pictures without a licence for this use. Write the source into `docs/video/SOURCES.md`.
- Show something as working that does not work. If it is only planned, the video says so.
- Upload or publish. The user does it, or says yes for exactly this file and place.
