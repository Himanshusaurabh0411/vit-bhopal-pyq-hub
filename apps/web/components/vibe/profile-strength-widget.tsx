"use client";

import { BadgeCheck, Camera, CheckCircle2, Circle, MapPin, ShieldCheck, SlidersHorizontal, Sparkles, UserRound } from "lucide-react";
import type { ProfileCard } from "@/lib/mvp/types";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const taskIcons = {
  photo: Camera,
  bio: UserRound,
  interests: Sparkles,
  location: MapPin,
  verify: ShieldCheck,
  comfort: SlidersHorizontal
};

type TaskKey = keyof typeof taskIcons;

type ProfileTask = {
  key: TaskKey;
  label: string;
  done: boolean;
};

function getTasks(profile: ProfileCard | null): ProfileTask[] {
  return [
    { key: "photo", label: "Add profile photo", done: Boolean(profile?.photos.length || profile?.primaryPhoto) },
    { key: "bio", label: "Add bio", done: Boolean(profile?.bio && profile.bio.trim().length > 24) },
    { key: "interests", label: "Select interests", done: Boolean(profile && profile.interests.length >= 3) },
    { key: "location", label: "Add location", done: Boolean(profile?.city) },
    { key: "verify", label: "Verify student email", done: Boolean(profile?.verified) },
    { key: "comfort", label: "Add social comfort preferences", done: Boolean(profile && (profile.goals.length > 0 || profile.traits.length >= 3)) }
  ];
}

function getSuggestion(tasks: ProfileTask[], profile: ProfileCard | null) {
  if (profile && profile.interests.length > 0 && profile.interests.length < 3) {
    return `Add ${3 - profile.interests.length} more interest${3 - profile.interests.length === 1 ? "" : "s"} to improve your match quality.`;
  }

  const next = tasks.find((task) => !task.done);
  if (!next) return "Your profile is ready for higher quality recommendations.";
  return `${next.label} to improve compatibility signals.`;
}

export function ProfileStrengthWidget({
  profile,
  compact = false,
  onImprove
}: {
  profile: ProfileCard | null;
  compact?: boolean;
  onImprove?: () => void;
}) {
  const tasks = getTasks(profile);
  const complete = tasks.filter((task) => task.done).length;
  const calculatedProgress = Math.round((complete / tasks.length) * 100);
  const progress = Math.max(calculatedProgress, profile?.completion ?? 0);
  const suggestion = getSuggestion(tasks, profile);

  return (
    <div className={cn("cinematic-panel rounded-[8px] p-4", !compact && "p-5")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-black text-white">Profile Strength: {progress}%</div>
          <p className="mt-1 text-xs leading-5 text-slate">{suggestion}</p>
        </div>
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[8px] bg-gradient-to-br from-violet via-magenta to-cyan text-white shadow-glow">
          <BadgeCheck className="h-5 w-5" />
        </div>
      </div>

      <Progress value={progress} className="mt-4" />

      <div className={cn("mt-4 grid gap-2", compact ? "grid-cols-1" : "sm:grid-cols-2")}>
        {tasks.map((task) => {
          const Icon = taskIcons[task.key];
          return (
            <div
              key={task.key}
              className={cn(
                "flex min-h-10 items-center gap-2 rounded-[8px] border px-2.5 py-2 text-xs font-semibold transition",
                task.done ? "border-emerald/25 bg-emerald/10 text-white" : "border-white/10 bg-white/[0.04] text-slate"
              )}
            >
              {task.done ? <CheckCircle2 className="h-4 w-4 text-emerald" /> : <Circle className="h-4 w-4 text-slate" />}
              <Icon className="h-3.5 w-3.5" />
              <span>{task.label}</span>
            </div>
          );
        })}
      </div>

      {onImprove ? (
        <Button className="mt-4 w-full" variant="vibe" size="sm" onClick={onImprove}>
          Improve profile
        </Button>
      ) : null}
    </div>
  );
}
