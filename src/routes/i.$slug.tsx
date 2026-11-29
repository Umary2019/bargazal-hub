import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, MapPin, Share2 } from "lucide-react";
import { toast } from "sonner";

import "../features/invitations/invitations.css";
import { supabase } from "@/integrations/supabase/client";
import { InvitationTemplate } from "@/features/invitations/components/InvitationTemplate";
import type { InvitationConfig } from "@/features/invitations/types";

export const Route = createFileRoute("/i/$slug")({
  component: PublicInvitation,
});

function PublicInvitation() {
  const { slug } = Route.useParams();
  const [config, setConfig] = useState<InvitationConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rsvp, setRsvp] = useState({ name: "", phone: "", status: "attending", guest_count: 1 });

  useEffect(() => {
    let active = true;
    void (async () => {
      const { data, error } = await (
        supabase as never as {
          rpc: (name: string, args: unknown) => Promise<{ data: unknown; error: unknown }>;
        }
      ).rpc("get_public_invitation", { _slug: slug });
      if (active) {
        if (!error && data) setConfig((data as { config: InvitationConfig }).config);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  async function submitRsvp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch("/api/invitations/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, ...rsvp }),
      });
      const result = (await response.json()) as { error?: string; duplicate?: boolean };
      if (!response.ok) throw new Error(result.error || "Could not submit RSVP.");
      toast.success(
        result.duplicate ? "Your RSVP response was already recorded." : "RSVP received.",
      );
      setRsvpOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit RSVP.");
    } finally {
      setSubmitting(false);
    }
  }

  async function share() {
    const shareData = {
      title: "Wedding Invitation",
      text: "You are warmly invited.",
      url: window.location.href,
    };
    if (navigator.share) await navigator.share(shareData).catch(() => undefined);
    else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Invitation link copied.");
    }
  }

  if (loading)
    return (
      <div className="invitations-page" style={{ display: "grid", placeItems: "center" }}>
        Loading invitation…
      </div>
    );
  if (!config)
    return (
      <div
        className="invitations-page"
        style={{ display: "grid", placeItems: "center", padding: 24 }}
      >
        <div className="inv-panel" style={{ maxWidth: 460, textAlign: "center" }}>
          <AlertCircle size={28} />
          <h1>Invitation unavailable</h1>
          <p style={{ color: "#a9a49a" }}>
            This invitation is not published or the link is no longer available.
          </p>
        </div>
      </div>
    );

  return (
    <div className="invitations-page">
      <main className="inv-shell" style={{ padding: "28px 0 60px" }}>
        <InvitationTemplate config={config} onRsvp={() => setRsvpOpen(true)} />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
            gap: 16,
            marginTop: 16,
          }}
        >
          <section className="inv-panel">
            <p className="inv-eyebrow">The celebration</p>
            <h2 style={{ marginBottom: 8 }}>{config.event_title}</h2>
            <p style={{ color: "#a9a49a" }}>{config.welcome_message}</p>
            {config.additional_message && <p>{config.additional_message}</p>}
          </section>
          {config.venue && (
            <section className="inv-panel">
              <p className="inv-eyebrow">Venue</p>
              <h2 style={{ marginBottom: 8 }}>
                <MapPin size={20} /> {config.venue}
              </h2>
              <p style={{ color: "#a9a49a" }}>{config.venue_address}</p>
              {config.maps_url && (
                <a
                  className="inv-button secondary"
                  href={config.maps_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open map
                </a>
              )}
            </section>
          )}
          <section className="inv-panel">
            <p className="inv-eyebrow">Share</p>
            <button className="inv-button" type="button" onClick={share}>
              <Share2 size={16} /> Share invitation
            </button>
          </section>
        </div>
        {config.programme.length > 0 && (
          <section className="inv-section">
            <h2>Programme</h2>
            {config.programme.map((entry) => (
              <article className="inv-panel" key={entry.id} style={{ marginTop: 10 }}>
                <small style={{ color: "#d6b878" }}>{entry.start_time}</small>
                <h3>{entry.title}</h3>
                {entry.description && <p style={{ color: "#a9a49a" }}>{entry.description}</p>}
              </article>
            ))}
          </section>
        )}
      </main>
      {rsvpOpen && (
        <div className="inv-rsvp-modal" role="dialog" aria-modal="true">
          <form onSubmit={submitRsvp}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div>
                <p className="inv-eyebrow">Your response</p>
                <h2>RSVP</h2>
              </div>
              <button
                type="button"
                className="inv-button secondary"
                onClick={() => setRsvpOpen(false)}
              >
                Close
              </button>
            </div>
            <div className="inv-field">
              <label>Name</label>
              <input
                required
                maxLength={100}
                value={rsvp.name}
                onChange={(event) =>
                  setRsvp((current) => ({ ...current, name: event.target.value }))
                }
              />
            </div>
            <div className="inv-field">
              <label>Phone (optional)</label>
              <input
                maxLength={30}
                value={rsvp.phone}
                onChange={(event) =>
                  setRsvp((current) => ({ ...current, phone: event.target.value }))
                }
              />
            </div>
            <div className="inv-field">
              <label>Response</label>
              <select
                value={rsvp.status}
                onChange={(event) =>
                  setRsvp((current) => ({ ...current, status: event.target.value }))
                }
              >
                <option value="attending">Attending</option>
                <option value="not_attending">Not attending</option>
                <option value="undecided">Undecided</option>
              </select>
            </div>
            <div className="inv-field">
              <label>Guest count</label>
              <input
                type="number"
                min={1}
                max={config.max_guests}
                value={rsvp.guest_count}
                onChange={(event) =>
                  setRsvp((current) => ({ ...current, guest_count: Number(event.target.value) }))
                }
              />
            </div>
            <button className="inv-button" disabled={submitting} type="submit">
              {submitting ? "Submitting…" : "Submit RSVP"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
