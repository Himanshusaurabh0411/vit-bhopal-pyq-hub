"use client";

import { FormEvent, useEffect, useState } from "react";
import { Bookmark, Heart, Loader2, MessageCircle, Send, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCompactNumber } from "@/lib/utils";

type Post = {
  id: string;
  text: string;
  imageUrl: string | null;
  createdAt: string;
  author: { displayName: string; photo: string | null; verified: boolean } | null;
  likes: number;
  comments: number;
  saved: boolean;
};

export function FeedBoard() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const response = await fetch("/api/feed");
    const payload = await response.json();
    response.ok ? setPosts(payload.data) : toast.error(payload.error ?? "Could not load feed");
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function createPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/feed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: draft })
    });
    const payload = await response.json();
    if (!response.ok) {
      toast.error(payload.error ?? "Post failed");
      return;
    }
    setDraft("");
    toast.success("Posted to feed");
    await load();
  }

  async function action(postId: string, kind: "like" | "save") {
    const response = await fetch(`/api/feed/${postId}/${kind}`, { method: "POST" });
    const payload = await response.json();
    response.ok ? toast.success(kind === "like" ? "Liked" : "Saved") : toast.error(payload.error ?? "Action failed");
    await load();
  }

  if (loading) {
    return (
      <div className="grid min-h-80 place-items-center rounded-[8px] border border-white/12 bg-white/[0.04]">
        <Loader2 className="h-8 w-8 animate-spin text-mint" />
      </div>
    );
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="space-y-4">
        <form className="rounded-[8px] border border-white/12 bg-white/[0.05] p-4" onSubmit={createPost}>
          <div className="flex gap-2">
            <Input required placeholder="Share a thought, photo prompt, or date idea..." value={draft} onChange={(event) => setDraft(event.target.value)} />
            <Button variant="vibe" size="icon">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>

        {posts.length ? (
          posts.map((post) => (
            <article key={post.id} className="overflow-hidden rounded-[8px] border border-white/12 bg-white/[0.05]">
              {post.imageUrl ? <img className="h-72 w-full object-cover" src={post.imageUrl} alt="" /> : null}
              <div className="p-4">
                <div className="flex items-center gap-3">
                  {post.author?.photo ? <img className="h-11 w-11 rounded-[8px] object-cover" src={post.author.photo} alt="" /> : <div className="h-11 w-11 rounded-[8px] bg-white/10" />}
                  <div>
                    <div className="font-black">{post.author?.displayName ?? "Vibe member"}</div>
                    <div className="text-xs text-white/45">database post · {new Date(post.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <p className="mt-4 text-lg font-semibold leading-7">{post.text}</p>
                <div className="mt-4 flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => action(post.id, "like")}>
                    <Heart className="h-4 w-4 text-coral" />
                    {formatCompactNumber(post.likes)}
                  </Button>
                  <Button variant="ghost" size="sm">
                    <MessageCircle className="h-4 w-4 text-mint" />
                    {post.comments}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => action(post.id, "save")}>
                    <Bookmark className="h-4 w-4 text-saffron" />
                    {post.saved ? "Saved" : "Save"}
                  </Button>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-[8px] border border-white/12 bg-white/[0.05] p-8 text-center text-white/58">No posts yet. Create the first live feed post.</div>
        )}
      </section>
      <aside className="space-y-4">
        <div className="glass rounded-[8px] p-5">
          <div className="mb-4 flex items-center gap-2 font-black">
            <TrendingUp className="h-4 w-4 text-saffron" />
            Trending now
          </div>
          <div className="space-y-3">
            {posts.slice(0, 5).map((post) => (
              <div key={post.id} className="rounded-[8px] border border-white/10 bg-white/[0.04] p-3">
                <div className="truncate text-sm font-bold">{post.text}</div>
                <div className="mt-1 text-xs text-white/45">{post.likes + post.comments} engagement signals</div>
              </div>
            ))}
            {!posts.length ? <Badge>Live feed ready</Badge> : null}
          </div>
        </div>
      </aside>
    </div>
  );
}
