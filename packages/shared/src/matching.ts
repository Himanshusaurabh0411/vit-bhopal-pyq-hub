import type { CompatibilityInsight, DiscoveryFilters, VibeProfile } from "./types.js";

const goalWeight = 24;
const interestWeight = 34;
const traitWeight = 22;
const activityWeight = 10;
const completionWeight = 10;

function intersection<T>(left: T[], right: T[]) {
  const rightSet = new Set(right);
  return left.filter((item) => rightSet.has(item));
}

function normalize(value: number, max: number) {
  if (max <= 0) return 0;
  return Math.min(1, value / max);
}

export function passesDiscoveryFilters(profile: VibeProfile, filters: DiscoveryFilters = {}) {
  const [minAge, maxAge] = filters.ageRange ?? [18, 99];
  if (profile.age < minAge || profile.age > maxAge) return false;

  if (filters.interests?.length) {
    const shared = intersection(profile.interests, filters.interests);
    if (shared.length === 0) return false;
  }

  if (filters.goals?.length) {
    const sharedGoals = intersection(profile.goals, filters.goals);
    if (sharedGoals.length === 0) return false;
  }

  if (filters.activeWithinDays && profile.activityScore < Math.max(10, 100 - filters.activeWithinDays * 8)) {
    return false;
  }

  return true;
}

export function computeCompatibility(viewer: VibeProfile, candidate: VibeProfile): CompatibilityInsight {
  const sharedInterests = intersection(viewer.interests, candidate.interests);
  const sharedTraits = intersection(viewer.traits, candidate.traits);
  const sharedGoals = intersection(viewer.goals, candidate.goals);

  const interestScore = normalize(sharedInterests.length, Math.max(viewer.interests.length, 1)) * interestWeight;
  const traitScore = normalize(sharedTraits.length, Math.max(viewer.traits.length, 1)) * traitWeight;
  const goalScore = normalize(sharedGoals.length, Math.max(viewer.goals.length, 1)) * goalWeight;
  const activityScore = ((viewer.activityScore + candidate.activityScore) / 200) * activityWeight;
  const completionScore = ((viewer.profileCompletion + candidate.profileCompletion) / 200) * completionWeight;

  const score = Math.round(interestScore + traitScore + goalScore + activityScore + completionScore);
  const label = score >= 86 ? "Rare alignment" : score >= 74 ? "Strong spark" : score >= 62 ? "Promising vibe" : "Curious overlap";

  const reasons = [
    sharedInterests.length
      ? `Both into ${sharedInterests.slice(0, 3).join(", ")}`
      : "Different hobbies with room for discovery",
    sharedTraits.length
      ? `Personality overlap around ${sharedTraits.slice(0, 2).join(" and ")}`
      : "Complementary personality patterns",
    sharedGoals.length
      ? `Aligned on ${sharedGoals.map((goal) => goal.replace("_", " ")).join(", ")}`
      : "Connection goals may need a quick expectation check",
    candidate.verified ? "Verified profile with a complete social graph" : "Profile has enough context for a thoughtful first message"
  ];

  const conversationStarters = [
    sharedInterests[0]
      ? `Your ${sharedInterests[0]} overlap is strong. Ask about the last thing that made them lose track of time.`
      : `Ask what they are currently curious about outside work.`,
    sharedTraits[0]
      ? `Lead with a ${sharedTraits[0].toLowerCase()} prompt instead of a generic opener.`
      : `Try a playful either-or question tied to their bio.`,
    candidate.profession
      ? `Ask what part of ${candidate.profession.toLowerCase()} still feels underrated.`
      : `Ask what kind of weekend would make them feel recharged.`
  ];

  return { score: Math.max(0, Math.min(99, score)), label, reasons, conversationStarters };
}

export function rankProfiles(viewer: VibeProfile, candidates: VibeProfile[], filters?: DiscoveryFilters) {
  return candidates
    .filter((candidate) => candidate.id !== viewer.id)
    .filter((candidate) => passesDiscoveryFilters(candidate, filters))
    .map((candidate) => ({ profile: candidate, compatibility: computeCompatibility(viewer, candidate) }))
    .sort((left, right) => right.compatibility.score - left.compatibility.score);
}
