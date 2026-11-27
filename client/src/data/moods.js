export const MOOD_ALIASES = {
  relax: "relaxed",
  focus: "focused",
};

export function normalizeMoodId(raw) {
  const key = String(raw || "").trim().toLowerCase();
  return MOOD_ALIASES[key] || key;
}

export const MOODS = {
  happy: {
    id: "happy",
    title: "Happy",
    uppercase: "HAPPY",
    shortDesc: "Sunlit rhythms, upbeat pop, and golden warmth.",
    affirmation: "You deserve music that keeps this beautiful energy alive.",
    icon: "/images/mood-happy.svg",
    gradient: "linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 55%, #FED7AA 100%)",
    pageWash: "radial-gradient(circle at 20% 20%, rgba(254, 215, 170, 0.55), transparent 55%)",
    accent: "#D97706",
    pillBg: "rgba(254, 243, 199, 0.9)",
    tags: ["Sunlit", "Upbeat", "Feel Good"],
  },
  sad: {
    id: "sad",
    title: "Sad",
    uppercase: "SAD",
    shortDesc: "Gentle ballads and honest melodies for quiet skies.",
    affirmation: "Let the music sit beside you — every heavy moment passes softly.",
    icon: "/images/mood-sad.svg",
    gradient: "linear-gradient(135deg, #F0F7FF 0%, #DBEAFE 55%, #C7D2FE 100%)",
    pageWash: "radial-gradient(circle at 20% 20%, rgba(191, 219, 254, 0.6), transparent 55%)",
    accent: "#3B82F6",
    pillBg: "rgba(219, 234, 254, 0.9)",
    tags: ["Reflective", "Soulful", "Tender"],
  },
  romantic: {
    id: "romantic",
    title: "Romantic",
    uppercase: "ROMANTIC",
    shortDesc: "Velvet R&B, dreamy acoustics, and blush-tinted warmth.",
    affirmation: "Soft harmonies made for lingering glances and golden-hour hearts.",
    icon: "/images/mood-romantic.svg",
    gradient: "linear-gradient(135deg, #FFF5FA 0%, #F7E5EF 55%, #F2CDE5 100%)",
    pageWash: "radial-gradient(circle at 20% 20%, rgba(242, 205, 229, 0.65), transparent 55%)",
    accent: "#DB2777",
    pillBg: "rgba(247, 229, 239, 0.95)",
    tags: ["Dreamy", "Tender", "Velvet"],
  },
  relaxed: {
    id: "relaxed",
    title: "Relaxed",
    uppercase: "RELAXED",
    shortDesc: "Mint-fresh acoustics, soft piano, and slow exhales.",
    affirmation: "Breathe out slowly — calm soundscapes for an unhurried mind.",
    icon: "/images/mood-relaxed.svg",
    gradient: "linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 55%, #CCFBF1 100%)",
    pageWash: "radial-gradient(circle at 20% 20%, rgba(167, 243, 208, 0.55), transparent 55%)",
    accent: "#059669",
    pillBg: "rgba(220, 252, 231, 0.9)",
    tags: ["Calm", "Acoustic", "Unwind"],
  },
  energetic: {
    id: "energetic",
    title: "Energetic",
    uppercase: "ENERGETIC",
    shortDesc: "Lavender-orange synths, crisp bass, and pure motion.",
    affirmation: "Turn it up and let bright momentum carry your next step.",
    icon: "/images/mood-energetic.svg",
    gradient: "linear-gradient(135deg, #F5F3FF 0%, #E6D6FA 48%, #FFEDD5 100%)",
    pageWash: "radial-gradient(circle at 20% 20%, rgba(254, 215, 170, 0.55), transparent 55%)",
    accent: "#EA580C",
    pillBg: "rgba(255, 237, 213, 0.9)",
    tags: ["Kinetic", "Vibrant", "Driving"],
  },
  angry: {
    id: "angry",
    title: "Angry",
    uppercase: "ANGRY",
    shortDesc: "Cathartic riffs and bold beats to let tension go.",
    affirmation: "Channel the fire into sound and release what has been weighing on you.",
    icon: "/images/mood-angry.svg",
    gradient: "linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 55%, #FECDD3 100%)",
    pageWash: "radial-gradient(circle at 20% 20%, rgba(254, 205, 211, 0.6), transparent 55%)",
    accent: "#E11D48",
    pillBg: "rgba(255, 228, 230, 0.95)",
    tags: ["Cathartic", "Bold", "Release"],
  },
  focused: {
    id: "focused",
    title: "Focused",
    uppercase: "FOCUSED",
    shortDesc: "Deep-purple clarity, study beats, and calm concentration.",
    affirmation: "Steady clarity and minimal noise to keep you effortlessly in flow.",
    icon: "/images/mood-focused.svg",
    gradient: "linear-gradient(135deg, #F5F0FD 0%, #E6D6FA 50%, #CDB5F0 100%)",
    pageWash: "radial-gradient(circle at 20% 20%, rgba(205, 181, 240, 0.65), transparent 55%)",
    accent: "#8060B5",
    pillBg: "rgba(230, 214, 250, 0.95)",
    tags: ["Flow", "Study", "Lucid"],
  },
};

export const MOOD_ORDER = [
  "happy",
  "sad",
  "romantic",
  "relaxed",
  "energetic",
  "angry",
  "focused",
];

export const MOMENTS = [
  {
    title: "Late Night Thoughts",
    subtitle: "Soft echoes for quiet midnight hours",
    mood: "sad",
    badge: "Midnight",
  },
  {
    title: "Sunday Mornings",
    subtitle: "Warm coffee, slow light, gentle acoustics",
    mood: "relaxed",
    badge: "Morning",
  },
  {
    title: "Falling in Love",
    subtitle: "Blush-tinted melodies & tender lyrics",
    mood: "romantic",
    badge: "Heart",
  },
  {
    title: "Study Mode",
    subtitle: "Distraction-free flow & crisp beats",
    mood: "focused",
    badge: "Deep Work",
  },
  {
    title: "Midnight Drive",
    subtitle: "Neon horizon synths & forward pulse",
    mood: "energetic",
    badge: "Motion",
  },
  {
    title: "Feel Good Moments",
    subtitle: "Radiant hooks to brighten your afternoon",
    mood: "happy",
    badge: "Glow",
  },
];

export const QUESTION_STEPS = [
  {
    key: "feeling",
    title: "How are you feeling right now?",
    subtitle: "Choose the emotion that resonates most with this moment.",
    options: [
      {
        value: "happy",
        label: "Happy",
        desc: "Bright, hopeful, and uplifting",
        icon: "/images/mood-happy.svg",
      },
      {
        value: "sad",
        label: "Sad",
        desc: "Heavy-hearted, quiet, or reflective",
        icon: "/images/mood-sad.svg",
      },
      {
        value: "romantic",
        label: "Romantic",
        desc: "Soft, affectionate, and dreamy",
        icon: "/images/mood-romantic.svg",
      },
      {
        value: "relaxed",
        label: "Relaxed",
        desc: "Peaceful, easygoing, and calm",
        icon: "/images/mood-relaxed.svg",
      },
      {
        value: "energetic",
        label: "Energetic",
        desc: "Charged up and ready to move",
        icon: "/images/mood-energetic.svg",
      },
      {
        value: "angry",
        label: "Angry",
        desc: "Frustrated and needing release",
        icon: "/images/mood-angry.svg",
      },
      {
        value: "neutral",
        label: "Neutral",
        desc: "Balanced slate, open to focus",
        icon: "/images/mood-focused.svg",
      },
    ],
  },
  {
    key: "energy",
    title: "What's your current energy level?",
    subtitle: "We tune the tempo and beat intensity to match your pace.",
    options: [
      {
        value: "high",
        label: "High Energy",
        desc: "Lively, alert, craving vibrant rhythm",
        icon: "/images/mood-energetic.svg",
      },
      {
        value: "medium",
        label: "Balanced Energy",
        desc: "Steady, grounded, smooth momentum",
        icon: "/images/mood-focused.svg",
      },
      {
        value: "low",
        label: "Low Energy",
        desc: "Slow, gentle, wanting something soft",
        icon: "/images/mood-relaxed.svg",
      },
    ],
  },
  {
    key: "activity",
    title: "What are you doing right now?",
    subtitle: "Context helps decide between vocals, instrumentals, or energy.",
    options: [
      {
        value: "working",
        label: "Working or Studying",
        desc: "Creating, coding, reading, or planning",
        icon: "/images/mood-focused.svg",
      },
      {
        value: "resting",
        label: "Resting",
        desc: "Unwinding at home or taking a breather",
        icon: "/images/mood-relaxed.svg",
      },
      {
        value: "traveling",
        label: "Traveling",
        desc: "Walking, commuting, or out on a drive",
        icon: "/images/mood-happy.svg",
      },
      {
        value: "workout",
        label: "Moving or Celebrating",
        desc: "Exercising, dancing, or high-energy reset",
        icon: "/images/mood-energetic.svg",
      },
    ],
  },
];

/**
 * Preserves Feelify's original quiz calculation rules
 * (`happy + high -> happy`, `sad -> sad`, `low + resting -> relaxed`, fallback -> focused)
 * while supporting all 7 moods seamlessly.
 */
export function computeMood({ feeling, energy, activity }) {
  if (feeling === "happy" && energy === "high") {
    return {
      mood: "happy",
      reason: "Matched your bright spirit and high energy with radiant pop.",
    };
  }
  if (feeling === "sad") {
    return {
      mood: "sad",
      reason: "Chosen to gently echo and comfort your reflective headspace.",
    };
  }
  if (feeling === "romantic") {
    return {
      mood: "romantic",
      reason: "Soft romantic textures paired with your heartfelt mood.",
    };
  }
  if (feeling === "angry") {
    return {
      mood: "angry",
      reason: "Bold, cathartic energy selected to help release built-up tension.",
    };
  }
  if (feeling === "energetic" || (activity === "workout" && energy === "high")) {
    return {
      mood: "energetic",
      reason: "Kinetic beats tuned to match your upbeat momentum.",
    };
  }
  if (feeling === "relaxed" || (energy === "low" && activity === "resting")) {
    return {
      mood: "relaxed",
      reason: "Calm acoustic tones matched to your low-key, restful moment.",
    };
  }
  if (feeling === "happy") {
    return {
      mood: "happy",
      reason: "Feel-good melodies picked to keep your positive vibe flowing.",
    };
  }

  return {
    mood: "focused",
    reason: "Steady, distraction-free rhythms matched to your current flow.",
  };
}
