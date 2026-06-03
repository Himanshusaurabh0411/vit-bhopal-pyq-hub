import { FeedBoard } from "@/components/vibe/feed-board";
import { SectionHeading } from "@/components/vibe/section-heading";

export default function FeedPage() {
  return (
    <>
      <SectionHeading
        eyebrow="Social feed"
        title="A feed that creates context."
        description="Posts, photos, thoughts, saves, comments, trending prompts, and content organized around shared interests instead of pure attention."
      />
      <FeedBoard />
    </>
  );
}
