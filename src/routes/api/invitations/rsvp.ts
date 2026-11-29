import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const schema = z.object({
  slug: z.string().trim().min(3).max(120),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).optional(),
  status: z.enum(["attending", "not_attending", "undecided"]),
  guest_count: z.number().int().min(1).max(20),
  message: z.string().trim().max(500).optional(),
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/invitations/rsvp")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = schema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return json({ error: "Please check your RSVP details." }, 400);
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: invitation, error: invitationError } = await supabaseAdmin
          .from("invitation_invitations")
          .select("id, status, config")
          .eq("slug", parsed.data.slug)
          .maybeSingle();
        if (invitationError) return json({ error: "Could not verify this invitation." }, 500);
        if (!invitation || invitation.status !== "published")
          return json({ error: "Invitation is not available." }, 404);
        const config =
          typeof invitation.config === "object" && invitation.config !== null
            ? (invitation.config as { max_guests?: number; rsvp_enabled?: boolean })
            : {};
        if (config.rsvp_enabled === false)
          return json({ error: "RSVP is not enabled for this invitation." }, 403);
        if (parsed.data.guest_count > (config.max_guests ?? 20))
          return json({ error: "Guest count exceeds the invitation limit." }, 400);

        const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
        const fingerprint = `${ip}:${parsed.data.name.toLowerCase()}:${parsed.data.phone || ""}`;
        const { data: existing, error: existingError } = await supabaseAdmin
          .from("invitation_rsvps")
          .select("id")
          .eq("invitation_id", invitation.id)
          .eq("submission_key", fingerprint)
          .maybeSingle();
        if (existingError) return json({ error: "Could not check for an existing RSVP." }, 500);
        if (existing) return json({ duplicate: true });

        const { error } = await supabaseAdmin.from("invitation_rsvps").insert({
          invitation_id: invitation.id,
          name: parsed.data.name,
          phone: parsed.data.phone || null,
          attendance_status: parsed.data.status,
          guest_count: parsed.data.guest_count,
          message: parsed.data.message || null,
          submission_key: fingerprint,
        });
        if (error) return json({ error: "Could not save RSVP." }, 500);
        return json({ success: true });
      },
    },
  },
});
