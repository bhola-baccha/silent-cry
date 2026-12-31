# silent cry

A short animated page, timed to music. Headphones on.

**See it here:** https://bhola-baccha.github.io/silent-cry/

The song isn't included. The page plays `beats.mp3` instead, a drum track made to match the animation.

## Run it on your computer

```
git clone https://github.com/bhola-baccha/silent-cry.git
cd silent-cry
python -m http.server 8000
```

Then open http://localhost:8000

Don't open `index.html` by double-clicking it. The browser then blocks the audio file, and you only hear a simple heartbeat.

## Use the song instead of the beats

The animation is timed to "Zeher", the version that is 3:07 long (186.85 seconds). Other versions will drift.

1. Get your own copy of the song as an mp3.
2. Delete `beats.mp3`.
3. Rename your song to `beats.mp3` and put it in the same place.
4. Reload with Ctrl+Shift+R.

Or skip all that: click **Choose the song file** on the page and pick your mp3. It stays in your browser and isn't uploaded.

Please keep the copy with the song on your own computer. A fork of this repo is always public, and a GitHub Pages site can be opened by anyone with the link, even when its repo is private.
