import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";

import "../features/invitations/invitations.css";
import { ProtectedRoute } from "@/components/app/protected-route";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { InvitationTemplate } from "@/features/invitations/components/InvitationTemplate";
import { defaultInvitationConfig, invitationTemplates } from "@/features/invitations/config";
import type { InvitationConfig, InvitationTemplateId } from "@/features/invitations/types";

const searchSchema = z.object({
  template: z.enum(["midnight-gold", "royal-emerald", "royal-ivory", "burgundy-royale"]).optional(),
  package: z.enum(["digital_elegance", "royal_motion", "royal_signature_vip"]).optional(),
});

export const Route = createFileRoute("/invitations/editor")({
  validateSearch: searchSchema,
  component: EditorPage,
});

function EditorPage() {
  return (
    <ProtectedRoute>
      <InvitationEditor />
    </ProtectedRoute>
  );
}

function InvitationEditor() {
  const search = Route.useSearch();
  const { user } = useAuth();
  const [config, setConfig] = useState<InvitationConfig>(() => {
    const saved = window.localStorage.getItem("bargazal-invitation-draft");
    if (saved) {
      try {
        return {
          ...defaultInvitationConfig(search.template),
          ...(JSON.parse(saved) as Partial<InvitationConfig>),
        };
      } catch {
        /* use defaults */
      }
    }
    return defaultInvitationConfig(search.template);
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    window.localStorage.setItem("bargazal-invitation-draft", JSON.stringify(config));
  }, [config]);

  const update = (key: keyof InvitationConfig, value: InvitationConfig[keyof InvitationConfig]) => {
    setConfig((current) => ({ ...current, [key]: value }));
  };

  async function saveDraft() {
    if (!user) return;
    setSaving(true);
    try {
      const slug =
        `${config.groom_name || "the"}-${config.bride_name || "couple"}-${Date.now().toString(36)}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      const { error } = await (
        supabase as never as {
          from: (table: string) => { insert: (values: unknown[]) => Promise<{ error: unknown }> };
        }
      )
        .from("invitation_invitations")
        .insert([
          {
            owner_id: user.id,
            slug,
            status: "draft",
            template_id: config.template_id,
            config,
          },
        ]);
      if (error) throw error;
      toast.success("Draft saved securely.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the draft.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="invitations-page">
      <div className="inv-shell inv-editor-grid">
        <aside className="inv-panel">
          <p className="inv-eyebrow">Personalisation studio</p>
          <h1 style={{ marginTop: 8, fontSize: 28 }}>Create your invitation</h1>

          <div className="inv-field">
            <label>Invitation design</label>
            <select
              value={config.template_id}
              onChange={(event) =>
                update("template_id", event.target.value as InvitationTemplateId)
              }
            >
              {invitationTemplates.map((template) => (
                <option value={template.id} key={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </div>
          <div className="inv-field">
            <label>Groom&apos;s full name</label>
            <input
              value={config.groom_name}
              onChange={(event) => update("groom_name", event.target.value)}
            />
          </div>
          <div className="inv-field">
            <label>Bride&apos;s full name</label>
            <input
              value={config.bride_name}
              onChange={(event) => update("bride_name", event.target.value)}
            />
          </div>
          <div className="inv-field">
            <label>Family names</label>
            <input
              value={config.family_names}
              onChange={(event) => update("family_names", event.target.value)}
            />
          </div>
          <div className="inv-field">
            <label>Event type</label>
            <select
              value={config.event_type}
              onChange={(event) =>
                update("event_type", event.target.value as InvitationConfig["event_type"])
              }
            >
              <option>Wedding</option>
              <option>Nikkah</option>
              <option>Walimah</option>
              <option>Other</option>
            </select>
          </div>
          <div className="inv-field">
            <label>Event date</label>
            <input
              type="date"
              value={config.event_date}
              onChange={(event) => update("event_date", event.target.value)}
            />
          </div>
          <div className="inv-field">
            <label>Start time</label>
            <input
              type="time"
              value={config.start_time}
              onChange={(event) => update("start_time", event.target.value)}
            />
          </div>
          <div className="inv-field">
            <label>End time</label>
            <input
              type="time"
              value={config.end_time}
              onChange={(event) => update("end_time", event.target.value)}
            />
          </div>
          <div className="inv-field">
            <label>Venue</label>
            <input value={config.venue} onChange={(event) => update("venue", event.target.value)} />
          </div>
          <div className="inv-field">
            <label>Venue address</label>
            <textarea
              value={config.venue_address}
              onChange={(event) => update("venue_address", event.target.value)}
            />
          </div>
          <div className="inv-field">
            <label>Google Maps location link</label>
            <input
              type="url"
              value={config.maps_url}
              onChange={(event) => update("maps_url", event.target.value)}
            />
          </div>
          <div className="inv-field">
            <label>Welcome message</label>
            <textarea
              value={config.welcome_message}
              onChange={(event) => update("welcome_message", event.target.value)}
            />
          </div>
          <div className="inv-field">
            <label>Additional event message</label>
            <textarea
              value={config.additional_message}
              onChange={(event) => update("additional_message", event.target.value)}
            />
          </div>
          <div className="inv-field">
            <label>Couple photograph URL</label>
            <input
              type="url"
              value={config.couple_photo_url}
              onChange={(event) => update("couple_photo_url", event.target.value)}
            />
          </div>
          <div className="inv-field">
            <label>RSVP enabled</label>
            <select
              value={config.rsvp_enabled ? "yes" : "no"}
              onChange={(event) => update("rsvp_enabled", event.target.value === "yes")}
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>
          <div className="inv-field">
            <label>RSVP deadline</label>
            <input
              type="date"
              value={config.rsvp_deadline}
              onChange={(event) => update("rsvp_deadline", event.target.value)}
            />
          </div>
          <div className="inv-field">
            <label>Maximum guests per response</label>
            <input
              type="number"
              min={1}
              max={20}
              value={config.max_guests}
              onChange={(event) => update("max_guests", Number(event.target.value))}
            />
          </div>
          <div className="inv-field">
            <label>Enquiry phone</label>
            <input
              value={config.enquiry_phone}
              onChange={(event) => update("enquiry_phone", event.target.value)}
            />
          </div>
          <div className="inv-field">
            <label>Enquiry email</label>
            <input
              type="email"
              value={config.enquiry_email}
              onChange={(event) => update("enquiry_email", event.target.value)}
            />
          </div>
          <button className="inv-button" type="button" disabled={saving} onClick={saveDraft}>
            {saving ? "Saving..." : "Save draft"}
          </button>
        </aside>
        <section className="inv-preview-frame">
          <InvitationTemplate config={config} />
        </section>
      </div>
    </div>
  );
}
