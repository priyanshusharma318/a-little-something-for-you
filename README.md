# A Little Something For You ❤️

An interactive, cinematic, and playful birthday surprise experience built with **Next.js**, **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Lucide React**.

## Target Date & Timezone

- Unlocks automatically on **12 December 2026 at 12:00 AM IST (`Asia/Kolkata`, `2026-12-12T00:00:00+05:30`)**.
- Before midnight, visitors see the mysterious countdown screen and locked gift box.
- At or after midnight, the Midnight Surprise celebration unlocks automatically.

## Previewing Before Midnight

To test the entire unlocked experience before 12 December 2026:

1. Open `http://localhost:3000/?preview=birthday` in your browser to jump straight to the Midnight Surprise and all activities.
2. Open `http://localhost:3000/?preview=midnight` to test the midnight celebration screen specifically.
3. Or set `forceUnlock: true` inside `src/config/birthdayConfig.ts` (remember to set it back to `false` before sharing the live link!).

## Editing Messages, Letter, Quiz & Cards

All text, balloon messages, compliment cards, quiz questions/reactions, secret surprises, the secret letter, and the final message are centralized in:

- `src/config/birthdayConfig.ts`

Edit any string there and save — no component code changes required.

## Adding or Replacing Photographs (Memory Corner)

1. Create the folder `public/memories/` if it does not exist yet.
2. Drop your photos into `public/memories/` (for example: `photo-1.jpg`, `photo-2.jpg`, `photo-3.jpg`, `photo-4.jpg`).
3. Open `src/config/birthdayConfig.ts` and update `memories.items`:

```ts
{
  id: 1,
  caption: "Frame 01 · Your custom caption",
  note: "Optional note shown if no image is set",
  imageUrl: "/memories/photo-1.jpg",
  tilt: -3,
  tapeColor: "pink",
}
```

## Custom Background Music (Optional)

By default, the site uses a built-in Web Audio API music-box synthesizer and sound effects engine (`src/lib/audio.ts`) with zero external file dependencies.

If you prefer a custom audio track:
1. Place an MP3 file at `public/audio/bg-music.mp3`.
2. In `src/config/birthdayConfig.ts`, set:
   ```ts
   customBackgroundMusicUrl: "/audio/bg-music.mp3",
   ```

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
