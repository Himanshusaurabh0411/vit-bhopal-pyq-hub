"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, Flame, Gift, Loader2, MessageCircle, Sparkles, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const icons = { profile: BadgeCheck, swipes: Sparkles, matches: MessageCircle };

type RewardSummary = {
  profileScore: number;
  matchStreak: number;
  swipeCount: number;
  totalPoints: number;
  achievements: Array<{ id: string; title: string; description: string; progress: number }>;
};

export function RewardsDashboard() {
  const [summary, setSummary] = useState<RewardSummary | null>(null);

  async function load() {
    const response = await fetch("/api/rewards");
    const payload = await response.json();
    response.ok ? setSummary(payload.data) : toast.error(payload.error ?? "Rewards failed");
  }

  useEffect(() => {
    load();
  }, []);

  async function claim() {
    const response = await fetch("/api/rewards", { method: "POST" });
    const payload = await response.json();
    response.ok ? toast.success("Daily reward claimed") : toast.error(payload.error ?? "Claim failed");
    if (response.ok) setSummary(payload.data);
  }

  if (!summary) {
    return (
      <div className="grid min-h-80 place-items-center rounded-[8px] border border-white/12 bg-white/[0.04]">
        <Loader2 className="h-8 w-8 animate-spin text-mint" />
      </div>
    );
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
      <aside className="glass rounded-[8px] p-5">
        <div className="grid h-24 w-24 place-items-center rounded-[8px] bg-white text-4xl font-black text-ink">{summary.profileScore}</div>
        <h2 className="mt-5 text-3xl font-black">Profile score</h2>
        <p className="mt-2 text-sm leading-6 text-white/55">Rewards are generated from real profile, swipe, match, and daily engagement rows.</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-[8px] border border-white/10 bg-white/[0.04] p-3">
            <Flame className="h-5 w-5 text-coral" />
            <div className="mt-3 text-2xl font-black">{summary.matchStreak}</div>
            <div className="text-xs text-white/45">matches</div>
          </div>
          <div className="rounded-[8px] border border-white/10 bg-white/[0.04] p-3">
            <Gift className="h-5 w-5 text-saffron" />
            <div className="mt-3 text-2xl font-black">{summary.totalPoints}</div>
            <div className="text-xs text-white/45">points</div>
          </div>
        </div>
        <Button className="mt-5 w-full" variant="vibe" onClick={claim}>
          Claim reward
        </Button>
      </aside>

      <section className="grid gap-4 md:grid-cols-2">
        {summary.achievements.map((achievement) => {
          const Icon = icons[achievement.id as keyof typeof icons] ?? Trophy;
          return (
            <article key={achievement.id} className="rounded-[8px] border border-white/12 bg-white/[0.05] p-5">
              <div className="mb-5 flex items-start justify-between">
                <div className="grid h-12 w-12 place-items-center rounded-[8px] bg-white/10">
                  <Icon className="h-5 w-5 text-mint" />
                </div>
                <Badge>{Math.round(achievement.progress)}%</Badge>
              </div>
              <h2 className="text-xl font-black">{achievement.title}</h2>
              <p className="mt-2 text-sm leading-6 text-white/55">{achievement.description}</p>
              <Progress value={achievement.progress} className="mt-5" />
            </article>
          );
        })}
      </section>
    </div>
  );
}
