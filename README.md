# A Little Something For You ❤️

An interactive, cinematic, and personal birthday surprise experience built with **Next.js**, **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Lucide React**.

## Target Date & Timezone

- Unlocks automatically on **12 December 2026 at 12:00 AM IST (`Asia/Kolkata`, `2026-12-12T00:00:00+05:30`)**.
- Before midnight, visitors see the live IST countdown screen and locked gift box.
- At or after midnight, the Midnight Surprise unlocks automatically.

## Previewing Before Midnight (Developer-Only)

1. **Automatic in `npm run dev`:** A floating **Dev Preview Mode** toolbar appears in the bottom-right corner only during local development (`NODE_ENV === "development"`). Use it to switch between:
   - **Locked:** The live Dec 12, 2026 12:00 AM IST countdown screen.
   - **Midnight:** The midnight celebration screen.
   - **All Open:** Bypass the countdown and jump directly to any of the 27 sections.
2. **URL shortcuts (dev only):** `http://localhost:3000/?preview=birthday` or `http://localhost:3000/?preview=midnight`.
3. **Production safety:** In production builds (`npm run build` / `npm start`), the Dev Preview toolbar and URL shortcuts are automatically disabled and stripped out. Preview progress uses an isolated `localStorage` key so real birthday progress stays untouched.
4. **Never set `forceUnlock: true`** in `src/config/birthdayConfig.ts` on your live deployment.

## Adding or Editing Photographs

All 15 personal photographs in `public/images/` are mapped in `src/config/photoManifest.ts`:
- **Memory Wall (`memory-wall`):** `photo1.jpeg` – `photo5.jpeg`
- **Interactive Photo Album (`photo-album`):** `photo6.jpeg` – `photo10.jpeg`
- **Memory Cinema (`memory-cinema`):** `photo11.jpeg` – `photo12.jpeg`, `photo13.JPG` – `photo15.JPG`

To add more photographs:
1. Drop the image file into `public/images/`.
2. Add an entry to `photoManifest` in `src/config/photoManifest.ts` (note: any image added to `public/images/` is also auto-discovered by `src/lib/photos.ts`).

To edit captions, alt text, card sizes, or category assignments:
- Edit `src/config/photoManifest.ts`.

## Editing Messages, Letter, Quiz & Wishes

All text, messages, compliments, quiz questions, wishes, spin wheel results, and letters are centralized in `src/config/birthdayConfig.ts`.

## Custom Background Music (Optional)

By default, the site uses a built-in Web Audio API music-box synthesizer (`src/lib/audio.ts`) with Play/Pause, Mute/Unmute, Volume slider, and SFX controls. To use an MP3 file instead:
1. Place it at `public/audio/bg-music.mp3`.
2. Set `customBackgroundMusicUrl: "/audio/bg-music.mp3"` in `src/config/birthdayConfig.ts`.

## Local Development

```bash
npm install
npm run dev
```
