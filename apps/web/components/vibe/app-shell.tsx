"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  Compass,
  Flame,
  HeartHandshake,
  LayoutDashboard,
  MessageCircle,
  Radio,
  Shield,
  Sparkles,
  UserRound
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/browser";
import type { ProfileCard } from "@/lib/mvp/types";
import { ProfileStrengthWidget } from "@/components/vibe/profile-strength-widget";
import { loadVibeState, subscribeVibeState } from "@/lib/mvp/demo-state";

const navItems = [
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/matches", label: "Matches", icon: HeartHandshake },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/feed", label: "Feed", icon: Radio },
  { href: "/events", label: "Events", icon: CalendarDays },
  { href: "/communities", label: "Circles", icon: Flame },
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/safety", label: "Safety", icon: Shield },
  { href: "/rewards", label: "Rewards", icon: Sparkles },
  { href: "/admin", label: "Admin", icon: LayoutDashboard }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [profile, setProfile] = useState<ProfileCard | null>(null);

  useEffect(() => {
    const applyProfile = (nextProfile: ProfileCard | null) => {
      setProfile(nextProfile);
      if (nextProfile && !nextProfile.onboardingCompleted && pathname !== "/onboarding") {
        window.location.href = "/onboarding";
      }
    };

    const syncLocal = () => applyProfile(loadVibeState().profile);
    const unsubscribe = subscribeVibeState(syncLocal);

    fetch("/api/me")
      .then((response) => response.json())
      .then((payload) => {
        const nextProfile = payload.data?.profile ?? null;
        applyProfile(nextProfile ?? loadVibeState().profile);
      })
      .catch(syncLocal);

    return unsubscribe;
  }, [pathname]);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/auth/sign-in";
  }

  return (
    <div className="min-h-screen overflow-x-hidden pb-24 lg:pb-0">
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-[264px] border-r border-white/10 bg-ink/82 p-4 backdrop-blur-2xl lg:block">
        <Link href="/discover" className="mb-6 flex items-center gap-3 px-2">
          <span className="grid h-11 w-11 place-items-center rounded-[8px] bg-gradient-to-br from-violet via-magenta to-cyan text-xl font-black text-white shadow-glow">V</span>
          <span>
            <span className="block text-lg font-black">Vibe</span>
            <span className="block text-xs text-slate">Social discovery OS</span>
          </span>
        </Link>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex h-11 items-center gap-3 rounded-[8px] px-3 text-sm font-semibold text-white/58 transition",
                  active && "bg-gradient-to-r from-violet via-magenta to-cyan text-white shadow-glow",
                  !active && "hover:bg-white/8 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <ProfileStrengthWidget profile={profile} compact onImprove={() => (window.location.href = "/profile")} />
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/78 px-4 py-3 backdrop-blur-2xl lg:ml-[264px]">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/discover" className="flex items-center gap-2 font-black lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-[8px] bg-gradient-to-br from-violet via-magenta to-cyan text-white">V</span>
            Vibe
          </Link>
          <div className="hidden text-sm text-slate lg:block">Live compatibility, community, safety, and conversation intelligence</div>
          <div className="flex items-center gap-2">
            <div className="hidden rounded-[8px] border border-cyan/24 bg-cyan/10 px-3 py-2 text-xs font-bold text-cyan sm:block">
              {profile?.displayName ?? "Live session"}
            </div>
            <Button size="sm" variant="glass" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:ml-[264px] lg:px-8">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 grid grid-cols-5 border-t border-white/10 bg-ink/90 px-2 py-2 backdrop-blur-2xl lg:hidden">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} className={cn("grid min-h-12 place-items-center gap-1 rounded-[8px] py-2 text-[11px] text-slate", active && "bg-gradient-to-r from-violet via-magenta to-cyan text-white")}>
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
