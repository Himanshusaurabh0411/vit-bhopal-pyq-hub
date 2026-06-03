"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { BadgeCheck, Camera, Link2, Loader2, Plus, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import type { ProfileCard } from "@/lib/mvp/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

export function ProfileStudio() {
  const [profile, setProfile] = useState<ProfileCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    displayName: "",
    bio: "",
    profession: "",
    education: "",
    city: "",
    instagram: "",
    linkedin: "",
    spotify: "",
    website: ""
  });

  async function loadProfile() {
    setLoading(true);
    const response = await fetch("/api/profile");
    const payload = await response.json();
    if (!response.ok) {
      toast.error(payload.error ?? "Could not load profile");
    } else {
      setProfile(payload.data);
      setForm({
        displayName: payload.data.displayName ?? "",
        bio: payload.data.bio ?? "",
        profession: payload.data.profession ?? "",
        education: payload.data.education ?? "",
        city: payload.data.city ?? "",
        instagram: String(payload.data.socialLinks?.instagram ?? ""),
        linkedin: String(payload.data.socialLinks?.linkedin ?? ""),
        spotify: String(payload.data.socialLinks?.spotify ?? ""),
        website: String(payload.data.socialLinks?.website ?? "")
      });
    }
    setLoading(false);
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function uploadPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const data = new FormData();
    data.append("file", file);
    const response = await fetch("/api/uploads/photos", { method: "POST", body: data });
    const payload = await response.json();
    if (!response.ok) {
      toast.error(payload.error ?? "Upload failed");
      return;
    }
    toast.success("Photo uploaded");
    await loadProfile();
  }

  async function save() {
    setSaving(true);
    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName: form.displayName,
        bio: form.bio,
        profession: form.profession,
        education: form.education,
        city: form.city,
        socialLinks: {
          instagram: form.instagram,
          linkedin: form.linkedin,
          spotify: form.spotify,
          website: form.website
        }
      })
    });
    const payload = await response.json();
    response.ok ? toast.success("Profile saved") : toast.error(payload.error ?? "Save failed");
    if (response.ok) setProfile(payload.data);
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="grid min-h-96 place-items-center rounded-[8px] border border-white/12 bg-white/[0.04]">
        <Loader2 className="h-8 w-8 animate-spin text-mint" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
      <aside className="glass rounded-[8px] p-5">
        <div className="relative overflow-hidden rounded-[8px] bg-white/5">
          {profile.primaryPhoto ? <img className="h-[430px] w-full object-cover" src={profile.primaryPhoto} alt="" /> : <div className="h-[430px]" />}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex items-center gap-2">
              <h2 className="text-3xl font-black">{profile.displayName}</h2>
              {profile.verified ? <BadgeCheck className="h-5 w-5 text-mint" /> : null}
            </div>
            <p className="text-sm text-white/70">
              {profile.profession ?? "Vibe member"} · {profile.city ?? "Unknown"}
            </p>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between">
          <div>
            <div className="text-sm font-black">Profile completion</div>
            <div className="text-xs text-white/45">{profile.completion}% signal strength</div>
          </div>
          <BadgeCheck className="h-5 w-5 text-mint" />
        </div>
        <Progress value={profile.completion} className="mt-4" />
      </aside>

      <section className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-[8px] border border-white/12 bg-white/[0.05] p-5">
            <div className="mb-4 flex items-center gap-2 font-black">
              <Camera className="h-4 w-4 text-mint" />
              Photos
            </div>
            <div className="grid grid-cols-3 gap-3">
              {profile.photos.map((photo) => (
                <img key={photo} className="aspect-[3/4] rounded-[8px] object-cover" src={photo} alt="" />
              ))}
              <label className="grid aspect-[3/4] cursor-pointer place-items-center rounded-[8px] border border-dashed border-white/20 bg-white/5">
                <Plus className="h-5 w-5 text-white/50" />
                <input className="sr-only" type="file" accept="image/*" onChange={uploadPhoto} />
              </label>
            </div>
          </div>

          <div className="rounded-[8px] border border-white/12 bg-white/[0.05] p-5">
            <div className="mb-4 flex items-center gap-2 font-black">
              <ShieldCheck className="h-4 w-4 text-mint" />
              Verification
            </div>
            <div className="space-y-3">
              {["Email session", "Photo moderation", "Social graph", "Admin verification"].map((item, index) => (
                <div key={item} className="flex items-center justify-between rounded-[8px] border border-white/10 bg-white/[0.04] px-3 py-2 text-sm">
                  {item}
                  <Badge className={index === 3 && !profile.verified ? "border-saffron/30 bg-saffron/10 text-saffron" : "border-mint/30 bg-mint/10 text-mint"}>
                    {index === 3 && !profile.verified ? "pending" : "ready"}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-[8px] border border-white/12 bg-white/[0.05] p-5">
          <div className="mb-4 font-black">Profile content</div>
          <div className="grid gap-4 md:grid-cols-2">
            <Input value={form.displayName} onChange={(event) => setForm((current) => ({ ...current, displayName: event.target.value }))} />
            <Input value={form.profession} onChange={(event) => setForm((current) => ({ ...current, profession: event.target.value }))} />
            <Input value={form.education} onChange={(event) => setForm((current) => ({ ...current, education: event.target.value }))} />
            <Input value={form.city} onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))} />
          </div>
          <textarea
            className="mt-4 min-h-28 w-full rounded-[8px] border border-white/12 bg-white/8 p-3 text-sm outline-none focus:border-mint/70"
            value={form.bio}
            onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
          />
          <div className="mt-4 flex flex-wrap gap-2">
            {profile.interests.map((interest) => (
              <Badge key={interest}>{interest}</Badge>
            ))}
          </div>
        </div>

        <div className="rounded-[8px] border border-white/12 bg-white/[0.05] p-5">
          <div className="mb-4 flex items-center gap-2 font-black">
            <Link2 className="h-4 w-4 text-saffron" />
            Social links
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {(["instagram", "linkedin", "spotify", "website"] as const).map((key) => (
              <Input
                key={key}
                placeholder={key}
                value={form[key]}
                onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
              />
            ))}
          </div>
          <Button className="mt-4" variant="vibe" disabled={saving} onClick={save}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Save profile
          </Button>
        </div>
      </section>
    </div>
  );
}
