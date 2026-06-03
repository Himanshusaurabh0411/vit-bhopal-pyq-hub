import type { Achievement, VibeCommunity, VibeEvent, VibePost, VibeProfile } from "./types.js";

export const viewerProfile: VibeProfile = {
  id: "u-viewer",
  name: "Aarav",
  age: 29,
  city: "San Francisco",
  profession: "Product designer",
  education: "Stanford d.school",
  bio: "Designing calm software, hunting for live jazz, and building a dinner club for people who ask great questions.",
  photos: [
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1200&q=85"
  ],
  interests: ["Jazz", "Design", "Climbing", "Supper clubs", "Indie films", "Mindfulness"],
  traits: ["Curious", "Warm", "Ambitious", "Reflective"],
  goals: ["long_term", "community"],
  activityScore: 94,
  verified: true,
  profileCompletion: 92,
  socialLinks: {
    instagram: "aarav.design",
    spotify: "Aarav After Dark",
    linkedin: "aarav-vibe"
  }
};

export const discoveryProfiles: VibeProfile[] = [
  {
    id: "u-lena",
    name: "Lena",
    age: 28,
    city: "Oakland",
    profession: "Urban gardener",
    education: "UC Berkeley",
    bio: "Growing rooftop citrus, mapping tiny bookstores, and looking for someone who likes long walks with specific opinions.",
    photos: [
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=85"
    ],
    interests: ["Supper clubs", "Urban gardening", "Indie films", "Ceramics", "Jazz"],
    traits: ["Curious", "Grounded", "Warm", "Playful"],
    goals: ["long_term", "community"],
    activityScore: 97,
    verified: true,
    profileCompletion: 96,
    socialLinks: { instagram: "lena.grows", website: "lenagrows.example" }
  },
  {
    id: "u-maya",
    name: "Maya",
    age: 31,
    city: "San Francisco",
    profession: "Robotics researcher",
    education: "MIT",
    bio: "Building tactile robots by day, hosting synth nights by dusk. Here for generous conversations and strange museums.",
    photos: [
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85"
    ],
    interests: ["Robotics", "Synth music", "Museums", "Design", "Climbing"],
    traits: ["Ambitious", "Inventive", "Direct", "Curious"],
    goals: ["long_term", "networking"],
    activityScore: 88,
    verified: true,
    profileCompletion: 90,
    socialLinks: { linkedin: "maya-robotics", spotify: "Voltage Velvet" }
  },
  {
    id: "u-noah",
    name: "Noah",
    age: 27,
    city: "Los Angeles",
    profession: "Documentary producer",
    education: "UCLA",
    bio: "I collect oral histories, surf badly, and can make a compelling case for midnight pancakes.",
    photos: [
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=85"
    ],
    interests: ["Documentaries", "Surfing", "Indie films", "Food markets", "Mindfulness"],
    traits: ["Warm", "Reflective", "Spontaneous", "Creative"],
    goals: ["friends", "community"],
    activityScore: 82,
    verified: false,
    profileCompletion: 84,
    socialLinks: { instagram: "noah.frames" }
  },
  {
    id: "u-isha",
    name: "Isha",
    age: 30,
    city: "New York",
    profession: "Climate attorney",
    education: "NYU Law",
    bio: "Climate law, old cinemas, morning runs, and conversations that start funny then get honest.",
    photos: [
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=1200&q=85"
    ],
    interests: ["Climate", "Running", "Jazz", "Old cinema", "Supper clubs"],
    traits: ["Ambitious", "Thoughtful", "Warm", "Principled"],
    goals: ["long_term"],
    activityScore: 91,
    verified: true,
    profileCompletion: 94,
    socialLinks: { linkedin: "isha-climate-law" }
  }
];

export const feedPosts: VibePost[] = [
  {
    id: "p-1",
    author: discoveryProfiles[0],
    kind: "photo",
    text: "First rooftop lemons of the season. Dinner party menu is officially in motion.",
    image: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1400&q=85",
    interests: ["Supper clubs", "Urban gardening"],
    likes: 482,
    comments: 38,
    saved: true,
    trendingScore: 92,
    createdAt: "2026-06-01T20:35:00.000Z"
  },
  {
    id: "p-2",
    author: discoveryProfiles[1],
    kind: "thought",
    text: "Best museum date question: what object would you steal if nobody could stop you?",
    interests: ["Museums", "Design"],
    likes: 311,
    comments: 54,
    saved: false,
    trendingScore: 86,
    createdAt: "2026-06-02T08:05:00.000Z"
  },
  {
    id: "p-3",
    author: discoveryProfiles[3],
    kind: "prompt",
    text: "Drop the song that makes you walk 12% faster.",
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=85",
    interests: ["Jazz", "Running"],
    likes: 728,
    comments: 129,
    saved: false,
    trendingScore: 98,
    createdAt: "2026-06-02T10:45:00.000Z"
  }
];

export const communities: VibeCommunity[] = [
  {
    id: "c-1",
    name: "Third Place Dinners",
    category: "Food",
    description: "Small table dinners for people who prefer questions over small talk.",
    members: 18420,
    image: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1400&q=85",
    liveChat: true
  },
  {
    id: "c-2",
    name: "Soft Launch Climbers",
    category: "Outdoors",
    description: "Bouldering, weekend hikes, and very gentle accountability.",
    members: 9320,
    image: "https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=1400&q=85",
    liveChat: true
  },
  {
    id: "c-3",
    name: "Cinema After Hours",
    category: "Film",
    description: "Indie screenings, critic circles, and post-movie ramen.",
    members: 12680,
    image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1400&q=85",
    liveChat: false
  }
];

export const events: VibeEvent[] = [
  {
    id: "e-1",
    title: "Seven-Stranger Supper Club",
    community: "Third Place Dinners",
    city: "San Francisco",
    startsAt: "2026-06-07T19:00:00.000Z",
    cover: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=85",
    attendees: 48,
    matchLift: 31
  },
  {
    id: "e-2",
    title: "Dawn Bouldering Social",
    community: "Soft Launch Climbers",
    city: "Oakland",
    startsAt: "2026-06-09T06:30:00.000Z",
    cover: "https://images.unsplash.com/photo-1516592066402-868f4476fb47?auto=format&fit=crop&w=1400&q=85",
    attendees: 64,
    matchLift: 24
  }
];

export const achievements: Achievement[] = [
  {
    id: "a-1",
    title: "Conversation Architect",
    description: "Start five chats that receive a reply.",
    progress: 78,
    icon: "MessageCircle"
  },
  {
    id: "a-2",
    title: "Verified Aura",
    description: "Complete identity, photo, and social graph checks.",
    progress: 100,
    icon: "BadgeCheck"
  },
  {
    id: "a-3",
    title: "Community Signal",
    description: "Attend two events with shared-interest matches.",
    progress: 42,
    icon: "Sparkles"
  }
];
