export type InvitationTemplateId =
  | "midnight-gold"
  | "royal-emerald"
  | "royal-ivory"
  | "burgundy-royale"
  | "islamic-heritage"
  | "modern-minimal";

export type EventProgramme = {
  id: string;
  title: string;
  start_time: string;
  description: string;
  location: string;
};

export type InvitationConfig = {
  template_id: InvitationTemplateId;
  bride_name: string;
  groom_name: string;
  event_type: "Wedding" | "Nikkah" | "Walimah" | "Other";
  event_title: string;
  event_date: string;
  event_date_text?: string;
  start_time: string;
  event_time_text?: string;
  end_time: string;
  venue: string;
  venue_address: string;
  maps_url: string;
  meeting_point?: string;
  meeting_point_url?: string;
  event_timezone?: string;
  dress_code?: string;
  family_introduction?: string;
  groom_family_name?: string;
  bride_family_name?: string;
  invitation_announcement?: string;
  countdown_enabled?: boolean;
  envelope_enabled?: boolean;
  welcome_message: string;
  additional_message: string;
  couple_photo_url: string;
  photo_urls?: string[];
  show_photographs?: boolean;
  background_music_url?: string;
  family_names: string;
  enquiry_phone: string;
  enquiry_email: string;
  rsvp_enabled: boolean;
  rsvp_deadline: string;
  max_guests: number;
  programme: EventProgramme[];
};

export type InvitationPackage = {
  id: "digital_elegance" | "royal_motion" | "royal_signature_vip";
  name: string;
  price: number;
  description: string;
  features: string[];
  accent: string;
};
