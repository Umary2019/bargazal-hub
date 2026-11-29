import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const schema = z.object({
  slug: z.string().trim().min(3).max(120),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).optional(),
  status: z.enum(["attending", "not_attending", "undecided"]),
  guest_count: z.number().int().min(1).max(20),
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
        const { data: invitation } = await supabaseAdmin
          .from("invitation_invitations")
          .select("id, status")
          .eq("slug", parsed.data.slug)
          .maybeSingle();
        if (!invitation || invitation.status !== "published")
          return json({ error: "Invitation is not available." }, 404);

        const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
        const fingerprint = `${ip}:${parsed.data.name.toLowerCase()}:${parsed.data.phone || ""}`;
        const { data: existing } = await supabaseAdmin
          .from("invitation_rsvps")
          .select("id")
          .eq("invitation_id", invitation.id)
          .eq("submission_key", fingerprint)
          .maybeSingle();
        if (existing) return json({ duplicate: true });

        const { error } = await supabaseAdmin.from("invitation_rsvps").insert({
          invitation_id: invitation.id,
          name: parsed.data.name,
          phone: parsed.data.phone || null,
          attendance_status: parsed.data.status,
          guest_count: parsed.data.guest_count,
          submission_key: fingerprint,
        });
        if (error) return json({ error: "Could not save RSVP." }, 500);
        return json({ success: true });
      },
    },
  },
});
