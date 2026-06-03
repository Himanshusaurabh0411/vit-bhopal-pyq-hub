"use client";

import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, Loader2, Mic, MoreHorizontal, Send, Smile, Sparkles, ThumbsUp, UserMinus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/browser";
import type { ChatMessage, MatchSummary } from "@/lib/mvp/types";

export function ChatConsole() {
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const active = matches.find((match) => match.id === activeId) ?? matches[0] ?? null;

  async function loadMatches() {
    setLoading(true);
    const response = await fetch("/api/matches");
    const payload = await response.json();
    if (!response.ok) {
      toast.error(payload.error ?? "Could not load chat threads");
      setMatches([]);
    } else {
      setMatches(payload.data);
      const requested = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("match") : null;
      setActiveId(requested ?? payload.data[0]?.id ?? null);
    }
    setLoading(false);
  }

  async function loadMessages(matchId: string) {
    const response = await fetch(`/api/matches/${matchId}/messages`);
    const payload = await response.json();
    if (!response.ok) {
      toast.error(payload.error ?? "Could not load messages");
      return;
    }
    setMessages(payload.data);
  }

  useEffect(() => {
    loadMatches();
  }, []);

  useEffect(() => {
    if (!active?.id) return;
    loadMessages(active.id);

    const supabase = createClient();
    const channel = supabase
      .channel(`match:${active.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages", filter: `match_id=eq.${active.id}` },
        (payload) => {
          const row = payload.new as any;
          setMessages((current) =>
            current.some((message) => message.id === row.id)
              ? current
              : [
                  ...current,
                  {
                    id: row.id,
                    matchId: row.match_id,
                    senderId: row.sender_id,
                    body: row.body,
                    imageUrl: row.image_url,
                    voiceUrl: row.voice_url,
                    kind: row.kind,
                    reactions: row.reactions ?? {},
                    readAt: row.read_at,
                    createdAt: row.created_at
                  }
                ]
          );
        }
      )
      .on("broadcast", { event: "typing" }, () => {
        setTyping(true);
        window.setTimeout(() => setTyping(false), 1800);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [active?.id]);

  const assistantHint = useMemo(() => {
    if (draft.length < 18) return "Add one concrete detail from their profile.";
    if (messages.length < 4) return "Ask for a story, not a fact.";
    return "Conversation is warm. Suggest a low-pressure next step.";
  }, [draft.length, messages.length]);

  async function sendMessage(payload?: { imageUrl?: string; voiceUrl?: string; kind?: "text" | "image" | "voice" }) {
    if (!active) return;
    const body = draft.trim();
    if (!body && !payload?.imageUrl && !payload?.voiceUrl) return;
    const response = await fetch(`/api/matches/${active.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        body: body || undefined,
        imageUrl: payload?.imageUrl,
        voiceUrl: payload?.voiceUrl,
        kind: payload?.kind ?? "text"
      })
    });
    const result = await response.json();
    if (!response.ok) {
      toast.error(result.error ?? "Message failed");
      return;
    }
    setDraft("");
  }

  async function uploadMedia(event: ChangeEvent<HTMLInputElement>, kind: "image" | "voice") {
    const file = event.target.files?.[0];
    if (!file) return;
    const data = new FormData();
    data.append("file", file);
    const response = await fetch("/api/uploads/message-media", { method: "POST", body: data });
    const payload = await response.json();
    if (!response.ok) {
      toast.error(payload.error ?? "Upload failed");
      return;
    }
    await sendMessage(kind === "image" ? { imageUrl: payload.data.url, kind: "image" } : { voiceUrl: payload.data.url, kind: "voice" });
  }

  async function unmatch() {
    if (!active) return;
    const response = await fetch(`/api/matches/${active.id}/unmatch`, { method: "POST" });
    const payload = await response.json();
    if (!response.ok) {
      toast.error(payload.error ?? "Unmatch failed");
      return;
    }
    toast.success("Match closed");
    await loadMatches();
  }

  async function react(messageId: string) {
    if (!active) return;
    await fetch(`/api/matches/${active.id}/messages`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messageId, reaction: "heart" })
    });
    setMessages((current) => current.map((message) => (message.id === messageId ? { ...message, reactions: { ...message.reactions, heart: true } } : message)));
    toast.success("Reaction added");
  }

  if (loading) {
    return (
      <div className="grid min-h-[calc(100vh-170px)] place-items-center rounded-[8px] border border-white/12 bg-white/[0.04]">
        <Loader2 className="h-8 w-8 animate-spin text-mint" />
      </div>
    );
  }

  if (!active) {
    return (
      <div className="rounded-[8px] border border-white/12 bg-white/[0.05] p-8 text-center">
        <Sparkles className="mx-auto h-8 w-8 text-saffron" />
        <h2 className="mt-4 text-2xl font-black">No active chat yet.</h2>
        <p className="mt-2 text-sm text-white/55">Mutual matches create chat threads automatically.</p>
      </div>
    );
  }

  return (
    <div className="grid min-h-[calc(100vh-170px)] overflow-hidden rounded-[8px] border border-white/12 bg-white/[0.04] lg:grid-cols-[310px_1fr_320px]">
      <aside className="border-b border-white/10 lg:border-b-0 lg:border-r">
        <div className="border-b border-white/10 p-4">
          <div className="text-sm font-black">Active matches</div>
          <div className="text-xs text-white/45">Realtime Supabase chat</div>
        </div>
        <div className="flex gap-2 overflow-x-auto p-3 lg:block lg:space-y-2">
          {matches.map((match) => (
            <button
              key={match.id}
              className={cn(
                "flex min-w-[230px] items-center gap-3 rounded-[8px] border p-3 text-left transition lg:w-full lg:min-w-0",
                active.id === match.id ? "border-mint/45 bg-mint/12" : "border-white/10 bg-white/[0.035] hover:bg-white/8"
              )}
              onClick={() => setActiveId(match.id)}
            >
              {match.profile.primaryPhoto ? <img className="h-12 w-12 rounded-[8px] object-cover" src={match.profile.primaryPhoto} alt="" /> : null}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{match.profile.displayName}</span>
                <span className="block truncate text-xs text-white/45">{match.lastMessage?.body ?? "Start the conversation"}</span>
              </span>
              <span className="h-2 w-2 rounded-full bg-mint" />
            </button>
          ))}
        </div>
      </aside>

      <section className="flex min-h-[620px] flex-col">
        <div className="flex items-center justify-between border-b border-white/10 p-4">
          <div className="flex items-center gap-3">
            {active.profile.primaryPhoto ? <img className="h-12 w-12 rounded-[8px] object-cover" src={active.profile.primaryPhoto} alt="" /> : null}
            <div>
              <div className="font-black">{active.profile.displayName}</div>
              <div className="text-xs text-mint">{typing ? "typing now" : `${active.compatibilityScore}% compatible`}</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button title="Unmatch" variant="danger" size="icon" onClick={unmatch}>
              <UserMinus className="h-4 w-4" />
            </Button>
            <Button title="More" variant="glass" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {messages.map((message) => {
            const mine = !active || message.senderId !== active.profile.id;
            return (
              <div key={message.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <button
                  className={cn("max-w-[78%] rounded-[8px] px-4 py-3 text-left text-sm leading-6", mine ? "bg-white text-ink" : "bg-white/9 text-white")}
                  onDoubleClick={() => react(message.id)}
                >
                  {message.imageUrl ? <img className="mb-3 max-h-64 rounded-[8px] object-cover" src={message.imageUrl} alt="" /> : null}
                  {message.voiceUrl ? <audio className="mb-3 max-w-full" src={message.voiceUrl} controls /> : null}
                  {message.body}
                  <div className={cn("mt-2 text-[11px]", mine ? "text-ink/48" : "text-white/36")}>
                    {new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(message.createdAt))}
                    {message.reactions?.heart ? " · liked" : ""}
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        <div className="border-t border-white/10 p-3">
          <div className="mb-2 flex items-center gap-2 overflow-x-auto">
            <Badge className="border-saffron/30 bg-saffron/10 text-saffron">
              <Sparkles className="mr-1 h-3.5 w-3.5" />
              {assistantHint}
            </Badge>
            <Badge>{messages.length < 3 ? "Dryness risk: medium" : "Dryness risk: low"}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <input ref={audioInputRef} className="hidden" type="file" accept="audio/*" onChange={(event) => uploadMedia(event, "voice")} />
            <input ref={imageInputRef} className="hidden" type="file" accept="image/*" onChange={(event) => uploadMedia(event, "image")} />
            <Button title="Voice note" variant="glass" size="icon" onClick={() => audioInputRef.current?.click()}>
              <Mic className="h-4 w-4" />
            </Button>
            <Button title="Image" variant="glass" size="icon" onClick={() => imageInputRef.current?.click()}>
              <ImagePlus className="h-4 w-4" />
            </Button>
            <Input
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                createClient().channel(`match:${active.id}`).send({ type: "broadcast", event: "typing", payload: {} });
              }}
              onKeyDown={(event) => event.key === "Enter" && sendMessage()}
            />
            <Button title="React" variant="glass" size="icon" onClick={() => messages.at(-1) && react(messages.at(-1)!.id)}>
              <Smile className="h-4 w-4" />
            </Button>
            <Button title="Send" variant="vibe" size="icon" onClick={() => sendMessage()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      <aside className="border-t border-white/10 p-4 lg:border-l lg:border-t-0">
        <div className="mb-4 text-sm font-black">Assistant</div>
        <div className="space-y-3">
          {[assistantHint, "Double-click a message to react.", "Use image or voice upload to enrich the thread."].map((item) => (
            <div key={item} className="rounded-[8px] border border-white/10 bg-white/[0.04] p-3 text-sm leading-6 text-white/66">
              {item}
            </div>
          ))}
        </div>
        <Button className="mt-4 w-full" variant="glass" onClick={() => setDraft(assistantHint)}>
          <ThumbsUp className="h-4 w-4 text-mint" />
          Use suggestion
        </Button>
      </aside>
    </div>
  );
}
