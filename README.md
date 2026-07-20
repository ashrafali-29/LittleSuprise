# To My Thangapulla ❤️ — A Surprise Website

A private, emotional digital scrapbook made for your sister — photos, a year-by-year
timeline, a floating music player, and a hidden "open when you miss me" letter with
your voice recording and a typewriter reveal.

## How to open it
Just double-click `index.html`, or upload the whole folder to any free static host
(Netlify, Vercel, GitHub Pages) to get a shareable link. On mobile, opening the file
directly works fine — no server required.

## File structure
```
index.html        the page structure — all text lives here
style.css          all colors, fonts, layout, animations
script.js          all interactions (music player, gallery, letter popup, etc.)
letter-data.js     the exact letter text, kept separate so it's easy to edit
images/            all your photos, already compressed for fast loading
audio/
  background-music.mp3     plays after "Begin Our Memories" is tapped
  annas-voice.m4a           plays inside the hidden letter popup
  chinna-thaayaval.mp3      plays when she touches the featured photo
```

## What's in the Hidden Surprise (letter) now
- Tapping the button opens a full-screen modal with a fade + scale animation,
  blurred/darkened background, and page scrolling disabled.
- The letter types out with a typewriter animation, preserving every line break.
- Your voice recording (`annas-voice.m4a`) tries to autoplay; if the browser
  blocks that, a big "▶ Play My Voice ❤️" button appears instead.
- A premium mini audio player sits above the letter: play/pause, seekable
  progress bar, current time / duration, replay, and a volume slider.
- Closing the modal (✕, backdrop click, or Esc) stops and resets the voice
  recording, resets the typewriter, and re-enables scrolling.

## The featured "touch the photo" song
- One photo is set as a glowing, floating "featured" card in Our Memories.
- Tapping it pauses whatever background music is playing (remembering the
  exact timestamp), plays **Chinna Thaayaval**, and shows a full-screen
  overlay with floating hearts, sparkles, and a mini player.
- Closing the overlay (or letting the song finish) resumes the background
  music from the exact second it left off. Only one audio source ever plays
  at a time across the whole site.

## The new photo carousel
- A slow, seamless right-to-left auto-scrolling row sits below the existing
  photo grid (that grid is untouched). It pauses on hover (desktop) and
  while swiping (mobile), and clicking any photo opens the same lightbox as
  the rest of the gallery.

## A note on "Hidden Just for You"
You asked me to move a set of satellite-style images into a new section —
I couldn't find those among your uploaded files (only family photos and the
two songs came through), so I've left that section out for now rather than
filling it with placeholder images. Send over the actual photos you meant
and I'll wire the section up right away.

## Things you can easily change

**Titles, captions, and the "reasons" cards**
Open `index.html` and search for `(edit me)` — every placeholder caption in the
timeline and the "Reasons You're Special" cards is marked this way so you can
swap in your own words.

**The letter**
Open `letter-data.js` — the whole letter lives inside one block between two
backtick ( \` ) characters. Edit the text, but don't touch the backticks
themselves.

**Photos**
Drop a new image into `images/`, then point to it from `index.html`
(look for `<img src="images/...">` tags in the Memories gallery or the
Journey timeline).

**Music**
Replace `audio/background-music.mp3` or `audio/annas-voice.m4a` with your own
files (keep the same filenames, or update the `src` in `index.html`).

**Colors**
Open `style.css` and edit the values at the very top under `:root {}` —
`--pink`, `--lavender`, `--gold`, etc. Every color on the page comes from
those few lines.

Made with ❤️ — hope it makes her smile.
