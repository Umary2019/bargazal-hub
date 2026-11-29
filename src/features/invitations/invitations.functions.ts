import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const eventProgrammeSchema = z.object({
  id: z.string(),
  title: z.string(),
  start_time: z.string(),
  description: z.string(),
  location: z.string(),
});

const invitationConfigSchema = z.object({
  template_id: z
    .enum([
      "midnight-gold",
      "royal-emerald",
      "royal-ivory",
      "burgundy-royale",
      "islamic-heritage",
      "modern-minimal",
    ])
    .default("midnight-gold"),
  bride_name: z.string().default(""),
  groom_name: z.string().default(""),
  event_type: z.enum(["Wedding", "Nikkah", "Walimah", "Other"]).default("Wedding"),
  event_title: z.string().default("Wedding celebration"),
  event_date: z.string().default(""),
  event_date_text: z.string().optional(),
  start_time: z.string().default(""),
  event_time_text: z.string().optional(),
  end_time: z.string().default(""),
  venue: z.string().default(""),
  venue_address: z.string().default(""),
  maps_url: z.string().default(""),
  meeting_point: z.string().optional(),
  meeting_point_url: z.string().optional(),
  event_timezone: z.string().optional(),
  dress_code: z.string().optional(),
  family_introduction: z.string().optional(),
  groom_family_name: z.string().optional(),
  bride_family_name: z.string().optional(),
  invitation_announcement: z.string().optional(),
  countdown_enabled: z.boolean().optional(),
  envelope_enabled: z.boolean().optional(),
  welcome_message: z.string().default(""),
  additional_message: z.string().default(""),
  couple_photo_url: z.string().default(""),
  photo_urls: z.array(z.string()).optional(),
  show_photographs: z.boolean().optional(),
  background_music_url: z.string().optional(),
  family_names: z.string().default(""),
  enquiry_phone: z.string().default(""),
  enquiry_email: z.string().default(""),
  rsvp_enabled: z.boolean().default(true),
  rsvp_deadline: z.string().default(""),
  max_guests: z.number().int().min(1).max(20).default(2),
  programme: z.array(eventProgrammeSchema).default([]),
});

export const getPublicInvitation = createServerFn({ method: "GET" })
  .inputValidator(z.object({ slug: z.string().trim().min(1).max(120) }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("get_public_invitation", {
      _slug: data.slug,
    });
    if (error) throw new Error("Could not load this invitation.");
    if (!result || typeof result !== "object" || Array.isArray(result)) return null;

    const record = result as Record<string, unknown>;
    if (record.slug !== data.slug || typeof record.id !== "string") return null;
    const config = invitationConfigSchema.safeParse(record.config);
    if (!config.success) throw new Error("This invitation has invalid event details.");
    return { id: record.id, slug: data.slug, config: config.data };
  });
