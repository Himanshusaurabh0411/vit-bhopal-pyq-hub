import { DiscoveryWorkspace } from "@/components/vibe/discovery-card";
import { SectionHeading } from "@/components/vibe/section-heading";

export default function DiscoverPage() {
  return (
    <>
      <SectionHeading
        eyebrow="Discovery"
        title="Swipe less. Understand more."
        description="Premium motion cards, AI compatibility, rewind, super likes, and filters tuned for interests, goals, age, and recent activity."
      />
      <DiscoveryWorkspace />
    </>
  );
}
