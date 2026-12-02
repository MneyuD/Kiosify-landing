# Kiosify Landing Page

Animated landing page for Kiosify — self-order kiosk + kitchen display (KDS) on Square POS.

**Stack:** Vite · React 18 · TypeScript · scroll-scrubbed video story · Three.js (silk ribbon) · GSAP ScrollTrigger · Lenis (smooth scroll)

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
npm run preview    # preview the production build
```

## Deploy to Vercel

1. Push this folder to a Git repo (GitHub/GitLab/Bitbucket).
2. On vercel.com → **Add New Project** → import the repo. Vercel detects Vite automatically
   (build `npm run build`, output `dist`) — `vercel.json` already sets this.
3. Optional env var: `VITE_APP_URL` = URL of the admin app (e.g. `https://app.kiosify.com`).
   "Sign in" and "Connect Square" link to `${VITE_APP_URL}/auth`.

Or from the CLI: `npx vercel` (preview) / `npx vercel --prod`.

## Page structure

| Section | File | What happens |
|---|---|---|
| Story (top of page) | `src/components/StorySection.tsx`, `src/story/` | A 68 s AI video that plays as you scroll, forwards and backwards: the hungry boy, the Kiosify logo on the glowing panel, ordering and paying on a Square Stand, the Square sync, the kitchen and the handoff. Real text is laid over the video (captions, cart/approved/KDS/ready chips) and the real Kiosify logo is drawn as particles on the panel. Timings and video variants live in `src/story/timeline.ts`. |
| Story video files | `public/story/` | 9:16: `story.mp4` (720×1280) and `story-sm.mp4` (540×960, phones). Optional 16:9: `story-wide.mp4`, used full-bleed on landscape screens once `WIDE` is set in `timeline.ts`. All encoded with a keyframe every 8 frames so scrubbing stays smooth, plus one still per scene. |
| Admin dashboard mockup | `src/components/Dashboard.tsx`, `charts.tsx` | Browser-frame mockup with 6 auto-rotating tabs (Overview, Revenue, Dishes, Customers, Orders, Kitchen) filled with sample data; charts have hover tooltips. Sample data is at the top of `charts.tsx`. |
| Setup flow, pricing, sign-up, footer | `src/components/Sections.tsx` | Merchant → Location → Active Code → Device, with a typing code animation; 3 plans; sign-up form (client-side only — wire `submit` to your API). |

## Notes

- The sign-up form doesn't send data anywhere yet: `Signup.submit` only shows the "Connect Square" step.
- `prefers-reduced-motion` turns off smooth scrolling and shows one still per scene instead of the scroll video.

## Rebuilding the story video

The source clips live outside the repo, in `D:\KNG_Kiosify\story-videos\` (`1.mp4` … `9.mp4`, 9:16). With ffmpeg installed, run from that folder:

```bash
# join all clips, re-encode for scroll scrubbing (no audio, a keyframe every 8 frames)
ffmpeg -i 1.mp4 -i 2.mp4 -i 3.mp4 -i 4.mp4 -i 5.mp4 -i 6.mp4 -i 7.mp4 -i 8.mp4 -i 9.mp4 \
  -filter_complex "[0:v]scale=720:1280,fps=24,setsar=1,settb=AVTB[v0];[1:v]scale=720:1280,fps=24,setsar=1,settb=AVTB[v1];[2:v]scale=720:1280,fps=24,setsar=1,settb=AVTB[v2];[3:v]scale=720:1280,fps=24,setsar=1,settb=AVTB[v3];[4:v]scale=720:1280,fps=24,setsar=1,settb=AVTB[v4];[5:v]scale=720:1280,fps=24,setsar=1,settb=AVTB[v5];[6:v]scale=720:1280,fps=24,setsar=1,settb=AVTB[v6];[7:v]scale=720:1280,fps=24,setsar=1,settb=AVTB[v7];[8:v]scale=720:1280,fps=24,setsar=1,settb=AVTB[v8];[v0][v1][v2][v3][v4][v5][v6][v7][v8]concat=n=9:v=1:a=0[out]" \
  -map "[out]" -an -c:v libx264 -preset slow -crf 27 -g 8 -keyint_min 8 -bf 0 -sc_threshold 0 -movflags +faststart story.mp4

# smaller copy for phones
ffmpeg -i story.mp4 -vf scale=540:960 -an -c:v libx264 -preset slow -crf 28 -g 8 -keyint_min 8 -bf 0 -sc_threshold 0 -movflags +faststart story-sm.mp4
```

Copy both files into `public/story/`. If a clip changes length, update the times in `src/story/timeline.ts`.

### Adding the 16:9 version

1. Make 16:9 versions of the same 9 clips (same order and about the same length) and put them in `D:\KNG_Kiosify\story-videos\16x9\`.
2. Encode them like above but with `scale=1280:720` into `public/story/story-wide.mp4`, plus a 16:9 still for the poster.
3. In `src/story/timeline.ts`, set `WIDE` to `{ src: '/story/story-wide.mp4', poster: '/story/still-wide-1.jpg', aspect: 16 / 9, frame: { panel: {…}, tap: {…} } }`, measuring where the glowing panel and the tap point sit in the 16:9 frame (fractions of width/height).

Landscape screens then get the 16:9 video full-bleed with the text over it; phones keep the 9:16 video.
