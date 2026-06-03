"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useTransform } from "framer-motion";
import {
  BadgeCheck,
  Bell,
  Camera,
  Check,
  CircleDot,
  Eye,
  Flag,
  Heart,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  RotateCcw,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
  X,
  Zap
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";
import type { Compatibility, DiscoveryProfile, ProfileCard } from "@/lib/mvp/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ProfileStrengthWidget } from "@/components/vibe/profile-strength-widget";
import { cn } from "@/lib/utils";
import {
  blockDemoProfile,
  getDemoDiscoveryProfiles,
  loadVibeState,
  recordDemoSwipe,
  reportDemoProfile,
  subscribeVibeState
} from "@/lib/mvp/demo-state";

const interestFilters = new Set(["Photography", "Startups", "Travel", "Coffee", "Music", "Design", "Fitness", "Books", "Coding", "Food"]);

const filterGroups = [
  { label: "Distance", chips: ["Nearby", "Under 10 km", "Same campus"] },
  { label: "Age range", chips: ["18-22", "23-27", "28+"] },
  { label: "Interests", chips: Array.from(interestFilters) },
  { label: "College/City", chips: ["VIT Bhopal", "Indore", "Bengaluru", "Delhi NCR"] },
  { label: "Trust", chips: ["Verified only", "Active recently"] },
  { label: "Relationship intent", chips: ["Friendship", "Dating", "Networking", "Events"] },
  { label: "Vibe type", chips: ["Coffee", "Concerts", "Campus", "Weekend plans"] }
];

const safetyFeatures: Array<[string, LucideIcon]> = [
  ["Verified Student badge", ShieldCheck],
  ["Consent-first messaging", Lock],
  ["18+ notice", Bell]
];

export function DiscoveryWorkspace() {
  const router = useRouter();
  const [items, setItems] = useState<DiscoveryProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [history, setHistory] = useState<DiscoveryProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [swiping, setSwiping] = useState(false);
  const [source, setSource] = useState<"live" | "demo">("live");
  const [profile, setProfile] = useState<ProfileCard | null>(null);
  const [icebreaker, setIcebreaker] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [hideDistance, setHideDistance] = useState(true);

  async function loadDiscovery(nextFilters = activeFilters) {
    setLoading(true);
    setIcebreaker(null);

    const params = new URLSearchParams();
    const activeInterests = nextFilters.filter((filter) => interestFilters.has(filter));
    if (activeInterests.length) params.set("interests", activeInterests.join(","));

    try {
      const response = await fetch(`/api/discovery?${params.toString()}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Could not load discovery");

      const liveItems = Array.isArray(payload.data) ? (payload.data as DiscoveryProfile[]) : [];
      const nextItems = liveItems.length ? liveItems : getDemoDiscoveryProfiles(nextFilters);
      setSource(liveItems.length ? "live" : "demo");
      setItems(nextItems);
      setActiveProfileId(nextItems[0]?.profile.id ?? null);
    } catch (error) {
      const nextItems = getDemoDiscoveryProfiles(nextFilters);
      setSource("demo");
      setItems(nextItems);
      setActiveProfileId(nextItems[0]?.profile.id ?? null);
      toast.message("Showing premium demo vibes until live profiles are available.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDiscovery(activeFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilters.join("|")]);

  useEffect(() => {
    const sync = () => setProfile(loadVibeState().profile);
    const unsubscribe = subscribeVibeState(sync);

    fetch("/api/me")
      .then((response) => response.json())
      .then((payload) => setProfile(payload.data?.profile ?? loadVibeState().profile))
      .catch(sync);

    return unsubscribe;
  }, []);

  const activeItem = useMemo(() => items.find((item) => item.profile.id === activeProfileId) ?? items[0] ?? null, [activeProfileId, items]);
  const nextStack = useMemo(() => items.filter((item) => item.profile.id !== activeItem?.profile.id).slice(0, 2), [activeItem?.profile.id, items]);

  function removeFromStack(item: DiscoveryProfile) {
    const remaining = items.filter((candidate) => candidate.profile.id !== item.profile.id);
    setHistory((current) => [item, ...current].slice(0, 8));
    setItems(remaining);
    setActiveProfileId(remaining[0]?.profile.id ?? null);
    setIcebreaker(null);
    setPreviewOpen(false);
  }

  async function advance(action: "like" | "pass" | "superlike") {
    if (!activeItem || swiping) return;
    setSwiping(true);

    if (isDemoProfile(activeItem.profile.id)) {
      const result = recordDemoSwipe(activeItem.profile.id, action);
      removeFromStack(activeItem);
      toast.success(
        result.matched
          ? "It's a match. Chat unlocked."
          : action === "pass"
            ? "Passed"
            : action === "superlike"
              ? "Super Vibe sent as priority interest"
              : "Vibe sent"
      );
      setSwiping(false);
      return;
    }

    try {
      const response = await fetch("/api/swipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetId: activeItem.profile.id, action })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Swipe failed");

      removeFromStack(activeItem);
      toast.success(payload.data.matched ? "It's a match. Chat unlocked." : action === "pass" ? "Passed" : action === "superlike" ? "Super Vibe sent" : "Vibe sent");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Swipe failed");
    } finally {
      setSwiping(false);
    }
  }

  function rewind() {
    const [last, ...rest] = history;
    if (!last) return;
    setItems((current) => [last, ...current]);
    setActiveProfileId(last.profile.id);
    setHistory(rest);
    setIcebreaker(null);
  }

  function toggleFilter(chip: string) {
    setActiveFilters((current) => (current.includes(chip) ? current.filter((item) => item !== chip) : [...current, chip]));
    setHistory([]);
  }

  function resetFilters() {
    setActiveFilters([]);
    setHistory([]);
    void loadDiscovery([]);
    toast.success("Filters reset");
  }

  async function inviteFriends() {
    const inviteUrl = `${window.location.origin}/auth/sign-up?invite=vibe`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Join me on Vibe",
          text: "I am trying Vibe for smarter, safer social discovery.",
          url: inviteUrl
        });
      } else {
        await navigator.clipboard.writeText(inviteUrl);
        toast.success("Invite link copied");
      }
    } catch {
      toast.message("Invite is ready whenever you want to share it.");
    }
  }

  function generateIcebreaker() {
    if (!activeItem) return;
    const starters = activeItem.compatibility.starters.length ? activeItem.compatibility.starters : ["Coffee, coding, or camera walk?"];
    const currentIndex = icebreaker ? starters.indexOf(icebreaker) : -1;
    const next = starters[(currentIndex + 1) % starters.length];
    setIcebreaker(next);
  }

  async function reportProfile() {
    if (!activeItem) return;
    if (isDemoProfile(activeItem.profile.id)) {
      reportDemoProfile(activeItem.profile.id, "Discover profile concern", "Reported from the Discover safety tools.");
      toast.success("Report saved to safety records");
      return;
    }

    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetId: activeItem.profile.id,
        reason: "Discover profile concern",
        details: "Reported from the Discover safety tools."
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      toast.error(payload.error ?? "Report failed");
      return;
    }
    toast.success("Report sent to moderation");
  }

  async function blockProfile() {
    if (!activeItem) return;
    if (isDemoProfile(activeItem.profile.id)) {
      blockDemoProfile(activeItem.profile.id);
      removeFromStack(activeItem);
      toast.success("Profile blocked");
      return;
    }

    const response = await fetch("/api/blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetId: activeItem.profile.id })
    });
    const payload = await response.json();
    if (!response.ok) {
      toast.error(payload.error ?? "Block failed");
      return;
    }
    removeFromStack(activeItem);
    toast.success("Profile blocked");
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_360px]">
      <section className="grid min-w-0 gap-5 lg:grid-cols-[minmax(300px,520px)_minmax(300px,1fr)]">
        <div className="min-w-0 space-y-4">
          <DiscoveryFilters activeFilters={activeFilters} onReset={resetFilters} onToggle={toggleFilter} />

          <div className="lg:hidden">
            {activeItem ? <AiMatchInsight compatibility={activeItem.compatibility} profile={activeItem.profile} icebreaker={icebreaker} onGenerate={generateIcebreaker} /> : null}
          </div>

          {loading ? (
            <div className="grid min-h-[calc(100svh-260px)] place-items-center rounded-[8px] border border-white/12 bg-white/[0.06] sm:min-h-[640px]">
              <Loader2 className="h-8 w-8 animate-spin text-cyan" />
            </div>
          ) : activeItem ? (
            <div className="relative min-w-0">
              {nextStack.map((item, index) => (
                <div
                  key={item.profile.id}
                  className="absolute inset-x-4 top-4 hidden min-h-[calc(100svh-260px)] rounded-[8px] border border-white/8 bg-white/[0.04] shadow-card sm:block sm:min-h-[640px]"
                  style={{ transform: `translateY(${(index + 1) * 10}px) scale(${1 - (index + 1) * 0.035})`, opacity: 0.65 - index * 0.2 }}
                />
              ))}
              <SwipeCard profile={activeItem.profile} compatibility={activeItem.compatibility.score} source={source} onSwipe={advance} onView={() => setPreviewOpen(true)} />
            </div>
          ) : (
            <EmptyState onCompleteProfile={() => router.push("/profile")} onInvite={inviteFriends} onReset={resetFilters} />
          )}

          <DiscoveryActions
            disabled={!activeItem || swiping}
            hasHistory={history.length > 0}
            onLike={() => advance("like")}
            onPass={() => advance("pass")}
            onRewind={rewind}
            onSuper={() => advance("superlike")}
            onView={() => setPreviewOpen(true)}
          />
        </div>

        <div className="hidden min-w-0 space-y-5 lg:block">
          {activeItem ? <AiMatchInsight compatibility={activeItem.compatibility} profile={activeItem.profile} icebreaker={icebreaker} onGenerate={generateIcebreaker} /> : <CompatibilityEmpty />}
          <ProfileStrengthWidget profile={profile} onImprove={() => router.push("/profile")} />
          <SafetyCard
            activeItem={activeItem}
            hideDistance={hideDistance}
            privacyMode={privacyMode}
            onBlock={blockProfile}
            onReport={reportProfile}
            onToggleDistance={() => setHideDistance((value) => !value)}
            onTogglePrivacy={() => setPrivacyMode((value) => !value)}
          />
        </div>
      </section>

      <aside className="min-w-0 space-y-5">
        <QueuePanel items={items} source={source} activeProfileId={activeProfileId} onSelect={setActiveProfileId} />
        <ChemistryBrief profileCount={items.length} filterCount={activeFilters.length} rewindCount={history.length} />
        <div className="lg:hidden">
          <ProfileStrengthWidget profile={profile} onImprove={() => router.push("/profile")} />
        </div>
        <div className="lg:hidden">
          <SafetyCard
            activeItem={activeItem}
            hideDistance={hideDistance}
            privacyMode={privacyMode}
            onBlock={blockProfile}
            onReport={reportProfile}
            onToggleDistance={() => setHideDistance((value) => !value)}
            onTogglePrivacy={() => setPrivacyMode((value) => !value)}
          />
        </div>
      </aside>

      {previewOpen && activeItem ? <ProfilePreview profile={activeItem.profile} compatibility={activeItem.compatibility} onClose={() => setPreviewOpen(false)} onReport={reportProfile} onBlock={blockProfile} /> : null}
    </div>
  );
}

function DiscoveryFilters({
  activeFilters,
  onReset,
  onToggle
}: {
  activeFilters: string[];
  onReset: () => void;
  onToggle: (chip: string) => void;
}) {
  return (
    <div className="cinematic-panel rounded-[8px] p-3 sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-black text-white">
          <SlidersHorizontal className="h-4 w-4 text-cyan" />
          Smart filters
        </div>
        <Button variant="ghost" size="sm" onClick={onReset}>
          Reset All
        </Button>
      </div>

      <div className="space-y-3">
        {filterGroups.map((group) => (
          <div key={group.label}>
            <div className="mb-2 text-[11px] font-black uppercase text-slate">{group.label}</div>
            <div className="flex flex-wrap gap-2 pb-1">
              {group.chips.map((chip) => {
                const active = activeFilters.includes(chip);
                return (
                  <button
                    key={`${group.label}-${chip}`}
                    className={cn(
                      "h-9 shrink-0 rounded-[8px] border px-3 text-xs font-bold transition duration-200",
                      active
                        ? "border-cyan/40 bg-gradient-to-r from-violet/50 via-magenta/40 to-cyan/30 text-white shadow-[0_0_24px_rgba(124,58,237,0.22)]"
                        : "border-white/10 bg-white/[0.045] text-slate hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
                    )}
                    onClick={() => onToggle(chip)}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SwipeCard({
  profile,
  compatibility,
  source,
  onSwipe,
  onView
}: {
  profile: ProfileCard;
  compatibility: number;
  source: "live" | "demo";
  onSwipe: (action: "like" | "pass" | "superlike") => void;
  onView: () => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-12, 12]);
  const likeOpacity = useTransform(x, [40, 180], [0, 1]);
  const passOpacity = useTransform(x, [-180, -40], [1, 0]);
  const commonInterests = profile.interests.slice(0, 3);

  return (
    <motion.div
      className={cn(
        "relative min-h-[calc(100svh-260px)] overflow-hidden rounded-[8px] border bg-white/[0.06] shadow-card sm:min-h-[640px]",
        compatibility >= 88 ? "border-cyan/40 shadow-[0_0_52px_rgba(34,211,238,0.2)]" : "border-white/14"
      )}
      style={{ x, rotate }}
      drag="x"
      dragElastic={0.16}
      dragConstraints={{ left: 0, right: 0 }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      onDragEnd={(_, info) => {
        if (info.offset.x > 140) onSwipe("like");
        if (info.offset.x < -140) onSwipe("pass");
      }}
    >
      <ProfileVisual profile={profile} />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/42 to-black/10" />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/32 to-transparent" />

      <motion.div className="absolute left-5 top-5 rotate-[-8deg] rounded-[8px] border border-cyan/50 bg-cyan/15 px-4 py-2 text-sm font-black text-cyan" style={{ opacity: likeOpacity }}>
        LIKE
      </motion.div>
      <motion.div className="absolute right-5 top-5 rotate-[8deg] rounded-[8px] border border-magenta/50 bg-magenta/15 px-4 py-2 text-sm font-black text-magenta" style={{ opacity: passOpacity }}>
        PASS
      </motion.div>

      <button
        className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-[8px] border border-white/14 bg-black/24 text-white backdrop-blur-xl transition hover:bg-white/12"
        title="View Profile"
        onClick={onView}
      >
        <Eye className="h-5 w-5" />
      </button>

      <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap gap-2">
          {profile.verified ? (
            <Badge className="border-emerald/35 bg-emerald/12 text-emerald">
              <BadgeCheck className="mr-1 h-3.5 w-3.5" />
              Verified Student
            </Badge>
          ) : null}
          <Badge className="border-cyan/30 bg-cyan/12 text-cyan">
            <CircleDot className="mr-1 h-3.5 w-3.5 fill-cyan" />
            {formatActivity(profile.lastActiveAt)}
          </Badge>
          {source === "demo" ? <Badge className="border-violet/35 bg-violet/14 text-white">Demo vibe</Badge> : null}
        </div>

        <div className="mb-3 inline-flex items-center gap-2 rounded-[8px] bg-gradient-to-r from-violet via-magenta to-cyan px-3 py-2 text-sm font-black text-white shadow-glow">
          <Sparkles className="h-4 w-4" />
          {compatibility}% Vibe Match
        </div>

        <h2 className="text-4xl font-black leading-none text-white sm:text-5xl">
          {profile.displayName}
          {profile.age ? `, ${profile.age}` : ""}
        </h2>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-white/78">
          <MapPin className="h-4 w-4 text-cyan" />
          {profile.education ?? profile.city ?? "Somewhere interesting"}
          {profile.profession ? <span className="text-slate">· {profile.profession}</span> : null}
        </p>
        <p className="mt-4 max-w-md text-sm leading-6 text-white/82">{profile.bio ?? "No bio yet."}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {profile.interests.slice(0, 5).map((interest) => (
            <Badge key={interest} className="bg-white/[0.08] text-white">
              {interest}
            </Badge>
          ))}
        </div>

        <div className="mt-4 rounded-[8px] border border-white/10 bg-black/24 p-3 backdrop-blur-xl">
          <div className="text-[11px] font-black uppercase text-slate">Common interests</div>
          <div className="mt-1 text-sm font-semibold text-white">{commonInterests.length ? commonInterests.join(" • ") : "Conversation-first matching"}</div>
        </div>
      </div>
    </motion.div>
  );
}

function DiscoveryActions({
  disabled,
  hasHistory,
  onLike,
  onPass,
  onRewind,
  onSuper,
  onView
}: {
  disabled: boolean;
  hasHistory: boolean;
  onLike: () => void;
  onPass: () => void;
  onRewind: () => void;
  onSuper: () => void;
  onView: () => void;
}) {
  return (
    <div className="sticky bottom-[72px] z-20 grid grid-cols-5 gap-2 rounded-[8px] border border-white/12 bg-ink/86 p-2 shadow-card backdrop-blur-2xl lg:static">
      <ActionButton disabled={disabled} icon={X} label="Pass" tone="magenta" onClick={onPass} />
      <ActionButton disabled={!hasHistory} icon={RotateCcw} label="Rewind" tone="amber" onClick={onRewind} />
      <ActionButton disabled={disabled} featured icon={Heart} label="Like" tone="violet" onClick={onLike} />
      <ActionButton disabled={disabled} icon={Zap} label="Super Vibe" tone="cyan" onClick={onSuper} />
      <ActionButton disabled={disabled} icon={Eye} label="View Profile" tone="white" onClick={onView} />
    </div>
  );
}

function ActionButton({
  disabled,
  featured,
  icon: Icon,
  label,
  tone,
  onClick
}: {
  disabled: boolean;
  featured?: boolean;
  icon: LucideIcon;
  label: string;
  tone: "magenta" | "amber" | "violet" | "cyan" | "white";
  onClick: () => void;
}) {
  const toneClass = {
    magenta: "text-magenta",
    amber: "text-amber",
    violet: "text-white",
    cyan: "text-cyan",
    white: "text-white"
  }[tone];

  return (
    <button
      className={cn(
        "group grid min-h-14 place-items-center gap-1 rounded-[8px] border border-white/10 bg-white/[0.055] px-1 py-2 text-[10px] font-black leading-tight text-slate transition hover:-translate-y-0.5 hover:border-white/22 hover:bg-white/10 disabled:pointer-events-none disabled:opacity-40 sm:text-xs",
        featured && "border-violet/40 bg-gradient-to-r from-violet via-magenta to-cyan text-white shadow-glow"
      )}
      title={label}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon className={cn("h-5 w-5 transition group-hover:scale-110", featured ? "fill-white text-white" : toneClass)} />
      <span className="max-w-full text-center">{label}</span>
    </button>
  );
}

function AiMatchInsight({
  compatibility,
  profile,
  icebreaker,
  onGenerate
}: {
  compatibility: Compatibility;
  profile: ProfileCard;
  icebreaker: string | null;
  onGenerate: () => void;
}) {
  const common = profile.interests.slice(0, 3);
  const insight =
    compatibility.reasons[0] ??
    `You both like ${common.length ? humanList(common) : "thoughtful conversation"}. This match has strong conversation potential.`;

  return (
    <div className="cinematic-panel overflow-hidden rounded-[8px] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-black text-white">
            <Sparkles className="h-4 w-4 text-cyan" />
            AI Match Insight
          </div>
          <p className="mt-3 text-sm leading-6 text-slate">{insight}</p>
        </div>
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-[8px] bg-gradient-to-br from-violet via-magenta to-cyan text-xl font-black text-white shadow-glow">
          {compatibility.score}
        </div>
      </div>

      <Progress value={compatibility.score} className="mt-5" />

      <div className="mt-4 flex flex-wrap gap-2">
        {common.map((interest) => (
          <Badge key={interest} className="border-cyan/24 bg-cyan/10 text-cyan">
            {interest}
          </Badge>
        ))}
      </div>

      {icebreaker ? (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-[8px] border border-violet/25 bg-violet/12 p-3 text-sm font-semibold leading-6 text-white">
          {icebreaker}
        </motion.div>
      ) : (
        <div className="mt-4 rounded-[8px] border border-white/10 bg-white/[0.04] p-3 text-sm leading-6 text-slate">
          Generate a first message that feels personal, not copied.
        </div>
      )}

      <Button className="mt-4 w-full" variant="vibe" onClick={onGenerate}>
        <MessageCircle className="h-4 w-4" />
        Generate Icebreaker
      </Button>
    </div>
  );
}

function SafetyCard({
  activeItem,
  hideDistance,
  privacyMode,
  onBlock,
  onReport,
  onToggleDistance,
  onTogglePrivacy
}: {
  activeItem: DiscoveryProfile | null;
  hideDistance: boolean;
  privacyMode: boolean;
  onBlock: () => void;
  onReport: () => void;
  onToggleDistance: () => void;
  onTogglePrivacy: () => void;
}) {
  return (
    <div className="cinematic-panel rounded-[8px] p-5">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-[8px] bg-emerald/12 text-emerald">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <div className="text-sm font-black text-white">Your safety comes first</div>
          <p className="mt-1 text-xs leading-5 text-slate">Verified profiles, report tools, and privacy controls help keep Vibe respectful.</p>
        </div>
      </div>

      <div className="mt-4 grid gap-2">
        {safetyFeatures.map(([label, Icon]) => (
          <div key={label} className="flex items-center gap-2 rounded-[8px] border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate">
            <Icon className="h-4 w-4 text-cyan" />
            {label}
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant={privacyMode ? "vibe" : "glass"} size="sm" onClick={onTogglePrivacy}>
          <Shield className="h-4 w-4" />
          Privacy mode
        </Button>
        <Button variant={hideDistance ? "vibe" : "glass"} size="sm" onClick={onToggleDistance}>
          <MapPin className="h-4 w-4" />
          Hide distance
        </Button>
        <Button variant="glass" size="sm" disabled={!activeItem} onClick={onReport}>
          <Flag className="h-4 w-4 text-amber" />
          Report
        </Button>
        <Button variant="danger" size="sm" disabled={!activeItem} onClick={onBlock}>
          <X className="h-4 w-4" />
          Block
        </Button>
      </div>
    </div>
  );
}

function QueuePanel({
  activeProfileId,
  items,
  source,
  onSelect
}: {
  activeProfileId: string | null;
  items: DiscoveryProfile[];
  source: "live" | "demo";
  onSelect: (id: string) => void;
}) {
  return (
    <div className="cinematic-panel rounded-[8px] p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="text-sm font-black text-white">AI match queue</div>
          <div className="text-xs text-slate">{source === "demo" ? "Premium demo profiles until live users exist" : "Ranked from live profile data"}</div>
        </div>
        <Zap className="h-5 w-5 text-amber" />
      </div>
      <div className="space-y-3">
        {items.slice(0, 5).map((item) => {
          const active = item.profile.id === activeProfileId;
          return (
            <button
              key={item.profile.id}
              className={cn(
                "flex w-full items-center gap-3 rounded-[8px] border p-2 text-left transition hover:bg-white/[0.08]",
                active ? "border-cyan/30 bg-cyan/10" : "border-white/10 bg-white/[0.04]"
              )}
              onClick={() => onSelect(item.profile.id)}
            >
              <ProfileAvatar profile={item.profile} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-white">{item.profile.displayName}</span>
                <span className="block truncate text-xs text-slate">{item.compatibility.label}</span>
              </span>
              <span className="rounded-[8px] bg-gradient-to-r from-violet via-magenta to-cyan px-2 py-1 text-xs font-black text-white">{item.compatibility.score}</span>
            </button>
          );
        })}
        {!items.length ? <p className="rounded-[8px] border border-white/10 bg-white/[0.04] p-3 text-sm leading-6 text-slate">No queue items yet. Reset filters or invite friends to wake up discovery.</p> : null}
      </div>
    </div>
  );
}

function ChemistryBrief({ filterCount, profileCount, rewindCount }: { profileCount: number; filterCount: number; rewindCount: number }) {
  return (
    <div className="cinematic-panel rounded-[8px] p-5">
      <div className="mb-4 flex items-center gap-2 text-sm font-black text-white">
        <Sparkles className="h-4 w-4 text-cyan" />
        Live chemistry brief
      </div>
      <div className="grid grid-cols-3 gap-3 text-center">
        {[
          [String(profileCount), "profiles"],
          [String(filterCount), "filters"],
          [String(rewindCount), "rewinds"]
        ].map(([value, label]) => (
          <div key={label} className="rounded-[8px] border border-white/10 bg-white/[0.05] p-3">
            <div className="text-xl font-black text-white">{value}</div>
            <div className="mt-1 text-[11px] text-slate">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({
  onCompleteProfile,
  onInvite,
  onReset
}: {
  onCompleteProfile: () => void;
  onInvite: () => void;
  onReset: () => void;
}) {
  return (
    <div className="cinematic-panel grid min-h-[calc(100svh-260px)] place-items-center rounded-[8px] p-6 text-center sm:min-h-[640px]">
      <div className="mx-auto max-w-md">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-[8px] bg-gradient-to-br from-violet via-magenta to-cyan text-white shadow-glow">
          <Sparkles className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-3xl font-black text-white">No new vibes found yet</h2>
        <p className="mt-3 text-sm leading-6 text-slate">Complete your profile or widen your filters to discover better matches.</p>
        <div className="mt-5 grid gap-2 sm:grid-cols-3">
          <Button variant="vibe" onClick={onCompleteProfile}>
            <Check className="h-4 w-4" />
            Complete Profile
          </Button>
          <Button variant="glass" onClick={onReset}>
            <RotateCcw className="h-4 w-4" />
            Reset Filters
          </Button>
          <Button variant="glass" onClick={onInvite}>
            <UserPlus className="h-4 w-4" />
            Invite Friends
          </Button>
        </div>
        <div className="mt-5 rounded-[8px] border border-cyan/20 bg-cyan/10 p-4 text-left text-sm leading-6 text-white">
          <span className="font-black text-cyan">AI note: </span>
          AI compatibility improves when your profile has photos, interests, bio prompts, and location.
        </div>
      </div>
    </div>
  );
}

function CompatibilityEmpty() {
  return (
    <div className="cinematic-panel rounded-[8px] p-5">
      <div className="text-sm font-black text-white">AI Match Insight</div>
      <p className="mt-2 text-sm leading-6 text-slate">Live scores appear when database-backed profiles or demo vibes match your filters.</p>
    </div>
  );
}

function ProfilePreview({
  compatibility,
  onBlock,
  onClose,
  onReport,
  profile
}: {
  compatibility: Compatibility;
  onBlock: () => void;
  onClose: () => void;
  onReport: () => void;
  profile: ProfileCard;
}) {
  return (
    <div className="fixed inset-0 z-[80] grid place-items-end bg-black/66 p-3 backdrop-blur-sm sm:place-items-center sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="cinematic-panel max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-[8px] p-4 sm:p-5"
        role="dialog"
        aria-modal="true"
      >
        <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
          <div className="relative h-56 overflow-hidden rounded-[8px] sm:h-full">
            <ProfileVisual profile={profile} compact />
          </div>
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-2xl font-black text-white">
                  {profile.displayName}
                  {profile.age ? `, ${profile.age}` : ""}
                </h3>
                <p className="mt-1 text-sm text-slate">{profile.education ?? profile.city ?? "Somewhere interesting"}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="mt-3 inline-flex rounded-[8px] bg-gradient-to-r from-violet via-magenta to-cyan px-3 py-2 text-sm font-black text-white">{compatibility.score}% Vibe Match</div>
            <p className="mt-4 text-sm leading-6 text-white/82">{profile.bio}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.traits.concat(profile.interests).slice(0, 8).map((item) => (
                <Badge key={item}>{item}</Badge>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Button variant="glass" onClick={onReport}>
                <Flag className="h-4 w-4 text-amber" />
                Report profile
              </Button>
              <Button variant="danger" onClick={onBlock}>
                <X className="h-4 w-4" />
                Block profile
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function ProfileVisual({ compact = false, profile }: { compact?: boolean; profile: ProfileCard }) {
  if (profile.primaryPhoto) {
    return <img className="absolute inset-0 h-full w-full object-cover" src={profile.primaryPhoto} alt={`${profile.displayName} profile`} />;
  }

  const colors = getAccent(profile.id);
  return (
    <div className="absolute inset-0 grid place-items-center overflow-hidden" style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]} 52%, ${colors[2]})` }}>
      <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.16),transparent_32%,rgba(0,0,0,0.25)_70%)]" />
      <div className={cn("relative grid place-items-center rounded-[8px] border border-white/20 bg-white/12 font-black text-white shadow-card backdrop-blur-xl", compact ? "h-24 w-24 text-4xl" : "h-32 w-32 text-5xl")}>
        {getInitials(profile.displayName)}
      </div>
      <div className="absolute bottom-6 flex items-center gap-2 rounded-[8px] border border-white/16 bg-black/24 px-3 py-2 text-xs font-bold text-white backdrop-blur-xl">
        <Camera className="h-4 w-4 text-cyan" />
        Profile image preview
      </div>
    </div>
  );
}

function ProfileAvatar({ profile }: { profile: ProfileCard }) {
  if (profile.primaryPhoto) {
    return <img className="h-12 w-12 rounded-[8px] object-cover" src={profile.primaryPhoto} alt="" />;
  }

  const colors = getAccent(profile.id);
  return (
    <span className="grid h-12 w-12 place-items-center rounded-[8px] text-sm font-black text-white" style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]}, ${colors[2]})` }}>
      {getInitials(profile.displayName)}
    </span>
  );
}

function formatActivity(value: string) {
  if (!isActiveRecently(value)) return "Active this week";
  return "Active recently";
}

function isActiveRecently(value: string) {
  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return true;
  return Date.now() - timestamp < 1000 * 60 * 60 * 72;
}

function humanList(items: string[]) {
  if (items.length <= 1) return items[0] ?? "thoughtful conversation";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function isDemoProfile(id: string) {
  return id.startsWith("demo-");
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getAccent(id: string) {
  const palettes = [
    ["#7C3AED", "#EC4899", "#22D3EE"],
    ["#111827", "#7C3AED", "#EC4899"],
    ["#0F172A", "#22D3EE", "#10B981"],
    ["#312E81", "#EC4899", "#F59E0B"],
    ["#082F49", "#7C3AED", "#22D3EE"]
  ];
  const index = Math.abs([...id].reduce((total, letter) => total + letter.charCodeAt(0), 0)) % palettes.length;
  return palettes[index];
}
