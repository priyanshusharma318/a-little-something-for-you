export interface ComplimentCardItem {
  id: number;
  frontTitle: string;
  backMessage: string;
  accent: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: {
    label: string;
    reaction: string;
  }[];
}

export interface MemoryItem {
  id: number;
  caption: string;
  note: string;
  /** Optional path under /public, e.g. "/memories/photo-1.jpg". Leave null for styled placeholder. */
  imageUrl: string | null;
  tilt: number;
  tapeColor: "pink" | "lavender" | "rosegold" | "cream";
}

export interface SecretSurpriseItem {
  id: string;
  kind: "star" | "heart" | "gift" | "flower";
  title: string;
  message: string;
  hint: string;
}

export const birthdayConfig = {
  /**
   * Exact target time in Asia/Kolkata (IST, UTC+05:30):
   * 12 December 2026 at 12:00 AM IST.
   */
  targetDateISO: "2026-12-12T00:00:00+05:30",
  timezone: "Asia/Kolkata",

  /**
   * Set to true if you want to preview/unlock the birthday experience before 12 Dec 2026.
   * You can also visit `/?preview=birthday` in the browser to test without editing this file.
   */
  forceUnlock: false,

  /**
   * Optional custom MP3 path under /public (e.g. "/audio/bg-music.mp3").
   * When null, the built-in gentle Web Audio music-box melody plays automatically.
   */
  customBackgroundMusicUrl: null as string | null,

  opening: {
    heading: "Hey, You! ✨",
    subheading: "Someone has been secretly planning something for your special day.",
    lockedBoxText: "Something is waiting for you. But you'll have to wait a little...",
    lockedTapHints: [
      "Nice try 😄 Still locked until midnight IST!",
      "Patience, birthday girl... good things take a tiny wait ✨",
      "Almost there! Come back when the clock strikes 12:00 AM IST 🎂",
    ],
  },

  midnight: {
    headline: "FINALLY!!! IT'S YOUR DAY! 🎂",
    subtext: "I made a little something for you. Ready to explore?",
    buttonText: "LET'S GO! ✨",
  },

  balloons: {
    title: "Pop the Balloons 🎈",
    subtitle: "Each balloon holds a tiny note. Tap them all to see what's inside.",
    completionMessage: "Okay, now that you've popped everything... HAPPY BIRTHDAY!!! 🎉",
    messages: [
      "Your smile is genuinely contagious.",
      "You deserve the happiest birthday.",
      "Never stop being your wonderful self.",
      "Someone thinks you're pretty awesome.",
      "Your random talks are actually special.",
      "Keep chasing all your dreams.",
      "You make ordinary conversations interesting.",
      "Don't forget to smile today.",
      "You have a way of making a normal day feel lighter.",
      "I'm genuinely glad our paths crossed.",
      "Your laugh is easily one of the best sounds.",
      "Please treat yourself to something extra delicious today.",
      "You're effortlessly fun to talk to.",
      "There's something really refreshing about your honesty.",
      "Here's to a year full of small joys and big wins.",
      "You notice little things most people miss, and it's lovely.",
      "Talking to you never feels like a chore.",
      "You're allowed to make today completely about yourself.",
      "Even your random overthinking moments are kind of endearing.",
      "Hope today gives you at least twenty reasons to smile.",
    ],
  },

  cake: {
    title: "Make a Birthday Wish 🎂",
    subtitle: "Close your eyes for a second, think of something nice, and blow out the candles.",
    buttonLabel: "Make a wish!",
    relightLabel: "Light them again ✨",
    wishMessage:
      "I hope this year brings you countless reasons to smile, beautiful memories and everything you've been wishing for.",
  },

  aboutYou: {
    title: "A Little About You 🌷",
    subtitle: "Ten small things that are genuinely easy to appreciate. Tap each card to flip it.",
    cards: [
      {
        id: 1,
        frontTitle: "That beautiful smile of yours.",
        backMessage: "It shows up effortlessly and somehow makes everything around it feel warmer.",
        accent: "from-pink-100 to-rose-50",
      },
      {
        id: 2,
        frontTitle: "Your way of talking.",
        backMessage: "Expressive, genuine, and easy to listen to even when the topic goes completely off-track.",
        accent: "from-violet-100 to-pink-50",
      },
      {
        id: 3,
        frontTitle: "Your little random thoughts.",
        backMessage: "Honestly, the unexpected 2-minute tangents are usually my favourite part of the chat.",
        accent: "from-rose-100 to-amber-50",
      },
      {
        id: 4,
        frontTitle: "Your sense of humour.",
        backMessage: "You don't even have to try that hard — you just say things that catch me laughing out loud.",
        accent: "from-pink-100 to-violet-50",
      },
      {
        id: 5,
        frontTitle: "Your kindness.",
        backMessage: "You care about people gently and thoughtfully, and it shows in small everyday ways.",
        accent: "from-amber-50 to-pink-100",
      },
      {
        id: 6,
        frontTitle: "Your determination.",
        backMessage: "When you decide something matters to you, you actually show up and put your heart into it.",
        accent: "from-violet-100 to-rose-50",
      },
      {
        id: 7,
        frontTitle: "Your unique personality.",
        backMessage: "You don't try to copy anyone else, and that authenticity is rare and refreshing.",
        accent: "from-rose-100 to-pink-50",
      },
      {
        id: 8,
        frontTitle: "The way you express yourself.",
        backMessage: "Every reaction, pause, and little detail tells a story — it's genuinely fun to notice.",
        accent: "from-pink-50 to-violet-100",
      },
      {
        id: 9,
        frontTitle: "Your little habits.",
        backMessage: "The tiny quirks you probably don't even realize you do — they make you unmistakably you.",
        accent: "from-amber-50 to-violet-50",
      },
      {
        id: 10,
        frontTitle: "Simply being yourself.",
        backMessage: "No pretending, no extra filter needed. Just being you is already more than enough.",
        accent: "from-rose-100 to-violet-100",
      },
    ] as ComplimentCardItem[],
  },

  quiz: {
    title: "How Well Do You Know Me? 😂",
    subtitle: "Zero pressure, zero right answers — just a little fun guessing game.",
    finalMessage:
      "Well, looks like we still have a lot to learn about each other. That's actually the fun part, isn't it? 😂",
    questions: [
      {
        id: 1,
        question: "Who is more likely to overthink a simple two-word text?",
        options: [
          {
            label: "Definitely me",
            reaction: "Points for honesty 😂 Honestly, I kind of respect the self-awareness.",
          },
          {
            label: "100% you",
            reaction: "Hey! ...Okay fine, maybe I re-read my own messages twice before hitting send.",
          },
          {
            label: "Both of us, let's be honest",
            reaction: "Two overthinkers trying to act chill — yeah, that sounds surprisingly accurate.",
          },
          {
            label: "Neither, we're super casual",
            reaction: "Suspicious answer 🤔 That's exactly what an overthinker would say.",
          },
        ],
      },
      {
        id: 2,
        question: "Who usually replies late and pretends nothing happened?",
        options: [
          {
            label: "Me (in my defence, I was busy!)",
            reaction: "Classic excuse 😂 Still, your replies are always worth waiting for.",
          },
          {
            label: "You, Sir",
            reaction: "Wait a minute, I'm trying to improve my response time okay?! 😭",
          },
          {
            label: "Depends on the day",
            reaction: "Diplomatically dodged! Very smooth.",
          },
        ],
      },
      {
        id: 3,
        question: "Who is more dramatic when telling a story?",
        options: [
          {
            label: "Me, with full sound effects",
            reaction: "And honestly, it makes every story 10x more entertaining.",
          },
          {
            label: "You, obviously",
            reaction: "Excuse me, I add *cinematic flair*. There's a difference! 😂",
          },
          {
            label: "Both when the topic is juicy",
            reaction: "Now that's teamwork right there.",
          },
        ],
      },
      {
        id: 4,
        question: "Who starts the most random out-of-nowhere conversations?",
        options: [
          {
            label: "Me with a completely random thought",
            reaction: "And please never stop — those random texts are top-tier.",
          },
          {
            label: "You, trying to keep the chat going",
            reaction: "Guilty as charged 😅 Can you blame me though?",
          },
          {
            label: "Honestly it's a 50/50 tie",
            reaction: "A balanced partnership of randomness. We love to see it.",
          },
        ],
      },
      {
        id: 5,
        question: "Who is more likely to say something silly and immediately laugh at it?",
        options: [
          {
            label: "Me — I crack myself up",
            reaction: "Laughing at your own jokes is genuinely elite behaviour 😂",
          },
          {
            label: "You, and then pretend it was clever",
            reaction: "Hey, at least one of us has to appreciate my humour!",
          },
          {
            label: "Both of us at the worst timing",
            reaction: "The best laughs are always the unscripted ones.",
          },
        ],
      },
      {
        id: 6,
        question: "Who secretly smiled while building or reading this little website?",
        options: [
          {
            label: "Okay fine, maybe I smiled a little",
            reaction: "Mission accomplished then ✨ Keep that smile going all day!",
          },
          {
            label: "You, while coding all of this",
            reaction: "Can neither confirm nor deny... (okay yes, definitely did 😄).",
          },
          {
            label: "Hopefully both of us",
            reaction: "That's easily my favourite answer.",
          },
        ],
      },
    ] as QuizQuestion[],
  },

  memories: {
    title: "A Little Memory Corner 📸",
    subtitle:
      "A few open Polaroid frames saved for moments ahead — tap any frame to inspect it up close.",
    helperNote:
      "Tip for the creator: Replace imageUrl in src/config/birthdayConfig.ts with files in public/memories/ whenever you're ready.",
    items: [
      {
        id: 1,
        caption: "Frame 01 · Saved for a candid smile",
        note: "This space is patiently waiting for a snapshot worth keeping.",
        imageUrl: null,
        tilt: -3,
        tapeColor: "pink",
      },
      {
        id: 2,
        caption: "Frame 02 · A moment yet to happen",
        note: "No rush — the best photos are never forced anyway.",
        imageUrl: null,
        tilt: 2.5,
        tapeColor: "lavender",
      },
      {
        id: 3,
        caption: "Frame 03 · Good conversations & coffee?",
        note: "An open spot for an ordinary hangout that turns memorable.",
        imageUrl: null,
        tilt: -2,
        tapeColor: "rosegold",
      },
      {
        id: 4,
        caption: "Frame 04 · Birthday glow ✨",
        note: "Hopefully a picture from today ends up living right here.",
        imageUrl: null,
        tilt: 3,
        tapeColor: "cream",
      },
    ] as MemoryItem[],
  },

  scratchCard: {
    title: "Scratch to Reveal 🎁",
    prompt: "There's something I haven't told you...",
    instruction: "Rub or scratch gently across the foil below",
    revealText:
      "Getting to know you has honestly been one of the nicest little surprises. And I hope we keep discovering more about each other, one conversation at a time.",
  },

  mysteryDoor: {
    title: "The Mystery Door 🚪",
    prompt: "Curious what's behind this door?",
    buttonHint: "Tap the door to open",
    revealMessage:
      "No expectations, no rush, just good conversations, genuine smiles and seeing where life takes us.",
  },

  secretLetter: {
    title: "The Secret Letter 💌",
    prompt: "Okay, this one's a little different...",
    tapHint: "Tap the wax seal to open the envelope",
    signOff: "— From someone glad to know you ✨",
    content: `Hey!

First of all, HAPPY BIRTHDAY!

I know this is a little unexpected, but I wanted to do something different for your birthday.

I don't know how to put everything into words, but I genuinely enjoy getting to know you.

Your conversations, your little random moments and the person you are make me happy.

I know we're still figuring things out, and honestly, I think that's okay. There's no need to rush anything.

For today, I just hope you smile a little extra, eat something delicious, enjoy every moment and feel how special this day is.

Keep being you. Never stop smiling and never stop chasing your dreams.

And yes, I hope this little website makes you smile at least once. Otherwise, all my hard work will be wasted. 😂

HAPPY BIRTHDAY ONCE AGAIN! ❤️`,
  },

  dontClick: {
    buttonText: "Don't you dare click this.",
    firstMessage: "I literally told you not to click it. 😂",
    secondMessage: "Anyway, happy birthday, troublemaker!",
    extraMessages: [
      "Still clicking? Curiosity really won today 😂",
      "Okay troublemaker, I respect the persistence ✨",
      "At this point this button is your favourite feature isn't it?",
    ],
  },

  secretSurprises: [
    {
      id: "secret-star",
      kind: "star",
      title: "A Hidden Star ✨",
      message: "Tiny compliment: you have the kind of warmth that makes people feel comfortable right away.",
      hint: "Look for a glowing golden star tucked near the top...",
    },
    {
      id: "secret-heart",
      kind: "heart",
      title: "A Hidden Heart ❤️",
      message: "Secret note: I genuinely look forward to hearing about your day — even the boring parts.",
      hint: "Somewhere near the Memory Corner, a tiny heart is hiding...",
    },
    {
      id: "secret-gift",
      kind: "gift",
      title: "A Mystery Mini-Gift 🎁",
      message: "Birthday joke: Why did the birthday cake go to the doctor? Because it was feeling a little crummy! (I'll see myself out 😂)",
      hint: "Check near the Quiz section for a tiny wrapped gift...",
    },
    {
      id: "secret-flower",
      kind: "flower",
      title: "A Blooming Flower 🌸",
      message: "Birthday wish: May this next chapter bring you quiet peace, loud laughter, and everything good you quietly hope for.",
      hint: "Near the Mystery Door garden, a secret blossom waits to bloom...",
    },
  ] as SecretSurpriseItem[],

  finalSurprise: {
    prompt: "Before you go, there's just one more thing...",
    buttonHint: "Tap the glowing gift box",
    message: `Happy Birthday! ❤️

I hope today reminds you how wonderful and special you are.

I'm genuinely glad our paths crossed.

I don't know exactly what the future holds, and there's absolutely no need to figure everything out today.

Let's just keep getting to know each other, sharing random conversations, laughing at silly things and making beautiful memories along the way.

For now, enjoy your day, birthday girl!

And remember, someone out here is wishing you the biggest smile today. ❤️`,
    footer: "Made with a little extra effort, just for you. ✨",
  },
};
