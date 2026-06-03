export type ProfileCard = {
  id: string;
  displayName: string;
  username: string | null;
  age: number | null;
  city: string | null;
  country: string | null;
  bio: string | null;
  education: string | null;
  profession: string | null;
  goals: string[];
  traits: string[];
  interests: string[];
  photos: string[];
  primaryPhoto: string | null;
  completion: number;
  verified: boolean;
  onboardingCompleted: boolean;
  lastActiveAt: string;
  socialLinks: Record<string, unknown>;
};

export type Compatibility = {
  score: number;
  label: string;
  reasons: string[];
  starters: string[];
};

export type DiscoveryProfile = {
  profile: ProfileCard;
  compatibility: Compatibility;
};

export type MatchSummary = {
  id: string;
  profile: ProfileCard;
  compatibilityScore: number;
  status: string;
  createdAt: string;
  lastMessage?: {
    body: string | null;
    imageUrl: string | null;
    createdAt: string;
    senderId: string;
  };
};

export type ChatMessage = {
  id: string;
  matchId: string;
  senderId: string;
  body: string | null;
  imageUrl: string | null;
  voiceUrl: string | null;
  kind: string;
  reactions: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
};
