import { ProfileStudio } from "@/components/vibe/profile-studio";
import { SectionHeading } from "@/components/vibe/section-heading";

export default function ProfilePage() {
  return (
    <>
      <SectionHeading
        eyebrow="Profile"
        title="Your signal layer."
        description="Photos, bio, traits, interests, education, profession, social links, verification, and completion scoring in one editable studio."
      />
      <ProfileStudio />
    </>
  );
}
