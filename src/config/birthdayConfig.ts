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

export interface SecretSurpriseItem {
  id: string;
  kind: "star" | "heart" | "gift" | "flower" | "sparkles";
  title: string;
  clueTitle: string;
  message: string;
  hint: string;
}

export interface OpenWhenEnvelope {
  id: string;
  label: string;
  tag: string;
  accent: "pink" | "lavender" | "rosegold";
  greeting: string;
  message: string;
  closing: string;
}

export interface AdventureNode {
  id: string;
  prompt: string;
  subtext?: string;
  choices?: {
    label: string;
    emoji: string;
    nextId: string;
  }[];
  ending?: {
    title: string;
    badge: string;
    message: string;
  };
}

export interface ConstellationStar {
  id: number;
  x: number;
  y: number;
  size: "sm" | "md" | "lg";
  label: string;
  wish: string;
}

export interface LittleThingItem {
  id: number;
  category: "Everyday Vibe" | "Conversations" | "Quiet Strengths";
  title: string;
  detail: string;
}

export const birthdayConfig = {
  /**
   * Exact target time in Asia/Kolkata (IST, UTC+05:30):
   * 12 December 2026 at 12:00 AM IST.
   */
  targetDateISO: "2026-12-12T00:00:00+05:30",
  timezone: "Asia/Kolkata",

  /**
   * Keep false in production so the countdown unlocks strictly on 12 Dec 2026 at 12:00 AM IST.
   * Local dev automatically enables the Dev Preview Toolbar (`NODE_ENV === "development"`).
   */
  forceUnlock: false,

  /**
   * Optional custom MP3 path under /public (e.g. "/audio/bg-music.mp3").
   * When null, the built-in gentle Web Audio music-box melody plays when started by the user.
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

  intro: {
    title: "A Little Something For You",
    subtitle: "Because some days deserve a little extra magic.",
    smallMessage: "Today is one of those days. Happy Birthday!",
    storyLines: [
      "Somewhere between ordinary days and random conversations...",
      "getting to know you quietly became a genuinely nice part of my days.",
      "So today, take a slow scroll through a little world put together just for your birthday.",
    ],
  },

  memories: {
    title: "Memory Wall 📸",
    introText: "A collection of little moments worth smiling at.",
    supportingText: "Some pictures don't need long captions. They just make you smile.",
  },

  flipbook: {
    title: "Interactive Photo Album 📖",
    subtitle: "Turn a few pages. There might be something nice waiting.",
    coverTitle: "Pages & Moments",
    coverSubtitle: "12 December 2026 · Keepsake Album",
  },

  cinema: {
    title: "Memory Cinema 🎞️",
    subtitle: "A few frames. A lot of reasons to smile.",
  },

  mosaic: {
    title: "Photo Mosaic ✨",
    subtitle: "Watch all fifteen snapshots settle into one collage — tap any tile to inspect it closer.",
  },

  curtain: {
    title: "The Curtain Reveal 🎭",
    subtitle: "A little spotlight moment waiting behind velvet curtains.",
    buttonText: "Ready for a little surprise?",
    message: "Here's to a year that brings you plenty of genuine smiles and bright afternoons.",
    photoUrl: "/images/photo11.jpeg",
  },

  puzzle: {
    title: "Interactive Photo Puzzle 🧩",
    subtitle: "Swap the pieces back into place to reveal the complete photograph.",
    photoUrl: "/images/photo7.jpeg",
    solvedMessage: "Nicely done! Everything fell right into place ✨",
  },

  vault: {
    title: "Secret Photo Vault 🔐",
    subtitle: "Four sealed photograph cards — tap to unlock what's inside.",
    cards: [
      {
        id: "vault-1",
        label: "Vault Card 01",
        coverNote: "Tap to unlock",
        imageUrl: "/images/photo1.jpeg",
        revealMessage: "A quiet smile worth keeping.",
        requiresCode: false,
      },
      {
        id: "vault-2",
        label: "Vault Card 02",
        coverNote: "Tap to unlock",
        imageUrl: "/images/photo6.jpeg",
        revealMessage: "Simple, natural, and effortlessly warm.",
        requiresCode: false,
      },
      {
        id: "vault-3",
        label: "Vault Card 03",
        coverNote: "Tap to unlock",
        imageUrl: "/images/photo12.jpeg",
        revealMessage: "Wishing you days as bright as this frame.",
        requiresCode: false,
      },
      {
        id: "vault-4",
        label: "Bonus Vault Card",
        coverNote: "Birthday month riddle (hint: 12)",
        imageUrl: "/images/photo15.JPG",
        revealMessage: "You unlocked the bonus vault! Happy December 12th ✨",
        requiresCode: true,
        passcode: "12",
      },
    ],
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
        backMessage: "Honestly, the unexpected tangents are usually my favourite part of the chat.",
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

  complimentGenerator: {
    title: "Compliment Generator ✨",
    subtitle: "Tap shuffle whenever you want a fresh, genuine reminder.",
    compliments: [
      "You have a way of making ordinary moments feel a little less ordinary.",
      "Your smile deserves its own appreciation day.",
      "There's something genuinely refreshing about your energy.",
      "You make conversations feel effortless.",
      "Never underestimate the magic of simply being yourself.",
      "Your little quirks are part of what makes you unique.",
      "You deserve good things, even on days when nothing special happens.",
      "Keep being wonderfully yourself.",
      "You bring a calm, easygoing warmth to the conversations you're part of.",
      "Your curiosity about little things makes talking to you genuinely fun.",
      "You notice thoughtful details that most people rush right past.",
      "Your laugh has a way of lifting the mood almost immediately.",
      "There is something really admirable about how sincerely you care.",
      "You don't need to try hard to leave a good impression — your authenticity does it.",
      "Random chats with you have a habit of turning into the best part of the day.",
      "You handle things with more grace and strength than you probably give yourself credit for.",
      "Your sense of humour catches me smiling at my screen more often than you know.",
      "You have a rare balance of playfulness and genuine kindness.",
      "Being around your energy feels comfortable, light, and unforced.",
      "Today is a great excuse to celebrate everything that makes you, you.",
    ],
  },

  littleThings: {
    title: "Little Things I Appreciate",
    subtitle: "Tap any note to read a small genuine appreciation — warm, sincere, and completely pressure-free.",
    items: [
      {
        id: 1,
        category: "Everyday Vibe",
        title: "Your effortless warmth",
        detail: "Talking to you never feels stiff or rehearsed — you bring an easy, comfortable energy right away.",
      },
      {
        id: 2,
        category: "Conversations",
        title: "Your unexpected tangents",
        detail: "How one normal topic somehow turns into three funny side stories — easily my favourite part.",
      },
      {
        id: 3,
        category: "Quiet Strengths",
        title: "Your thoughtful perspective",
        detail: "You actually pause and notice details in what people say, instead of just waiting for your turn to speak.",
      },
      {
        id: 4,
        category: "Everyday Vibe",
        title: "Your expressive reactions",
        detail: "Whether you're excited, dramatic, or mildly unimpressed, your reactions always make me smile.",
      },
      {
        id: 5,
        category: "Conversations",
        title: "Making ordinary chats fun",
        detail: "Even a five-minute check-in about nothing important ends up making my day noticeably better.",
      },
      {
        id: 6,
        category: "Quiet Strengths",
        title: "Staying genuine",
        detail: "You don't put on a fake persona to impress anyone. What you show is real, and that's genuinely rare.",
      },
      {
        id: 7,
        category: "Everyday Vibe",
        title: "Your playful teasing",
        detail: "You have just the right amount of wit to keep conversations lively and lighthearted.",
      },
      {
        id: 8,
        category: "Quiet Strengths",
        title: "How much you care",
        detail: "Behind all the jokes and banter, you have a noticeably kind heart toward the people around you.",
      },
    ] as LittleThingItem[],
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

  openWhen: {
    title: "Open When Letters ✉️",
    subtitle: "Three little envelopes saved for whenever the right moment comes along.",
    envelopes: [
      {
        id: "smile",
        label: "Open when you need a smile.",
        tag: "Instant Mood Boost",
        accent: "pink",
        greeting: "Hey, quick reminder ✨",
        message:
          "Just a small reminder that even on an ordinary day, there's always something worth smiling about. I hope you find yours today.",
        closing: "Hope that stole at least a tiny grin 😄",
      },
      {
        id: "encouragement",
        label: "Open when you need encouragement.",
        tag: "Take a Breath",
        accent: "lavender",
        greeting: "One step at a time 🌷",
        message:
          "Whatever you're working towards, take it one step at a time. You don't have to have everything figured out. Keep going. You're doing better than you think.",
        closing: "Rooting for you quietly ✨",
      },
      {
        id: "surprise",
        label: "Open when you want a little surprise.",
        tag: "Tiny Secret",
        accent: "rosegold",
        greeting: "Surprise! 🎁",
        message:
          "Surprise! This is your reminder to take a break, enjoy something you love and do something that makes you genuinely happy.",
        closing: "Consider this your pocket-sized confetti 🎉",
      },
    ] as OpenWhenEnvelope[],
  },

  wishJar: {
    title: "Birthday Wish Jar 🏺",
    subtitle:
      "Tap the glass jar to pull out a colourful note. Each wish shows up once until you've read all 20!",
    wishes: [
      "I hope this year gives you a thousand reasons to smile.",
      "May your smallest dreams find their way to becoming beautiful realities.",
      "Never stop being curious about the world.",
      "Here's to unexpected happiness and unforgettable little moments.",
      "May this year bring you calm mornings, late-night laughs, and zero unnecessary stress.",
      "Wishing you a birthday filled with your favourite food and zero alarms.",
      "May you always stay surrounded by people who appreciate your warmth.",
      "Here's to discovering new places, new songs, and great conversations.",
      "Wishing you endless reasons to do that genuine smile of yours.",
      "May every tough week end with something unexpectedly good.",
      "Here's to choosing your own pace and feeling completely at peace with it.",
      "May your coffee or chai always hit the exact right temperature.",
      "Wishing you confidence on the days you doubt yourself — you're doing better than you think.",
      "May this chapter bring moments that make you say, 'Wait, that was actually amazing.'",
      "Here's to more spontaneous laughs and silly inside jokes.",
      "May your kindness always find its way right back to you.",
      "Wishing you peaceful sleep, bright afternoons, and fun weekends.",
      "Here's to small victories that feel huge when you look back.",
      "May every photograph you take this year capture a genuinely happy memory.",
      "Most of all, may you feel celebrated today — simply for being who you are.",
    ],
  },

  adventure: {
    title: "Choose Your Adventure 🧭",
    subtitle: "A short interactive pick-your-vibe moment — restart anytime to try every path!",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        prompt: "What's your mood right now?",
        subtext: "Pick one below and see where it leads.",
        choices: [
          { label: "Something funny", emoji: "😂", nextId: "funny" },
          { label: "Something sweet", emoji: "🌷", nextId: "sweet" },
          { label: "A little surprise", emoji: "🎁", nextId: "surprise" },
        ],
      },
      funny: {
        id: "funny",
        prompt: "A solid pick. How chaotic are we feeling today?",
        choices: [
          { label: "Mildly dramatic with snacks", emoji: "🍿", nextId: "end-funny-1" },
          { label: "Overthinking nothing at 2 AM", emoji: "🦉", nextId: "end-funny-2" },
        ],
      },
      sweet: {
        id: "sweet",
        prompt: "Warm & cozy energy. What sounds nicer?",
        choices: [
          { label: "A quiet coffee & good conversation", emoji: "☕", nextId: "end-sweet-1" },
          { label: "An evening walk under fairy lights", emoji: "✨", nextId: "end-sweet-2" },
        ],
      },
      surprise: {
        id: "surprise",
        prompt: "Two mystery boxes sit on the table. Which one are you opening?",
        choices: [
          { label: "The lavender box with a tiny star", emoji: "🌟", nextId: "end-surprise-1" },
          { label: "The cream box tied with rose-gold ribbon", emoji: "🎀", nextId: "end-surprise-2" },
        ],
      },
      "end-funny-1": {
        id: "end-funny-1",
        prompt: "",
        ending: {
          title: "Official Birthday Rule #1",
          badge: "Certified Funny",
          message:
            "On your birthday, calories go straight to someone else, dramatic storytelling gets bonus points, and you get full veto power over every dessert order. Enjoy it! 🍰",
        },
      },
      "end-funny-2": {
        id: "end-funny-2",
        prompt: "",
        ending: {
          title: "The Night-Owl Certificate",
          badge: "No More Overthinking",
          message:
            "Important announcement: you are officially banned from overthinking anything today. If a random thought shows up, trade it for cake immediately. 😂",
        },
      },
      "end-sweet-1": {
        id: "end-sweet-1",
        prompt: "",
        ending: {
          title: "The Unhurried Conversation",
          badge: "Cozy & Genuine",
          message:
            "Hours feel like minutes, nobody checks their phone, and the conversation bounces from random jokes to real thoughts without any pressure. Easily one of the nicest feelings.",
        },
      },
      "end-sweet-2": {
        id: "end-sweet-2",
        prompt: "",
        ending: {
          title: "The Fairy-Light Stroll",
          badge: "Peaceful Evening",
          message:
            "Cool air, warm lights, and an easy smile — wishing you plenty of calm, unhurried evenings like this all year long.",
        },
      },
      "end-surprise-1": {
        id: "end-surprise-1",
        prompt: "",
        ending: {
          title: "Inside the Lavender Box ✨",
          badge: "Little Reminder",
          message:
            "Surprise note: getting to know you has been one of the nicest, most unexpected highlights of my year — and there's zero rush to figure anything out.",
        },
      },
      "end-surprise-2": {
        id: "end-surprise-2",
        prompt: "",
        ending: {
          title: "Inside the Rose-Gold Box 🎀",
          badge: "Birthday Wish",
          message:
            "You just unlocked an extra wish: may something genuinely good you haven't even planned for brighten your week very soon!",
        },
      },
    } as Record<string, AdventureNode>,
  },

  spinWheel: {
    title: "Birthday Spin Wheel 🎡",
    subtitle: "Give the wheel a spin and see what little birthday treat lands at the top!",
    segments: [
      {
        id: "compliment",
        label: "Sweet Compliment",
        color: "#fbcfe8",
        type: "text" as const,
        resultTitle: "A Genuine Compliment ✨",
        resultText: "You have an effortless way of making conversations feel warm, easy, and genuinely fun.",
      },
      {
        id: "wish",
        label: "Birthday Wish",
        color: "#ddd6fe",
        type: "text" as const,
        resultTitle: "A Birthday Wish 🌟",
        resultText: "May this next year bring you calm mornings, exciting wins, and countless reasons to smile.",
      },
      {
        id: "photo",
        label: "Hidden Photo",
        color: "#fde68a",
        type: "photo" as const,
        resultTitle: "A Hidden Photograph 📸",
        resultText: "A favourite snapshot unlocked by the wheel!",
        photoUrl: "/images/photo8.jpeg",
      },
      {
        id: "funny",
        label: "Funny Message",
        color: "#fecdd3",
        type: "text" as const,
        resultTitle: "A Funny Note 😂",
        resultText: "Scientifically proven fact: birthday cake eaten while smiling contains zero calories. (Source: trust me.)",
      },
      {
        id: "mystery",
        label: "Mystery Surprise",
        color: "#e9d5ff",
        type: "text" as const,
        resultTitle: "Mystery Surprise 🎁",
        resultText: "Remember: someone out here was genuinely excited to build this whole little corner just to see you smile today.",
      },
      {
        id: "encouragement",
        label: "Encouragement",
        color: "#f3d5c8",
        type: "text" as const,
        resultTitle: "A Little Encouragement 🌷",
        resultText: "You're doing better than you think, and you don't need everything figured out today. Take things at your own pace.",
      },
    ],
  },

  mysteryPhoto: {
    title: "Mystery Gift Box Reveal 🎁",
    subtitle: "Open the mystery gift box, then uncover the hidden photograph tile by tile.",
    imageUrl: "/images/photo5.jpeg",
    revealCaption: "Surprise! Worth uncovering, right? ✨",
    replayLabel: "Cover & Replay",
  },

  constellation: {
    title: "Sky Full of Wishes 🌌",
    subtitle: "Touch any of the 10 glowing stars in the lavender night sky to read a wish.",
    nightMessages: [
      "May every new chapter bring something beautiful.",
      "Keep dreaming. Keep growing. Keep shining.",
      "May happiness find you in the most unexpected places.",
    ],
    closingMessage: "All 10 wishes are lit! May every single one find its way to you this year ✨",
    stars: [
      { id: 1, x: 10, y: 28, size: "md", label: "Star 1 · Chapter", wish: "May every new chapter bring something beautiful." },
      { id: 2, x: 20, y: 58, size: "lg", label: "Star 2 · Shine", wish: "Keep dreaming. Keep growing. Keep shining." },
      { id: 3, x: 30, y: 24, size: "sm", label: "Star 3 · Happiness", wish: "May happiness find you in the most unexpected places." },
      { id: 4, x: 40, y: 48, size: "lg", label: "Star 4 · Laughter", wish: "May you always have people around who make you laugh until your cheeks hurt." },
      { id: 5, x: 50, y: 20, size: "md", label: "Star 5 · Calm", wish: "May your mind find quiet peace whenever the world gets too noisy." },
      { id: 6, x: 58, y: 66, size: "md", label: "Star 6 · Courage", wish: "May you keep chasing every goal with that steady, quiet determination of yours." },
      { id: 7, x: 68, y: 34, size: "lg", label: "Star 7 · Warmth", wish: "May the warmth you bring into conversations always return to you tenfold." },
      { id: 8, x: 76, y: 74, size: "sm", label: "Star 8 · Wonder", wish: "May this next year hold stories you'll still smile about years from now." },
      { id: 9, x: 84, y: 28, size: "md", label: "Star 9 · Dreams", wish: "May the wishes you didn't even say out loud quietly start coming true." },
      { id: 10, x: 91, y: 54, size: "lg", label: "Star 10 · Today", wish: "Above all, may today feel genuinely special from morning until midnight." },
    ] as ConstellationStar[],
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
    photoUrl: "/images/photo10.jpeg",
  },

  secretLetter: {
    title: "The Secret Letter 💌",
    prompt: "Okay, this one's a little different...",
    tapHint: "Tap the wax seal to open the envelope",
    signOff: "— From someone who genuinely wishes you well.",
    content: `Hey,

First of all, happiest birthday!

I wanted to make something a little different for your special day. Nothing extraordinary, just a small collection of surprises, pictures and little things that I thought might make you smile.

Getting to know you has genuinely been a nice part of my days. I appreciate the conversations, the laughs and all those little moments that make even ordinary days feel a little more interesting.

I don't know what the future holds, and honestly, there's no need to figure everything out today. Some things are better enjoyed one moment at a time.

For now, I just hope this new year of your life brings you happiness, confidence, new adventures, beautiful opportunities and countless reasons to smile.

Keep being yourself, keep chasing the things you love and never forget that you deserve all the good things life has to offer.

I'm really glad our paths crossed.

Have the most beautiful birthday!

— From someone who genuinely wishes you well.`,
  },

  dontClick: {
    buttonText: "Don't you dare click this.",
    firstMessage: "I literally told you not to click it. 😂",
    secondMessage: "Anyway, happy birthday, troublemaker!",
    extraMessages: [
      "Still clicking? Curiosity really won today 😂",
      "Okay troublemaker, I respect the persistence ✨",
      "At this point this button is your favourite feature isn't it?",
      "Wait — four clicks? Are you testing my error handling?! 😭",
    ],
    bonusSecretMessage:
      "Bonus secret unlocked for persistent troublemakers: thanks for actually exploring every corner of this site — you made all the effort worth it! 🎉",
  },

  secretSurprises: [
    {
      id: "secret-star",
      kind: "star",
      title: "Clue 1 · Golden Star ✨",
      clueTitle: "Golden Star",
      message: "Clue 1: You have the kind of warmth that makes people feel comfortable right away.",
      hint: "Look for a glowing golden star near the Welcome intro...",
    },
    {
      id: "secret-gift",
      kind: "gift",
      title: "Clue 2 · Mystery Mini-Gift 🎁",
      clueTitle: "Mini-Gift",
      message: "Clue 2: Why did the birthday cake go to the doctor? Because it was feeling a little crummy! 😂",
      hint: "Check near the Know Me Quiz for a tiny gift icon...",
    },
    {
      id: "secret-heart",
      kind: "heart",
      title: "Clue 3 · Hidden Keepsake ❤️",
      clueTitle: "Keepsake Heart",
      message: "Clue 3: I genuinely look forward to hearing about your day — even the ordinary parts.",
      hint: "Somewhere near the Memory Wall, a tiny keepsake is tucked...",
    },
    {
      id: "secret-sparkles",
      kind: "sparkles",
      title: "Clue 4 · Starry Sparkle 🌟",
      clueTitle: "Starry Sparkle",
      message: "Clue 4: Remember to pause today and take in how celebrated you are.",
      hint: "Look near the Birthday Wish Jar for a hidden sparkle...",
    },
    {
      id: "secret-flower",
      kind: "flower",
      title: "Clue 5 · Blooming Flower 🌸",
      clueTitle: "Blooming Flower",
      message: "Clue 5: May this next chapter bring you quiet peace, loud laughter, and good surprises.",
      hint: "Near the Mystery Door garden, a secret blossom waits...",
    },
  ] as SecretSurpriseItem[],

  treasureBonusMessage:
    "Treasure Hunt Complete! ✨ You found all 5 hidden clues — thank you for exploring with so much curiosity. Hope this little adventure brought a real smile today!",

  finalSurprise: {
    prompt: "Before you go, there's just one more thing...",
    buttonHint: "Tap the glowing gift box",
    message: `No grand promises. No expectations. Just a genuine wish for your happiness.

I hope this year brings you more laughter, more adventures, more confidence and more beautiful reasons to smile.

Happy Birthday!

Here's to another year of wonderful little moments.`,
    footer: "Made with a little extra effort, just for you. ✨",
  },
};
