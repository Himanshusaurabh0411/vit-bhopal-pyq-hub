"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Loader2, MessageCircle, ShieldAlert, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { MatchSummary } from "@/lib/mvp/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export function MatchesBoard() {
  const router = useRouter();
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadMatches() {
    setLoading(true);
    const response = await fetch("/api/matches");
    const payload = await response.json();
    if (!response.ok) {
      toast.error(payload.error ?? "Could not load matches");
    } else {
      setMatches(payload.data);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadMatches();
  }, []);

  async function report(targetId: string) {
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetId, reason: "profile_review", details: "Reported from matches board" })
    });
    const payload = await response.json();
    response.ok ? toast.success("Report sent to moderation") : toast.error(payload.error ?? "Report failed");
  }

  if (loading) {
    return (
      <div className="grid min-h-80 place-items-center rounded-[8px] border border-white/12 bg-white/[0.04]">
        <Loader2 className="h-8 w-8 animate-spin text-mint" />
      </div>
    );
  }

  if (!matches.length) {
    return (
      <div className="rounded-[8px] border border-white/12 bg-white/[0.05] p-8 text-center">
        <Sparkles className="mx-auto h-8 w-8 text-saffron" />
        <h2 className="mt-4 text-2xl font-black">No active matches yet.</h2>
        <p className="mt-2 text-sm text-white/55">Mutual likes and superlikes will create match rows here.</p>
        <Button className="mt-5" variant="vibe" onClick={() => router.push("/discover")}>
          Go discover
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {matches.map((match) => (
        <article key={match.id} className="overflow-hidden rounded-[8px] border border-white/12 bg-white/[0.055]">
          <div className="relative h-64">
            {match.profile.primaryPhoto ? <img className="h-full w-full object-cover" src={match.profile.primaryPhoto} alt="" /> : null}
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black">{match.profile.displayName}</h2>
                  {match.profile.verified ? <BadgeCheck className="h-5 w-5 text-mint" /> : null}
                </div>
                <p className="text-sm text-white/70">
                  {match.profile.city ?? "Unknown"} · {match.profile.profession ?? "Vibe member"}
                </p>
              </div>
              <div className="rounded-[8px] bg-white px-3 py-2 text-lg font-black text-ink">{match.compatibilityScore}</div>
            </div>
          </div>
          <div className="p-4">
            <Progress value={match.compatibilityScore} />
            <div className="mt-4 flex flex-wrap gap-2">
              {match.profile.interests.slice(0, 4).map((interest) => (
                <Badge key={interest}>{interest}</Badge>
              ))}
            </div>
            <p className="mt-4 text-sm leading-6 text-white/60">
              {match.lastMessage?.body ?? "No messages yet. Send a specific opener from chat."}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="glass" onClick={() => report(match.profile.id)}>
                <ShieldAlert className="h-4 w-4 text-saffron" />
                Report
              </Button>
              <Button variant="vibe" onClick={() => router.push(`/chat?match=${match.id}`)}>
                <MessageCircle className="h-4 w-4" />
                Chat
              </Button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
