import type { ChatMessage, Compatibility, DiscoveryProfile, MatchSummary, ProfileCard } from "@/lib/mvp/types";

export type VibePrivacy = {
  showAge: boolean;
  showDistance: boolean;
  showOnlineStatus: boolean;
  incognito: boolean;
  screenshotAlerts: boolean;
  allowMessageImages: boolean;
};

export type SafetyRecord = {
  id: string;
  targetId: string;
  targetName: string;
  reason: string;
  details?: string;
  status: "open" | "reviewing" | "resolved";
  createdAt: string;
};

export type VibeDemoState = {
  profile: ProfileCard & {
    gender?: string;
    studentEmail?: string;
    bioPrompts: string[];
    socialComfort: string[];
  };
  privacy: VibePrivacy;
  swipes: Array<{ targetId: string; action: "like" | "pass" | "superlike"; createdAt: string; priorityInterest?: string }>;
  likedYouProfileIds: string[];
  matches: MatchSummary[];
  messages: Record<string, ChatMessage[]>;
  reports: SafetyRecord[];
  blocks: Array<{ targetId: string; targetName: string; createdAt: string }>;
  matchStreak: number;
  lastRewardClaimedAt: string | null;
  updatedAt: string;
};

const STORAGE_KEY = "vibe.mvp.state.v2";
const CHANGE_EVENT = "vibe-state-change";
export const CURRENT_USER_ID = "current-user";

export const indianDemoProfiles: DiscoveryProfile[] = [
  {
    profile: {
      id: "demo-aarohi",
      displayName: "Aarohi",
      username: "aarohi.vibes",
      age: 20,
      city: "Bhopal",
      country: "India",
      bio: "Always up for coffee, ideas, and sunsets.",
      education: "VIT Bhopal",
      profession: "Student founder",
      goals: ["networking", "dating", "events"],
      traits: ["Curious", "Warm", "Ambitious"],
      interests: ["Photography", "Startups", "Travel", "Coffee"],
      photos: [],
      primaryPhoto: null,
      completion: 92,
      verified: true,
      onboardingCompleted: true,
      lastActiveAt: "2026-06-03T09:20:00.000Z",
      socialLinks: {}
    },
    compatibility: {
      score: 91,
      label: "91% Vibe Match",
      reasons: ["You both like photography, startup ideas, and weekend travel. This match has strong conversation potential."],
      starters: ["What's your dream startup idea?", "Which place would you travel to again?", "Coffee, coding, or camera walk?"]
    }
  },
  {
    profile: {
      id: "demo-isha",
      displayName: "Isha",
      username: "isha.notes",
      age: 22,
      city: "Indore",
      country: "India",
      bio: "Design student, indie playlists, long walks, and tiny cafes.",
      education: "IIT Indore",
      profession: "Product designer",
      goals: ["friendship", "dating"],
      traits: ["Thoughtful", "Creative", "Direct"],
      interests: ["Design", "Music", "Coffee", "Books"],
      photos: [],
      primaryPhoto: null,
      completion: 88,
      verified: true,
      onboardingCompleted: true,
      lastActiveAt: "2026-06-03T07:45:00.000Z",
      socialLinks: {}
    },
    compatibility: {
      score: 87,
      label: "87% Creative Sync",
      reasons: ["Your shared taste in design, music, and quiet coffee spots makes this a natural low-pressure conversation."],
      starters: ["What's one app you think is beautifully designed?", "Which song has been on repeat this week?", "Best hidden cafe in your city?"]
    }
  },
  {
    profile: {
      id: "demo-kavya",
      displayName: "Kavya",
      username: "kavya.codes",
      age: 21,
      city: "Bengaluru",
      country: "India",
      bio: "Building side projects, learning film photography, chasing good ramen.",
      education: "PES University",
      profession: "Frontend engineer",
      goals: ["networking", "dating"],
      traits: ["Playful", "Independent", "Focused"],
      interests: ["Coding", "Photography", "Food", "Startups"],
      photos: [],
      primaryPhoto: null,
      completion: 94,
      verified: true,
      onboardingCompleted: true,
      lastActiveAt: "2026-06-02T18:35:00.000Z",
      socialLinks: {}
    },
    compatibility: {
      score: 93,
      label: "93% Builder Energy",
      reasons: ["You both gravitate toward building, photography, and food-led plans, which gives the first chat plenty of easy hooks."],
      starters: ["What side project would you build if time was free?", "Film camera or phone camera?", "What's your comfort food after a long week?"]
    }
  },
  {
    profile: {
      id: "demo-rhea",
      displayName: "Rhea",
      username: "rhea.trails",
      age: 24,
      city: "Delhi NCR",
      country: "India",
      bio: "Weekend traveler, policy nerd, and the friend who books the tickets.",
      education: "Ashoka University",
      profession: "Research associate",
      goals: ["dating", "events"],
      traits: ["Grounded", "Adventurous", "Kind"],
      interests: ["Travel", "Books", "Fitness", "Coffee"],
      photos: [],
      primaryPhoto: null,
      completion: 82,
      verified: true,
      onboardingCompleted: true,
      lastActiveAt: "2026-06-01T16:10:00.000Z",
      socialLinks: {}
    },
    compatibility: {
      score: 84,
      label: "84% Intent Fit",
      reasons: ["Travel, books, and active weekends line up well, with a calmer pace that suits meaningful conversations."],
      starters: ["Which place would you revisit without thinking twice?", "Paperback, Kindle, or audiobook?", "Morning walk or late-night drive?"]
    }
  },
  {
    profile: {
      id: "demo-naina",
      displayName: "Naina",
      username: "naina.live",
      age: 23,
      city: "Bhopal",
      country: "India",
      bio: "Concerts, campus events, and making strangers feel included.",
      education: "MANIT Bhopal",
      profession: "Community lead",
      goals: ["friendship", "events"],
      traits: ["Social", "Optimistic", "Patient"],
      interests: ["Music", "Travel", "Food", "Design"],
      photos: [],
      primaryPhoto: null,
      completion: 86,
      verified: true,
      onboardingCompleted: true,
      lastActiveAt: "2026-06-03T06:25:00.000Z",
      socialLinks: {}
    },
    compatibility: {
      score: 89,
      label: "89% Social Spark",
      reasons: ["You both enjoy music, events, and spontaneous plans, so a casual first meet could feel natural."],
      starters: ["Best live event you've attended?", "Street food night or concert night?", "What's a plan you never say no to?"]
    }
  },
  {
    profile: {
      id: "demo-sana",
      displayName: "Sana",
      username: "sana.moves",
      age: 26,
      city: "Bengaluru",
      country: "India",
      bio: "Yoga mornings, product strategy by day, experimental cooking by night.",
      education: "Christ University",
      profession: "Product manager",
      goals: ["dating", "networking"],
      traits: ["Calm", "Intentional", "Curious"],
      interests: ["Fitness", "Food", "Books", "Startups"],
      photos: [],
      primaryPhoto: null,
      completion: 90,
      verified: false,
      onboardingCompleted: true,
      lastActiveAt: "2026-06-02T13:05:00.000Z",
      socialLinks: {}
    },
    compatibility: {
      score: 81,
      label: "81% Grounded Match",
      reasons: ["Shared interest in wellness, product thinking, and food creates a thoughtful but easy conversation lane."],
      starters: ["What's your go-to reset ritual?", "What product decision impressed you recently?", "What's the best dish you've learned to make?"]
    }
  },
  {
    profile: {
      id: "demo-meher",
      displayName: "Meher",
      username: "meher.frames",
      age: 19,
      city: "Indore",
      country: "India",
      bio: "Film club, thrift finds, public speaking, and chai after lectures.",
      education: "DAVV Indore",
      profession: "Media student",
      goals: ["friendship", "events"],
      traits: ["Expressive", "Funny", "Open"],
      interests: ["Photography", "Music", "Design", "Coffee"],
      photos: [],
      primaryPhoto: null,
      completion: 79,
      verified: true,
      onboardingCompleted: true,
      lastActiveAt: "2026-06-03T08:50:00.000Z",
      socialLinks: {}
    },
    compatibility: {
      score: 86,
      label: "86% Campus Chemistry",
      reasons: ["Photography, music, and campus energy make this a strong match for a low-stakes first conversation."],
      starters: ["What's your favorite photo you've taken recently?", "Chai after class or coffee between lectures?", "Which movie changed your taste?"]
    }
  },
  {
    profile: {
      id: "demo-tara",
      displayName: "Tara",
      username: "tara.reads",
      age: 28,
      city: "Delhi NCR",
      country: "India",
      bio: "Editorial strategist, bookstore browser, and weekend museum person.",
      education: "Delhi University",
      profession: "Content strategist",
      goals: ["dating", "networking"],
      traits: ["Witty", "Observant", "Steady"],
      interests: ["Books", "Design", "Travel", "Coffee"],
      photos: [],
      primaryPhoto: null,
      completion: 84,
      verified: false,
      onboardingCompleted: true,
      lastActiveAt: "2026-05-31T15:30:00.000Z",
      socialLinks: {}
    },
    compatibility: {
      score: 78,
      label: "78% Conversation Depth",
      reasons: ["Books, design, and travel give this match a more reflective first-chat angle."],
      starters: ["Which book would you gift someone you just met?", "Museum date or bookstore date?", "What's a city that surprised you?"]
    }
  }
];

export const interestOptions = ["Photography", "Startups", "Travel", "Coffee", "Music", "Design", "Fitness", "Books", "Coding", "Food", "Campus events", "AI", "Dance", "Cricket"];
export const intentOptions = ["friendship", "dating", "networking", "events"];

function now() {
  return new Date().toISOString();
}

function newId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return `${prefix}-${crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function defaultProfile(): VibeDemoState["profile"] {
  return {
    id: CURRENT_USER_ID,
    displayName: "",
    username: null,
    age: null,
    city: null,
    country: "India",
    bio: null,
    education: null,
    profession: "Student",
    goals: [],
    traits: [],
    interests: [],
    photos: [],
    primaryPhoto: null,
    completion: 0,
    verified: false,
    onboardingCompleted: false,
    lastActiveAt: now(),
    socialLinks: {},
    bioPrompts: [],
    socialComfort: [],
    gender: "",
    studentEmail: ""
  };
}

export function calculateProfileCompletion(profile: Partial<VibeDemoState["profile"]>) {
  const checks = [
    Boolean(profile.primaryPhoto || profile.photos?.length),
    Boolean(profile.displayName),
    Boolean(profile.age && profile.age >= 18),
    Boolean(profile.city || profile.education),
    Boolean(profile.goals?.length),
    Boolean(profile.interests && profile.interests.length >= 3),
    Boolean(profile.bio && profile.bio.length >= 20),
    Boolean(profile.bioPrompts?.length),
    Boolean(profile.studentEmail && profile.studentEmail.includes("@")),
    Boolean(profile.socialComfort?.length)
  ];

  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function defaultState(): VibeDemoState {
  const profile = defaultProfile();
  profile.completion = calculateProfileCompletion(profile);
  return {
    profile,
    privacy: {
      showAge: true,
      showDistance: false,
      showOnlineStatus: true,
      incognito: false,
      screenshotAlerts: true,
      allowMessageImages: true
    },
    swipes: [],
    likedYouProfileIds: ["demo-aarohi", "demo-kavya", "demo-naina"],
    matches: [],
    messages: {},
    reports: [],
    blocks: [],
    matchStreak: 0,
    lastRewardClaimedAt: null,
    updatedAt: now()
  };
}

function normalizeState(input: Partial<VibeDemoState> | null): VibeDemoState {
  const base = defaultState();
  const profile = { ...base.profile, ...(input?.profile ?? {}) };
  profile.completion = calculateProfileCompletion(profile);

  return {
    ...base,
    ...(input ?? {}),
    profile,
    privacy: { ...base.privacy, ...(input?.privacy ?? {}) },
    swipes: input?.swipes ?? base.swipes,
    matches: input?.matches ?? base.matches,
    messages: input?.messages ?? base.messages,
    reports: input?.reports ?? base.reports,
    blocks: input?.blocks ?? base.blocks,
    likedYouProfileIds: input?.likedYouProfileIds ?? base.likedYouProfileIds,
    updatedAt: input?.updatedAt ?? base.updatedAt
  };
}

export function loadVibeState(): VibeDemoState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return normalizeState(raw ? JSON.parse(raw) : null);
  } catch {
    return defaultState();
  }
}

export function saveVibeState(state: VibeDemoState) {
  if (typeof window === "undefined") return state;
  const normalized = normalizeState({ ...state, updatedAt: now() });
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return normalized;
}

export function subscribeVibeState(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

export function updateDemoProfile(patch: Partial<VibeDemoState["profile"]>) {
  const state = loadVibeState();
  const profile = { ...state.profile, ...patch, lastActiveAt: now() };
  profile.completion = calculateProfileCompletion(profile);
  return saveVibeState({ ...state, profile }).profile;
}

export function updateDemoPrivacy(patch: Partial<VibePrivacy>) {
  const state = loadVibeState();
  return saveVibeState({ ...state, privacy: { ...state.privacy, ...patch } }).privacy;
}

export function getDemoDiscoveryProfiles(filters: string[] = []) {
  const state = loadVibeState();
  const blocked = new Set(state.blocks.map((item) => item.targetId));
  const alreadySwiped = new Set(state.swipes.map((item) => item.targetId));

  return indianDemoProfiles
    .filter((item) => !blocked.has(item.profile.id))
    .filter((item) => !alreadySwiped.has(item.profile.id))
    .filter((item) => matchesFilters(item.profile, filters));
}

function matchesFilters(profile: ProfileCard, filters: string[]) {
  if (!filters.length) return true;
  const interestFilters = filters.filter((filter) => interestOptions.includes(filter));
  if (interestFilters.length && !interestFilters.some((interest) => profile.interests.includes(interest))) return false;
  if ((filters.includes("Nearby") || filters.includes("Under 10 km")) && !["Bhopal", "Indore"].includes(profile.city ?? "")) return false;
  if (filters.includes("Same campus") && profile.education !== "VIT Bhopal") return false;
  if (filters.includes("Verified only") && !profile.verified) return false;
  if (filters.includes("Active recently") && !isActiveRecently(profile.lastActiveAt)) return false;
  if (filters.includes("18-22") && (!profile.age || profile.age < 18 || profile.age > 22)) return false;
  if (filters.includes("23-27") && (!profile.age || profile.age < 23 || profile.age > 27)) return false;
  if (filters.includes("28+") && (!profile.age || profile.age < 28)) return false;
  if (filters.includes("VIT Bhopal") && profile.education !== "VIT Bhopal") return false;
  if (filters.includes("Indore") && profile.city !== "Indore") return false;
  if (filters.includes("Bengaluru") && profile.city !== "Bengaluru") return false;
  if (filters.includes("Delhi NCR") && profile.city !== "Delhi NCR") return false;
  if (filters.includes("Friendship") && !profile.goals.includes("friendship")) return false;
  if (filters.includes("Dating") && !profile.goals.includes("dating")) return false;
  if (filters.includes("Networking") && !profile.goals.includes("networking")) return false;
  if (filters.includes("Events") && !profile.goals.includes("events")) return false;
  if (filters.includes("Concerts") && !profile.interests.includes("Music")) return false;
  if (filters.includes("Campus") && !(profile.goals.includes("events") || Boolean(profile.education))) return false;
  if (filters.includes("Weekend plans") && !profile.goals.some((goal) => ["dating", "events", "friendship"].includes(goal))) return false;
  return true;
}

export function recordDemoSwipe(targetId: string, action: "like" | "pass" | "superlike") {
  const state = loadVibeState();
  const candidate = indianDemoProfiles.find((item) => item.profile.id === targetId);
  if (!candidate) return { state, matched: false, match: null as MatchSummary | null };

  const priorityInterest = action === "superlike" ? candidate.profile.interests[0] : undefined;
  const swipes = state.swipes.filter((item) => item.targetId !== targetId).concat({ targetId, action, priorityInterest, createdAt: now() });
  let matches = state.matches;
  let messages = state.messages;
  let matched = false;
  let match: MatchSummary | null = null;

  if (action !== "pass" && state.likedYouProfileIds.includes(targetId)) {
    const existing = matches.find((item) => item.profile.id === targetId && item.status === "active");
    match =
      existing ??
      ({
        id: `match-${targetId}`,
        profile: candidate.profile,
        compatibilityScore: candidate.compatibility.score,
        status: "active",
        createdAt: now()
      } satisfies MatchSummary);
    matches = existing ? matches : [match, ...matches];
    messages = {
      ...messages,
      [match.id]: messages[match.id] ?? [
        {
          id: newId("msg"),
          matchId: match.id,
          senderId: candidate.profile.id,
          body: `Hey, I liked your profile too. ${candidate.compatibility.starters[0]}`,
          imageUrl: null,
          voiceUrl: null,
          kind: "text",
          reactions: {},
          readAt: null,
          createdAt: now()
        }
      ]
    };
    matched = true;
  }

  const next = saveVibeState({ ...state, swipes, matches, messages, matchStreak: matches.length });
  return { state: next, matched, match };
}

export function getDemoMatches(sort: "newest" | "compatibility" | "active" = "newest") {
  const state = loadVibeState();
  const blocked = new Set(state.blocks.map((item) => item.targetId));
  const matches = state.matches.filter((match) => match.status === "active" && !blocked.has(match.profile.id));

  if (sort === "compatibility") return [...matches].sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  if (sort === "active") return [...matches].sort((a, b) => new Date(b.profile.lastActiveAt).getTime() - new Date(a.profile.lastActiveAt).getTime());
  return [...matches].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getDemoCompatibility(profileId: string): Compatibility | null {
  return indianDemoProfiles.find((item) => item.profile.id === profileId)?.compatibility ?? null;
}

export function getDemoMessages(matchId: string) {
  return loadVibeState().messages[matchId] ?? [];
}

export function sendDemoMessage(matchId: string, body: string, payload?: { imageUrl?: string; voiceUrl?: string; kind?: string }) {
  const state = loadVibeState();
  const message: ChatMessage = {
    id: newId("msg"),
    matchId,
    senderId: CURRENT_USER_ID,
    body: body || null,
    imageUrl: payload?.imageUrl ?? null,
    voiceUrl: payload?.voiceUrl ?? null,
    kind: payload?.kind ?? "text",
    reactions: {},
    readAt: now(),
    createdAt: now()
  };
  const messages = { ...state.messages, [matchId]: [...(state.messages[matchId] ?? []), message] };
  const matches = state.matches.map((match) =>
    match.id === matchId
      ? {
          ...match,
          lastMessage: {
            body: message.body,
            imageUrl: message.imageUrl,
            createdAt: message.createdAt,
            senderId: message.senderId
          }
        }
      : match
  );
  saveVibeState({ ...state, messages, matches });
  return message;
}

export function reactToDemoMessage(matchId: string, messageId: string) {
  const state = loadVibeState();
  const messages = {
    ...state.messages,
    [matchId]: (state.messages[matchId] ?? []).map((message) => (message.id === messageId ? { ...message, reactions: { ...message.reactions, heart: true } } : message))
  };
  saveVibeState({ ...state, messages });
}

export function unmatchDemo(matchId: string) {
  const state = loadVibeState();
  return saveVibeState({ ...state, matches: state.matches.map((match) => (match.id === matchId ? { ...match, status: "unmatched" } : match)) });
}

export function reportDemoProfile(targetId: string, reason: string, details?: string) {
  const state = loadVibeState();
  const target = indianDemoProfiles.find((item) => item.profile.id === targetId)?.profile ?? state.matches.find((item) => item.profile.id === targetId)?.profile;
  const record: SafetyRecord = {
    id: newId("report"),
    targetId,
    targetName: target?.displayName ?? "Unknown profile",
    reason,
    details,
    status: "open",
    createdAt: now()
  };
  return saveVibeState({ ...state, reports: [record, ...state.reports] }).reports[0];
}

export function blockDemoProfile(targetId: string) {
  const state = loadVibeState();
  const target = indianDemoProfiles.find((item) => item.profile.id === targetId)?.profile ?? state.matches.find((item) => item.profile.id === targetId)?.profile;
  const blocks = state.blocks.some((item) => item.targetId === targetId)
    ? state.blocks
    : [{ targetId, targetName: target?.displayName ?? "Unknown profile", createdAt: now() }, ...state.blocks];
  return saveVibeState({
    ...state,
    blocks,
    matches: state.matches.map((match) => (match.profile.id === targetId ? { ...match, status: "unmatched" } : match))
  });
}

export function resolveDemoReport(reportId: string, status: SafetyRecord["status"]) {
  const state = loadVibeState();
  return saveVibeState({ ...state, reports: state.reports.map((report) => (report.id === reportId ? { ...report, status } : report)) });
}

export function getDemoAdminPayload() {
  const state = loadVibeState();
  const activeMatches = state.matches.filter((match) => match.status === "active");
  const messages = Object.values(state.messages).flat();
  return {
    mode: "demo",
    analytics: {
      total_users: indianDemoProfiles.length + (state.profile.onboardingCompleted ? 1 : 0),
      onboarded_users: state.profile.onboardingCompleted ? 1 : 0,
      verified_users: indianDemoProfiles.filter((item) => item.profile.verified).length + (state.profile.verified ? 1 : 0),
      total_swipes: state.swipes.length,
      total_matches: state.matches.length,
      active_matches: activeMatches.length,
      total_messages: messages.length,
      open_reports: state.reports.filter((report) => report.status === "open").length,
      blocked_pairs: state.blocks.length
    },
    reports: state.reports.map((report) => ({
      id: report.id,
      target_id: report.targetId,
      reason: report.reason,
      status: report.status,
      created_at: report.createdAt
    })),
    users: [state.profile, ...indianDemoProfiles.map((item) => item.profile)].map((profile) => ({
      id: profile.id,
      display_name: profile.displayName || "Onboarding user",
      city: profile.city,
      completion: profile.completion,
      verification_status: profile.verified ? "verified" : "pending",
      onboarding_completed: profile.onboardingCompleted
    })),
    fakeProfileReviews: indianDemoProfiles
      .filter((item) => !item.profile.verified)
      .map((item) => ({ id: item.profile.id, name: item.profile.displayName, reason: "Needs verification review", risk: item.profile.completion < 85 ? "medium" : "low" })),
    moderation: [
      { id: "community-vibe-bhopal", label: "VIT Bhopal builders circle", status: "healthy" },
      { id: "content-campus-event", label: "Campus event post queue", status: state.reports.length ? "review" : "clear" }
    ]
  };
}

function isActiveRecently(value: string) {
  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return true;
  return Date.now() - timestamp < 1000 * 60 * 60 * 72;
}
