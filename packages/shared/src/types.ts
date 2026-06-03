export type ConnectionGoal =
  | "long_term"
  | "short_term"
  | "friends"
  | "community"
  | "networking";

export type VibeProfile = {
  id: string;
  name: string;
  age: number;
  city: string;
  profession: string;
  education: string;
  bio: string;
  photos: string[];
  interests: string[];
  traits: string[];
  goals: ConnectionGoal[];
  activityScore: number;
  verified: boolean;
  profileCompletion: number;
  socialLinks: {
    instagram?: string;
    spotify?: string;
    linkedin?: string;
    website?: string;
  };
};

export type DiscoveryFilters = {
  interests?: string[];
  ageRange?: [number, number];
  goals?: ConnectionGoal[];
  activeWithinDays?: number;
};

export type CompatibilityInsight = {
  score: number;
  label: string;
  reasons: string[];
  conversationStarters: string[];
};

export type VibePost = {
  id: string;
  author: Pick<VibeProfile, "id" | "name" | "photos" | "verified">;
  kind: "thought" | "photo" | "prompt";
  text: string;
  image?: string;
  interests: string[];
  likes: number;
  comments: number;
  saved: boolean;
  trendingScore: number;
  createdAt: string;
};

export type VibeCommunity = {
  id: string;
  name: string;
  category: string;
  description: string;
  members: number;
  image: string;
  liveChat: boolean;
};

export type VibeEvent = {
  id: string;
  title: string;
  community: string;
  city: string;
  startsAt: string;
  cover: string;
  attendees: number;
  matchLift: number;
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  progress: number;
  icon: string;
};
