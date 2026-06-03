"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, KeyRound, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/browser";
import { siteUrl } from "@/lib/env";

type Mode = "sign-in" | "sign-up" | "forgot" | "otp";

const copy: Record<Mode, { title: string; subtitle: string; cta: string }> = {
  "sign-in": {
    title: "Welcome back to Vibe",
    subtitle: "Pick up the conversations and high-signal matches waiting for you.",
    cta: "Enter Vibe"
  },
  "sign-up": {
    title: "Create your signal",
    subtitle: "Build a richer profile around personality, interests, and real-life energy.",
    cta: "Create account"
  },
  forgot: {
    title: "Reset your access",
    subtitle: "We will send a secure reset token to your verified email.",
    cta: "Send reset link"
  },
  otp: {
    title: "Verify your email",
    subtitle: "Enter the 6-digit code sent to your inbox to unlock discovery.",
    cta: "Verify OTP"
  }
};

export function AuthScreen({ mode }: { mode: Mode }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === "sign-in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Session unlocked");
        window.location.href = "/discover";
        return;
      }

      if (mode === "sign-up") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: name },
            emailRedirectTo: `${siteUrl}/auth/callback?next=/onboarding`
          }
        });
        if (error) throw error;
        toast.success("Check your inbox to confirm your account, then finish onboarding.");
        return;
      }

      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${siteUrl}/auth/callback?next=/profile`
        });
        if (error) throw error;
        toast.success("Password reset link sent");
        return;
      }

      const { error } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: "email"
      });
      if (error) throw error;
      toast.success("Email verified");
      window.location.href = "/onboarding";
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-2.5rem)] max-w-6xl overflow-hidden rounded-[8px] border border-white/12 bg-white/[0.03] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden border-r border-white/10 p-8 lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_18%,rgba(255,106,136,0.26),transparent_20rem),radial-gradient(circle_at_80%_80%,rgba(84,230,178,0.18),transparent_24rem)]" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <Link href="/discover" className="flex items-center gap-3 text-lg font-black">
              <span className="grid h-10 w-10 place-items-center rounded-[8px] bg-white text-ink">V</span>
              Vibe
            </Link>
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-[8px] border border-white/14 bg-white/10 px-3 py-2 text-sm text-white/78">
                <Sparkles className="h-4 w-4 text-saffron" />
                Compatibility-first discovery
              </div>
              <h1 className="max-w-xl text-5xl font-black leading-[1.02] text-balance">
                The dating app for people who want context before chemistry.
              </h1>
              <div className="mt-8 grid grid-cols-3 gap-3">
                {[
                  ["92%", "profile signal"],
                  ["AI", "icebreakers"],
                  ["Live", "safety layer"]
                ].map(([value, label]) => (
                  <div key={label} className="rounded-[8px] border border-white/12 bg-white/8 p-4">
                    <div className="text-2xl font-black">{value}</div>
                    <div className="mt-1 text-xs text-white/55">{label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm text-white/62">
              <BadgeCheck className="h-4 w-4 text-mint" />
              Email, Google, OTP, JWT, and verified profile flows included.
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center p-5 sm:p-8">
          <div className="w-full max-w-md">
            <div className="mb-7 flex items-center justify-between lg:hidden">
              <Link href="/discover" className="flex items-center gap-2 text-lg font-black">
                <span className="grid h-9 w-9 place-items-center rounded-[8px] bg-white text-ink">V</span>
                Vibe
              </Link>
              <ShieldCheck className="h-5 w-5 text-mint" />
            </div>
            <div className="mb-7">
              <h2 className="text-3xl font-black">{copy[mode].title}</h2>
              <p className="mt-2 text-sm leading-6 text-white/58">{copy[mode].subtitle}</p>
            </div>

            <form className="space-y-3" onSubmit={handleSubmit}>
              {mode === "sign-up" ? (
                <label className="block">
                  <span className="mb-2 block text-xs font-semibold text-white/50">Name</span>
                  <Input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
                </label>
              ) : null}
              <label className="block">
                <span className="mb-2 block text-xs font-semibold text-white/50">Email</span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/34" />
                  <Input className="pl-9" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
                </div>
              </label>
              {mode === "sign-in" || mode === "sign-up" ? (
                <label className="block">
                  <span className="mb-2 block text-xs font-semibold text-white/50">Password</span>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/34" />
                    <Input
                      className="pl-9"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                    />
                  </div>
                </label>
              ) : null}
              {mode === "otp" ? (
                <label className="block">
                  <span className="mb-2 block text-xs font-semibold text-white/50">OTP</span>
                  <Input value={otp} onChange={(event) => setOtp(event.target.value)} inputMode="numeric" maxLength={6} />
                </label>
              ) : null}

              <Button className="w-full" variant="vibe" size="lg" type="submit" disabled={loading}>
                {copy[mode].cta}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {mode === "sign-in" ? (
              <Button
                className="mt-3 w-full"
                variant="glass"
                size="lg"
                onClick={async () => {
                  const supabase = createClient();
                  const { error } = await supabase.auth.signInWithOAuth({
                    provider: "google",
                    options: { redirectTo: `${siteUrl}/auth/callback?next=/discover` }
                  });
                  if (error) toast.error(error.message);
                }}
              >
                Continue with Google
              </Button>
            ) : null}

            <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/52">
              <Link className="hover:text-white" href="/auth/sign-in">
                Sign in
              </Link>
              <Link className="hover:text-white" href="/auth/sign-up">
                Create account
              </Link>
              <Link className="hover:text-white" href="/auth/verify-otp">
                Verify OTP
              </Link>
              <Link className="hover:text-white" href="/auth/forgot-password">
                Forgot password
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
