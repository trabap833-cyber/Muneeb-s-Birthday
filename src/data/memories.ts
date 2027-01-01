export interface MemoryPhoto {
  id: string;
  title: string;
  caption: string;
  year: string;
  src: string; // URL path or base64 data URL (empty string uses styled placeholder)
  isPlaceholder?: boolean;
  accent: 'pink' | 'purple' | 'blue';
}

export interface FunnyMessage {
  id: string;
  text: string;
  punchline: string;
  emoji: string;
  accent: 'pink' | 'purple' | 'blue';
}

export interface MemoryMilestone {
  id: string;
  chapter: string;
  title: string;
  description: string;
  emoji: string;
}

export const HERO_BACKDROP_SRC = '/src/assets/images/hero_celebration_backdrop_1798807842684.jpg';
export const MUNEEB_PHOTO_SRC = '/assets/aistudio/IMG-20261223-WA0099_97bb718f.jpg';

export const DEFAULT_PHOTOS: MemoryPhoto[] = [
  {
    id: 'photo-muneeb-hero',
    title: 'The Birthday Legend Himself',
    caption: 'Mirror selfie level: Pro. Still the coolest crazy best friend around! 😎',
    year: 'Birthday Star',
    src: MUNEEB_PHOTO_SRC,
    accent: 'pink',
  },
];

export const FUNNY_MESSAGES: FunnyMessage[] = [
  {
    id: 'msg-1',
    text: 'Congratulations! You survived another year of being weird.',
    punchline: 'Honestly, we are all impressed.',
    emoji: '🏆',
    accent: 'pink',
  },
  {
    id: 'msg-2',
    text: 'Age is just a number, but your craziness is permanent!',
    punchline: 'No software update can fix this.',
    emoji: '🤪',
    accent: 'blue',
  },
  {
    id: 'msg-3',
    text: "You're not getting old, you're becoming a classic model.",
    punchline: 'Rare edition. Slightly noisy engine.',
    emoji: '🏎️',
    accent: 'purple',
  },
  {
    id: 'msg-4',
    text: "Don't worry about your age. Your brain is still in childhood!",
    punchline: 'Zero wrinkles on that memory card.',
    emoji: '🧠',
    accent: 'pink',
  },
  {
    id: 'msg-5',
    text: 'Best friends are forever, even when they become a little crazy!',
    punchline: 'And trust me, you passed “a little” years ago.',
    emoji: '🤝',
    accent: 'blue',
  },
  {
    id: 'msg-6',
    text: 'May your snacks always be crisp and your Wi-Fi never lag.',
    punchline: 'Wishing you only the real essentials today.',
    emoji: '⚡',
    accent: 'purple',
  },
];

export const MEMORY_MILESTONES: MemoryMilestone[] = [
  {
    id: 'mem-1',
    chapter: '01. Day One',
    title: 'The Friendship Started',
    description: 'From random jokes to realizing we share the exact same chaotic brain cell.',
    emoji: '✨',
  },
  {
    id: 'mem-2',
    chapter: '02. Peak Comedy',
    title: 'Inside Jokes Nobody Gets',
    description: 'One look across the room and we both start laughing for zero explainable reason.',
    emoji: '😂',
  },
  {
    id: 'mem-3',
    chapter: '03. Through Everything',
    title: 'Always Got Each Other’s Back',
    description: 'Good days, stressful days, midnight talks — real friendship never switches off.',
    emoji: '🫂',
  },
  {
    id: 'mem-4',
    chapter: '04. Right Now',
    title: 'M MUNEEB’s Birthday!',
    description: 'Celebrating a legend today and unlocking a whole new year of unforgettable memories.',
    emoji: '🎉',
  },
];
