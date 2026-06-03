"use client";

import { useEffect, useState } from "react";
import { Ban, BellRing, EyeOff, Flag, Loader2, Lock, ScanFace, ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { MatchSummary } from "@/lib/mvp/types";

type Privacy = {
  showAge: boolean;
  showDistance: boolean;
  showOnlineStatus: boolean;
  incognito: boolean;
  screenshotAlerts: boolean;
  allowMessageImages: boolean;
};

const labels: Record<keyof Privacy, { label: string; icon: typeof EyeOff }> = {
  incognito: { label: "Incognito discovery", icon: EyeOff },
  showOnlineStatus: { label: "Show online status", icon: BellRing },
  screenshotAlerts: { label: "Screenshot alerts", icon: ShieldAlert },
  allowMessageImages: { label: "Allow message images", icon: Lock },
  showAge: { label: "Show age", icon: ShieldCheck },
  showDistance: { label: "Show distance", icon: ScanFace }
};

export function SafetyCenter() {
  const [privacy, setPrivacy] = useState<Privacy | null>(null);
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [alerted, setAlerted] = useState(false);

  async function load() {
    const [privacyResponse, matchesResponse] = await Promise.all([fetch("/api/privacy"), fetch("/api/matches")]);
    const [privacyPayload, matchesPayload] = await Promise.all([privacyResponse.json(), matchesResponse.json()]);
    if (privacyResponse.ok) setPrivacy(privacyPayload.data);
    if (matchesResponse.ok) setMatches(matchesPayload.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function updatePrivacy(key: keyof Privacy) {
    if (!privacy) return;
    const next = { ...privacy, [key]: !privacy[key] };
    setPrivacy(next);
    const response = await fetch("/api/privacy", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [key]: next[key] })
    });
    const payload = await response.json();
    response.ok ? setPrivacy(payload.data) : toast.error(payload.error ?? "Privacy update failed");
  }

  async function report() {
    const target = matches[0]?.profile;
    if (!target) {
      toast.error("No match target available to report");
      return;
    }
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetId: target.id, reason: "safety_review", details: "Reported from safety center" })
    });
    const payload = await response.json();
    response.ok ? toast.success("Report sent") : toast.error(payload.error ?? "Report failed");
  }

  async function block() {
    const target = matches[0]?.profile;
    if (!target) {
      toast.error("No match target available to block");
      return;
    }
    const response = await fetch("/api/blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetId: target.id })
    });
    const payload = await response.json();
    response.ok ? toast.success(`${target.displayName} blocked`) : toast.error(payload.error ?? "Block failed");
    await load();
  }

  if (!privacy) {
    return (
      <div className="grid min-h-80 place-items-center rounded-[8px] border border-white/12 bg-white/[0.04]">
        <Loader2 className="h-8 w-8 animate-spin text-mint" />
      </div>
    );
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <section className="grid gap-4 md:grid-cols-2">
        {(Object.keys(labels) as Array<keyof Privacy>).map((key) => {
          const Icon = labels[key].icon;
          return (
            <div key={key} className="rounded-[8px] border border-white/12 bg-white/[0.05] p-5">
              <div className="mb-4 flex items-center justify-between">
                <Icon className="h-5 w-5 text-mint" />
                <button className="relative h-7 w-12 rounded-full bg-white/12 p-1" aria-label={labels[key].label} onClick={() => updatePrivacy(key)}>
                  <span className={`block h-5 w-5 rounded-full transition ${privacy[key] ? "translate-x-5 bg-mint" : "bg-white/40"}`} />
                </button>
              </div>
              <div className="font-black">{labels[key].label}</div>
              <p className="mt-2 text-sm leading-6 text-white/54">Stored in `privacy_settings` and enforced by discovery and messaging APIs.</p>
            </div>
          );
        })}
      </section>

      <aside className="space-y-4">
        <div className="glass rounded-[8px] p-5">
          <div className="mb-4 flex items-center gap-2 font-black">
            <ScanFace className="h-5 w-5 text-mint" />
            AI trust scan
          </div>
          <div className="space-y-3">
            {[
              ["Open match targets", String(matches.length), "live"],
              ["Screenshot alerts", privacy.screenshotAlerts ? "on" : "off", "stored"],
              ["Incognito mode", privacy.incognito ? "on" : "off", "enforced"]
            ].map(([label, value, state]) => (
              <div key={label} className="flex items-center justify-between rounded-[8px] border border-white/10 bg-white/[0.04] p-3">
                <span className="text-sm text-white/64">{label}</span>
                <Badge className="border-mint/30 bg-mint/10 text-mint">
                  {value} · {state}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[8px] border border-coral/28 bg-coral/8 p-5">
          <div className="mb-3 flex items-center gap-2 font-black text-coral">
            <Flag className="h-5 w-5" />
            Fast actions
          </div>
          <div className="grid gap-2">
            <Button variant="danger" onClick={report}>
              <Flag className="h-4 w-4" />
              Report first match
            </Button>
            <Button variant="glass" onClick={block}>
              <Ban className="h-4 w-4" />
              Block first match
            </Button>
            <Button
              variant="glass"
              onClick={() => {
                setAlerted(true);
                toast.success("Screenshot alert simulated");
              }}
            >
              <ShieldCheck className="h-4 w-4 text-saffron" />
              Simulate screenshot alert
            </Button>
          </div>
          {alerted ? <div className="mt-3 rounded-[8px] border border-saffron/30 bg-saffron/10 p-3 text-sm text-saffron">Screenshot alert saved as UI event simulation.</div> : null}
        </div>
      </aside>
    </div>
  );
}
