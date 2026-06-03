import { RewardsDashboard } from "@/components/vibe/rewards-dashboard";
import { SectionHeading } from "@/components/vibe/section-heading";

export default function RewardsPage() {
  return (
    <>
      <SectionHeading
        eyebrow="Gamification"
        title="Reward the behavior that makes dating better."
        description="Profile score, match streaks, achievement badges, and daily rewards that push users toward thoughtful engagement."
      />
      <RewardsDashboard />
    </>
  );
}
