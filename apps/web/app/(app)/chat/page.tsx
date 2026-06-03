import { ChatConsole } from "@/components/vibe/chat-console";
import { SectionHeading } from "@/components/vibe/section-heading";

export default function ChatPage() {
  return (
    <>
      <SectionHeading
        eyebrow="Real-time chat"
        title="Conversations that keep their pulse."
        description="Instant messaging, typing indicators, receipts, reactions, voice notes, images, unmatch controls, and an AI assistant that spots dry patches."
      />
      <ChatConsole />
    </>
  );
}
