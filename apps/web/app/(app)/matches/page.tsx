import { MatchesBoard } from "@/components/vibe/matches-board";
import { SectionHeading } from "@/components/vibe/section-heading";

export default function MatchesPage() {
  return (
    <>
      <SectionHeading
        eyebrow="Matches"
        title="High-signal people first."
        description="Matches are ranked by shared interests, trait overlap, connection goals, profile completeness, and activity."
      />
      <MatchesBoard />
    </>
  );
}
