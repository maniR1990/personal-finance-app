type EmojiRule = { keys: string[]; emoji: string };

const EMOJI_MAP: EmojiRule[] = [
  { keys: ["car", "vehicle", "auto", "scooter", "bike", "cycle", "ev"], emoji: "🚗" },
  { keys: ["house", "home", "flat", "apartment", "plot", "land", "property"], emoji: "🏠" },
  { keys: ["school", "college", "education", "fees", "tuition", "university", "course"], emoji: "🎓" },
  { keys: ["travel", "trip", "vacation", "holiday", "tour", "flight", "abroad"], emoji: "✈️" },
  { keys: ["wedding", "marriage", "engagement", "ring"], emoji: "💍" },
  { keys: ["phone", "mobile", "iphone", "android", "smartphone"], emoji: "📱" },
  { keys: ["laptop", "computer", "pc", "mac", "macbook"], emoji: "💻" },
  { keys: ["medical", "health", "hospital", "doctor", "surgery", "dental"], emoji: "🏥" },
  { keys: ["emergency", "safety", "rainy", "buffer", "reserve", "contingency"], emoji: "🛡️" },
  { keys: ["baby", "child", "kid", "infant", "newborn"], emoji: "👶" },
  { keys: ["retirement", "pension", "future"], emoji: "🌅" },
  { keys: ["gadget", "device", "tech", "watch", "camera"], emoji: "🔌" },
  { keys: ["gym", "fitness", "sport", "equipment"], emoji: "🏋️" },
  { keys: ["book", "study", "exam", "certification"], emoji: "📚" },
];

export function goalEmoji(name: string): string {
  const lower = name.toLowerCase();
  for (const { keys, emoji } of EMOJI_MAP) {
    if (keys.some((k) => lower.includes(k))) return emoji;
  }
  return "🎯";
}
