import { EventsBoard } from "@/components/vibe/events-board";
import { SectionHeading } from "@/components/vibe/section-heading";

export default function CommunitiesPage() {
  return (
    <>
      <SectionHeading
        eyebrow="Communities"
        title="Shared worlds before one-on-one pressure."
        description="Create or join interest circles, group chats, and hosted gatherings that make first messages easier and safer."
      />
      <EventsBoard />
    </>
  );
}
