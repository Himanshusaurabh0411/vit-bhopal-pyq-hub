import { SafetyCenter } from "@/components/vibe/safety-center";
import { SectionHeading } from "@/components/vibe/section-heading";

export default function SafetyPage() {
  return (
    <>
      <SectionHeading
        eyebrow="Safety"
        title="Trust is part of the product."
        description="Report, block, fake-profile detection, AI moderation, privacy controls, and screenshot alerts represented as operational UI."
      />
      <SafetyCenter />
    </>
  );
}
