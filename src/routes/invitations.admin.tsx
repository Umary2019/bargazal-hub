import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import "../features/invitations/invitations.css";
import { ProtectedRoute } from "@/components/app/protected-route";
import { supabase } from "@/integrations/supabase/client";

type Row = {
  id: string;
  owner_id: string;
  slug: string | null;
  status: string;
  template_id: string | null;
  config: unknown;
  updated_at: string;
};

type RsvpRow = {
  id: string;
  name: string;
  phone: string | null;
  attendance_status: string;
  guest_count: number;
  message: string | null;
  created_at: string;
};

export const Route = createFileRoute("/invitations/admin")({
  component: AdminPage,
});

function AdminPage() {
  return (
    <ProtectedRoute roles={["admin"]}>
      <InvitationAdmin />
    </ProtectedRoute>
  );
}

function InvitationAdmin() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvitationId, setSelectedInvitationId] = useState<string | null>(null);
  const [responses, setResponses] = useState<RsvpRow[]>([]);
  const [responsesLoading, setResponsesLoading] = useState(false);

  async function load() {
    setLoading(true);
    const { data, error } = await (
      supabase as never as {
        from: (table: string) => {
          select: (columns: string) => {
            order: (
              column: string,
              options: unknown,
            ) => Promise<{ data: Row[] | null; error: unknown }>;
          };
        };
      }
    )
      .from("invitation_invitations")
      .select("id,owner_id,slug,status,template_id,config,updated_at")
      .order("updated_at", { ascending: false });
    if (error) toast.error("Could not load invitations.");
    setRows(data || []);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function publish(row: Row) {
    const slug = row.slug || `invitation-${row.id.slice(0, 8)}`;
    const { error } = await (
      supabase as never as {
        from: (table: string) => {
          update: (values: unknown) => {
            eq: (column: string, value: string) => Promise<{ error: unknown }>;
          };
        };
      }
    )
      .from("invitation_invitations")
      .update({ status: "published", slug, published_at: new Date().toISOString() })
      .eq("id", row.id);
    if (error) toast.error("Could not publish invitation.");
    else {
      toast.success("Invitation published.");
      await load();
    }
  }

  async function archive(row: Row) {
    const { error } = await (
      supabase as never as {
        from: (table: string) => {
          update: (values: unknown) => {
            eq: (column: string, value: string) => Promise<{ error: unknown }>;
          };
        };
      }
    )
      .from("invitation_invitations")
      .update({ status: "archived" })
      .eq("id", row.id);
    if (error) toast.error("Could not archive invitation.");
    else {
      toast.success("Invitation archived.");
      await load();
    }
  }

  async function loadResponses(row: Row) {
    setSelectedInvitationId(row.id);
    setResponsesLoading(true);
    const { data, error } = await (
      supabase as never as {
        from: (table: string) => {
          select: (columns: string) => {
            eq: (column: string, value: string) => {
              order: (
                column: string,
                options: unknown,
              ) => Promise<{ data: RsvpRow[] | null; error: unknown }>;
            };
          };
        };
      }
    )
      .from("invitation_rsvps")
      .select("id,name,phone,attendance_status,guest_count,message,created_at")
      .eq("invitation_id", row.id)
      .order("created_at", { ascending: false });
    if (error) {
      toast.error("Could not load RSVP responses.");
      setResponses([]);
    } else {
      setResponses(data ?? []);
    }
    setResponsesLoading(false);
  }

  return (
    <div className="invitations-page">
      <main className="inv-shell" style={{ padding: "32px 0 64px" }}>
        <p className="inv-eyebrow">Administration</p>
        <h1>Invitation orders &amp; publications</h1>
        {loading ? (
          <p>Loading…</p>
        ) : (
          <div style={{ display: "grid", gap: 12, marginTop: 24 }}>
            {rows.map((row) => (
              <article className="inv-panel" key={row.id}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 16,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <p className="inv-eyebrow">{row.status}</p>
                    <h3>{row.slug || "Draft without public link"}</h3>
                    <p style={{ color: "#a9a49a" }}>
                      {row.template_id || "No template"} · {row.owner_id}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      className="inv-button secondary"
                      type="button"
                      onClick={() => void loadResponses(row)}
                    >
                      View RSVPs
                    </button>
                    {row.status !== "published" && (
                      <button className="inv-button" type="button" onClick={() => publish(row)}>
                        Publish approved
                      </button>
                    )}
                    {row.status !== "archived" && (
                      <button
                        className="inv-button secondary"
                        type="button"
                        onClick={() => archive(row)}
                      >
                        Archive
                      </button>
                    )}
                  </div>
                </div>
                {selectedInvitationId === row.id && (
                  <section aria-label={`RSVP responses for ${row.slug ?? "invitation"}`}>
                    <h4>Guest responses</h4>
                    {responsesLoading ? (
                      <p>Loading RSVP responses…</p>
                    ) : responses.length === 0 ? (
                      <p>No RSVP responses yet.</p>
                    ) : (
                      <div style={{ display: "grid", gap: 10 }}>
                        {responses.map((response) => (
                          <article className="inv-panel" key={response.id}>
                            <strong>{response.name}</strong>
                            <p>
                              {response.attendance_status.replace("_", " ")} ·{" "}
                              {response.guest_count} guest
                              {response.guest_count === 1 ? "" : "s"}
                              {response.phone ? ` · ${response.phone}` : ""}
                            </p>
                            {response.message && <p>{response.message}</p>}
                            <small>{new Date(response.created_at).toLocaleString()}</small>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>
                )}
              </article>
            ))}
            {rows.length === 0 && <p style={{ color: "#a9a49a" }}>No invitation records found.</p>}
          </div>
        )}
      </main>
    </div>
  );
}
