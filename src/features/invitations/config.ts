import type { InvitationConfig, InvitationPackage, InvitationTemplateId } from "./types";

export const invitationPackages: InvitationPackage[] = [
  {
    id: "digital_elegance",
    name: "Digital Elegance",
    price: 25000,
    description: "A polished personalised invitation website.",
    features: [
      "Personalised digital invitation website",
      "Elegant invitation design",
      "Event details and location",
      "Shareable invitation link",
      "Basic RSVP",
    ],
    accent: "#D6B878",
  },
  {
    id: "royal_motion",
    name: "Royal Motion",
    price: 35000,
    description: "An animated premium invitation experience.",
    features: [
      "Everything in Digital Elegance",
      "Premium animated invitation experience",
      "Enhanced visual effects",
      "Additional customisation",
      "Video delivery subject to administrator approval",
    ],
    accent: "#F0DCA9",
  },
  {
    id: "royal_signature_vip",
    name: "Royal Signature VIP",
    price: 60000,
    description: "A priority, bespoke invitation presentation.",
    features: [
      "Everything in Royal Motion",
      "Premium personalised design treatment",
      "Advanced event information",
      "VIP presentation",
      "Priority processing",
      "Custom video subject to final specification",
    ],
    accent: "#CDAE70",
  },
];

export const invitationTemplates: Array<{
  id: InvitationTemplateId;
  name: string;
  description: string;
  compatibility: string;
  background: string;
  foreground: string;
  accent: string;
}> = [
  {
    id: "midnight-gold",
    name: "Midnight Gold",
    description: "A cinematic black and champagne-gold editorial invitation.",
    compatibility: "Wedding, Nikkah, Walimah",
    background: "#080808",
    foreground: "#F7F4ED",
    accent: "#D6B878",
  },
  {
    id: "royal-emerald",
    name: "Royal Emerald",
    description: "Deep emerald, warm gold and refined botanical detailing.",
    compatibility: "Wedding, Nikkah",
    background: "#12352B",
    foreground: "#F7F2E8",
    accent: "#D0AE67",
  },
  {
    id: "royal-ivory",
    name: "Royal Ivory",
    description: "Soft ivory, charcoal and subtle architectural ornament.",
    compatibility: "Wedding, Walimah",
    background: "#F4EFE4",
    foreground: "#282520",
    accent: "#A67C52",
  },
  {
    id: "burgundy-royale",
    name: "Burgundy Royale",
    description: "A rich burgundy court-inspired celebration theme.",
    compatibility: "Wedding, Nikkah, Walimah",
    background: "#45151D",
    foreground: "#FFF8EF",
    accent: "#E0C38C",
  },
];

export function defaultInvitationConfig(
  templateId: InvitationTemplateId = "midnight-gold",
): InvitationConfig {
  return {
    template_id: templateId,
    bride_name: "",
    groom_name: "",
    event_type: "Wedding",
    event_title: "Together With Our Families",
    event_date: "",
    start_time: "14:00",
    end_time: "",
    venue: "",
    venue_address: "",
    maps_url: "",
    welcome_message: "We would be honoured to have you celebrate with us.",
    additional_message: "",
    couple_photo_url: "",
    family_names: "",
    enquiry_phone: "",
    enquiry_email: "",
    rsvp_enabled: true,
    rsvp_deadline: "",
    max_guests: 2,
    programme: [],
  };
}
