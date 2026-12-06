# TikTok kit — adjacent-tiktok.mp4

Vertical 1080x1920, 29.7s, H.264 + AAC, voiceover, no music (pick a trending sound at 15–20% volume in the app).

## Caption

Your job isn't one job. It's about thirty tasks, and AI is already taking some of them.

Free 5-minute scorer, no account, nothing leaves your browser: frost260-sys.github.io/app

#career #ai #jobsearch #careertok #futureofwork #adjacent

## Alternate hooks (first frame text, swap the card if A/B testing)

- "Your job isn't one job."
- "AI isn't taking your job. It's taking four of your tasks."
- "Rate 30 tasks. Get a 4-week plan."

## Posting notes

- Upload the MP4, do not use the web recorder.
- Cover frame: 0.0s (the hook card).
- Keep text out of the bottom 320 px and the right 140 px; the UI eats them.
- Reply to the first 10 comments with the link in plain text.
- Pin a comment: "free, no login: frost260-sys.github.io/app"

## Rebuild

```bash
node scripts/promo/cards.mjs        # title cards
node scripts/promo/capture.mjs      # screencast frames from 127.0.0.1:8124
powershell -File scripts/promo/vo.ps1
powershell -File scripts/promo/build-video.ps1
```
