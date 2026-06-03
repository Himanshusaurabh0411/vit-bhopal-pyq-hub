"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const goalOptions = ["long_term", "friends", "community", "networking", "short_term"];
const traitOptions = ["Curious", "Warm", "Ambitious", "Playful", "Reflective", "Grounded", "Creative", "Direct"];
const interestOptions = ["Jazz", "Design", "Climbing", "Supper clubs", "Indie films", "Mindfulness", "Urban gardening", "Robotics", "Running", "Climate"];

export function OnboardingStudio() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [form, setForm] = useState({
    displayName: "",
    username: "",
    birthdate: "",
    gender: "",
    city: "",
    country: "",
    bio: "",
    education: "",
    profession: "",
    company: "",
    goals: ["long_term"],
    traits: ["Curious", "Warm"],
    interests: ["Jazz", "Design", "Supper clubs"],
    minAge: 22,
    maxAge: 42
  });

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleList(key: "goals" | "traits" | "interests", value: string) {
    setForm((current) => {
      const exists = current[key].includes(value);
      return {
        ...current,
        [key]: exists ? current[key].filter((item) => item !== value) : [...current[key], value]
      };
    });
  }

  async function uploadPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const data = new FormData();
    data.append("file", file);
    const response = await fetch("/api/uploads/photos", { method: "POST", body: data });
    const payload = await response.json();
    if (!response.ok) {
      toast.error(payload.error ?? "Photo upload failed");
      return;
    }
    setPhotoUrl(payload.data.url);
    toast.success("Profile photo uploaded");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Onboarding failed");
      toast.success("Your Vibe profile is live");
      router.push("/discover");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save profile");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="mb-2 text-xs font-black uppercase text-mint">Onboarding</div>
            <h1 className="text-3xl font-black sm:text-5xl">Build your real signal.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/58">
              Your profile powers discovery, compatibility, privacy, and conversation context.
            </p>
          </div>
          <Sparkles className="hidden h-8 w-8 text-saffron sm:block" />
        </div>

        <form className="grid gap-5 lg:grid-cols-[320px_1fr]" onSubmit={submit}>
          <aside className="glass rounded-[8px] p-5">
            <label className="group grid aspect-[3/4] cursor-pointer place-items-center overflow-hidden rounded-[8px] border border-dashed border-white/18 bg-white/[0.05]">
              {photoUrl ? (
                <img className="h-full w-full object-cover" src={photoUrl} alt="" />
              ) : (
                <span className="grid place-items-center gap-3 text-center text-white/55">
                  <Camera className="h-8 w-8 text-mint" />
                  Upload profile photo
                </span>
              )}
              <input className="sr-only" type="file" accept="image/*" onChange={uploadPhoto} />
            </label>
            <p className="mt-4 text-sm leading-6 text-white/52">Photos upload to Cloudinary and persist in `profile_photos`.</p>
          </aside>

          <section className="space-y-5">
            <div className="rounded-[8px] border border-white/12 bg-white/[0.05] p-5">
              <div className="mb-4 font-black">Identity</div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input required placeholder="Display name" value={form.displayName} onChange={(e) => update("displayName", e.target.value)} />
                <Input placeholder="Username" value={form.username} onChange={(e) => update("username", e.target.value.toLowerCase())} />
                <Input required type="date" value={form.birthdate} onChange={(e) => update("birthdate", e.target.value)} />
                <Input placeholder="Gender" value={form.gender} onChange={(e) => update("gender", e.target.value)} />
                <Input required placeholder="City" value={form.city} onChange={(e) => update("city", e.target.value)} />
                <Input placeholder="Country" value={form.country} onChange={(e) => update("country", e.target.value)} />
                <Input placeholder="Profession" value={form.profession} onChange={(e) => update("profession", e.target.value)} />
                <Input placeholder="Education" value={form.education} onChange={(e) => update("education", e.target.value)} />
              </div>
              <textarea
                required
                className="mt-3 min-h-28 w-full rounded-[8px] border border-white/12 bg-white/8 p-3 text-sm outline-none focus:border-mint/70"
                placeholder="Bio: what are you actually like?"
                value={form.bio}
                onChange={(e) => update("bio", e.target.value)}
              />
            </div>

            <ChoiceBlock title="Connection goals" options={goalOptions} selected={form.goals} onToggle={(value) => toggleList("goals", value)} />
            <ChoiceBlock title="Personality traits" options={traitOptions} selected={form.traits} onToggle={(value) => toggleList("traits", value)} />
            <ChoiceBlock title="Interests" options={interestOptions} selected={form.interests} onToggle={(value) => toggleList("interests", value)} />

            <div className="rounded-[8px] border border-white/12 bg-white/[0.05] p-5">
              <div className="mb-4 font-black">Discovery preferences</div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input type="number" min={18} value={form.minAge} onChange={(e) => update("minAge", Number(e.target.value))} />
                <Input type="number" min={18} value={form.maxAge} onChange={(e) => update("maxAge", Number(e.target.value))} />
              </div>
            </div>

            <Button className="w-full" variant="vibe" size="lg" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Launch profile
            </Button>
          </section>
        </form>
      </div>
    </main>
  );
}

function ChoiceBlock({
  title,
  options,
  selected,
  onToggle
}: {
  title: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="rounded-[8px] border border-white/12 bg-white/[0.05] p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="font-black">{title}</div>
        <Badge>{selected.length} selected</Badge>
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              className={`rounded-[8px] border px-3 py-2 text-sm font-bold transition ${
                active ? "border-mint/40 bg-mint/14 text-mint" : "border-white/12 bg-white/7 text-white/54 hover:text-white"
              }`}
              onClick={() => onToggle(option)}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
