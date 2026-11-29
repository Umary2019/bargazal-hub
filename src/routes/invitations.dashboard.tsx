import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import "../features/invitations/invitations.css";
import { ProtectedRoute } from "@/components/app/protected-route";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

type InvitationRow = {
  id: string;
  slug: string | null;
  status: string;
  template_id: string | null;
  config: Record<string, unknown>;
  updated_at: string;
};

export const Route = createFileRoute("/invitations/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <ProtectedRoute>
      <CustomerDashboard />
    </ProtectedRoute>
  );
}

function CustomerDashboard() {
  const { user } = useAuth();
  const [invitations, setInvitations] = useState<InvitationRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const { data, error } = await (
        supabase as never as {
          from: (table: string) => {
            select: (columns: string) => {
              eq: (
                column: string,
                value: string,
              ) => {
                order: (
                  column: string,
                  options: unknown,
                ) => Promise<{ data: InvitationRow[] | null; error: unknown }>;
              };
            };
          };
        }
      )
        .from("invitation_invitations")
        .select("id,slug,status,template_id,config,updated_at")
        .eq("owner_id", user.id)
        .order("updated_at", { ascending: false });
      if (error) toast.error("Could not load invitations.");
      setInvitations(data || []);
      setLoading(false);
    })();
  }, [user]);

  async function copyLink(slug: string | null) {
    if (!slug) return;
    await navigator.clipboard.writeText(`${window.location.origin}/i/${slug}`);
    toast.success("Invitation link copied.");
  }

  return (
    <div className="invitations-page">
      <main className="inv-shell" style={{ padding: "32px 0 64px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 16,
            alignItems: "center",
          }}
        >
          <div>
            <p className="inv-eyebrow">Customer account</p>
            <h1>My invitations</h1>
          </div>
          <Link
            to="/invitations/editor"
            search={{ template: "midnight-gold" }}
            className="inv-button"
          >
            Create invitation
          </Link>
        </div>
        {loading ? (
          <p style={{ color: "#a9a49a", marginTop: 24 }}>Loading…</p>
        ) : invitations.length === 0 ? (
          <section className="inv-panel" style={{ marginTop: 24, textAlign: "center" }}>
            <h2>No invitations yet</h2>
            <p style={{ color: "#a9a49a" }}>
              Start by choosing a design and personalising your event.
            </p>
          </section>
        ) : (
          <div
            className="inv-grid"
            style={{ gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))" }}
          >
            {invitations.map((invitation) => (
              <article className="inv-card" key={invitation.id}>
                <div className="inv-card-body">
                  <p className="inv-eyebrow">{invitation.status}</p>
                  <h3>
                    {String(
                      (invitation.config as { groom_name?: string }).groom_name || "Untitled",
                    )}{" "}
                    &amp;{" "}
                    {String(
                      (invitation.config as { bride_name?: string }).bride_name || "invitation",
                    )}
                  </h3>
                  <p>Template: {invitation.template_id || "Not selected"}</p>
                  {invitation.status === "published" && invitation.slug && (
                    <button
                      className="inv-button"
                      type="button"
                      onClick={() => copyLink(invitation.slug)}
                    >
                      Copy invitation link
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
