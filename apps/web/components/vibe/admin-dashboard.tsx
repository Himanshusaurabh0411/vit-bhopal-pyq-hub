"use client";

import { useEffect, useState } from "react";
import { AreaChart, BadgeAlert, Loader2, ShieldCheck, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatCompactNumber } from "@/lib/utils";

type AdminPayload = {
  analytics: {
    total_users: number;
    onboarded_users: number;
    verified_users: number;
    total_swipes: number;
    total_matches: number;
    active_matches: number;
    total_messages: number;
    open_reports: number;
    blocked_pairs: number;
  };
  reports: Array<{ id: string; target_id: string; reason: string; status: string; created_at: string }>;
  users: Array<{ id: string; display_name: string; city: string | null; completion: number; verification_status: string; onboarding_completed: boolean }>;
};

export function AdminDashboard() {
  const [payload, setPayload] = useState<AdminPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const response = await fetch("/api/admin/analytics");
    const result = await response.json();
    if (!response.ok) {
      setError(result.error ?? "Admin access failed");
      return;
    }
    setPayload(result.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateReport(reportId: string, status: "reviewing" | "resolved" | "dismissed") {
    const response = await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportId, status })
    });
    const result = await response.json();
    response.ok ? toast.success(`Report ${status}`) : toast.error(result.error ?? "Report update failed");
    await load();
  }

  async function verifyUser(userId: string) {
    const response = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, verificationStatus: "verified" })
    });
    const result = await response.json();
    response.ok ? toast.success("User verified") : toast.error(result.error ?? "Verification failed");
    await load();
  }

  if (error) {
    return (
      <div className="rounded-[8px] border border-saffron/24 bg-saffron/8 p-6">
        <div className="font-black text-saffron">Admin permissions required</div>
        <p className="mt-2 text-sm text-white/58">{error}. Set `profiles.is_admin = true` for your account in Supabase.</p>
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="grid min-h-80 place-items-center rounded-[8px] border border-white/12 bg-white/[0.04]">
        <Loader2 className="h-8 w-8 animate-spin text-mint" />
      </div>
    );
  }

  const metrics = [
    { label: "Total users", value: payload.analytics.total_users ?? 0, delta: `${payload.analytics.onboarded_users ?? 0} onboarded`, icon: UsersRound },
    { label: "Matches", value: payload.analytics.total_matches ?? 0, delta: `${payload.analytics.active_matches ?? 0} active`, icon: AreaChart },
    { label: "Open reports", value: payload.analytics.open_reports ?? 0, delta: "moderation", icon: BadgeAlert },
    { label: "Messages", value: payload.analytics.total_messages ?? 0, delta: "realtime", icon: ShieldCheck }
  ];

  const verifiedRatio = payload.analytics.total_users ? Math.round(((payload.analytics.verified_users ?? 0) / payload.analytics.total_users) * 100) : 0;
  const matchRatio = payload.analytics.total_swipes ? Math.round(((payload.analytics.total_matches ?? 0) / payload.analytics.total_swipes) * 100) : 0;

  return (
    <div className="space-y-5">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="rounded-[8px] border border-white/12 bg-white/[0.05] p-5">
              <div className="flex items-center justify-between">
                <Icon className="h-5 w-5 text-mint" />
                <Badge className="border-mint/30 bg-mint/10 text-mint">{metric.delta}</Badge>
              </div>
              <div className="mt-5 text-3xl font-black">{formatCompactNumber(metric.value)}</div>
              <div className="mt-1 text-sm text-white/50">{metric.label}</div>
            </div>
          );
        })}
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="rounded-[8px] border border-white/12 bg-white/[0.05] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="font-black">Moderation queue</div>
              <div className="text-xs text-white/45">Reports and content safety from the database</div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-separate border-spacing-y-2 text-left text-sm">
              <thead className="text-xs uppercase text-white/38">
                <tr>
                  <th className="px-3 py-2">Report</th>
                  <th className="px-3 py-2">Reason</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {payload.reports.map((report) => (
                  <tr key={report.id} className="bg-white/[0.04]">
                    <td className="rounded-l-[8px] px-3 py-3 font-bold">{report.id.slice(0, 8)}</td>
                    <td className="px-3 py-3 text-white/60">{report.reason}</td>
                    <td className="px-3 py-3"><Badge>{report.status}</Badge></td>
                    <td className="rounded-r-[8px] px-3 py-3">
                      <div className="flex gap-2">
                        <Button variant="glass" size="sm" onClick={() => updateReport(report.id, "reviewing")}>Review</Button>
                        <Button variant="vibe" size="sm" onClick={() => updateReport(report.id, "resolved")}>Resolve</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="glass rounded-[8px] p-5">
          <div className="mb-4 font-black">Platform health</div>
          {[
            ["Verified profiles", verifiedRatio],
            ["Match conversion", matchRatio],
            ["Onboarding completion", payload.analytics.total_users ? Math.round((payload.analytics.onboarded_users / payload.analytics.total_users) * 100) : 0],
            ["Open report pressure", Math.min(100, payload.analytics.open_reports * 10)]
          ].map(([label, value]) => (
            <div key={label} className="mb-4 last:mb-0">
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-white/62">{label}</span>
                <span className="font-black">{value}%</span>
              </div>
              <Progress value={Number(value)} />
            </div>
          ))}
        </aside>
      </section>

      <section className="rounded-[8px] border border-white/12 bg-white/[0.05] p-5">
        <div className="mb-4 font-black">Recent users</div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {payload.users.map((user) => (
            <div key={user.id} className="rounded-[8px] border border-white/10 bg-white/[0.04] p-3">
              <div className="font-bold">{user.display_name}</div>
              <div className="mt-1 text-xs text-white/45">{user.city ?? "Unknown"} · {user.completion}% complete</div>
              <div className="mt-3 flex items-center justify-between">
                <Badge>{user.verification_status}</Badge>
                <Button variant="glass" size="sm" onClick={() => verifyUser(user.id)}>Verify</Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
