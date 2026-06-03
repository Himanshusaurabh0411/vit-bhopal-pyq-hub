import { AdminDashboard } from "@/components/vibe/admin-dashboard";
import { SectionHeading } from "@/components/vibe/section-heading";

export default function AdminPage() {
  return (
    <>
      <SectionHeading
        eyebrow="Admin"
        title="Operate Vibe like a real platform."
        description="User management, analytics, reports moderation, community oversight, and content safety queues for admins and moderators."
      />
      <AdminDashboard />
    </>
  );
}
