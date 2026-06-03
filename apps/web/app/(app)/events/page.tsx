import { EventsBoard } from "@/components/vibe/events-board";
import { SectionHeading } from "@/components/vibe/section-heading";

export default function EventsPage() {
  return (
    <>
      <SectionHeading
        eyebrow="Events"
        title="Turn matches into real-world momentum."
        description="Host events, RSVP, see community context, and use event affinity to lift compatible people into each other's orbit."
      />
      <EventsBoard />
    </>
  );
}
