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
  {
    id: "islamic-heritage",
    name: "Islamic Heritage",
    description: "Emerald stationery with geometric architecture and Arabic calligraphy.",
    compatibility: "Nikkah, Walimah",
    background: "#174A3B",
    foreground: "#FFF8ED",
    accent: "#D4AF70",
  },
  {
    id: "modern-minimal",
    name: "Modern Minimal",
    description: "An editorial ivory composition with fine antique-gold detailing.",
    compatibility: "Wedding, Nikkah, Walimah",
    background: "#F4EBDD",
    foreground: "#25211F",
    accent: "#B08D57",
  },
];

const sampleDetails: Record<
  InvitationTemplateId,
  Pick<
    InvitationConfig,
    | "bride_name"
    | "groom_name"
    | "event_type"
    | "event_title"
    | "event_date"
    | "event_date_text"
    | "start_time"
    | "event_time_text"
    | "end_time"
    | "venue"
    | "venue_address"
    | "welcome_message"
    | "additional_message"
    | "family_names"
    | "family_introduction"
    | "groom_family_name"
    | "bride_family_name"
    | "invitation_announcement"
    | "programme"
  >
> = {
  "midnight-gold": {
    bride_name: "Amara",
    groom_name: "Tunde",
    event_type: "Wedding",
    event_title: "Together with our families",
    event_date: "2026-12-12",
    start_time: "14:00",
    end_time: "20:00",
    venue: "The Grand Ballroom",
    venue_address: "Central District, Abuja",
    welcome_message: "With grateful hearts, we invite you to witness the beginning of our forever.",
    additional_message: "An evening of love, laughter and a lifetime of memories.",
    family_names: "The Adeyemis & The Okafors",
    programme: [
      {
        id: "midnight-1",
        title: "Guest arrival",
        start_time: "14:00",
        description: "Welcome refreshments",
        location: "Grand foyer",
      },
      {
        id: "midnight-2",
        title: "Ceremony",
        start_time: "15:00",
        description: "Join us as we exchange our vows",
        location: "The Grand Ballroom",
      },
      {
        id: "midnight-3",
        title: "Dinner & celebration",
        start_time: "17:00",
        description: "An evening with family and friends",
        location: "The Grand Ballroom",
      },
    ],
  },
  "royal-emerald": {
    bride_name: "Zara",
    groom_name: "Ibrahim",
    event_type: "Nikkah",
    event_title: "In the name of Allah, the Most Merciful",
    event_date: "2027-01-16",
    start_time: "12:30",
    end_time: "16:00",
    venue: "Emerald Garden Pavilion",
    venue_address: "Maitama, Abuja",
    welcome_message: "With the blessings of our families, we warmly invite you to our Nikkah.",
    additional_message: "Your presence and prayers will make our day complete.",
    family_names: "The Bello & Danjuma families",
    programme: [
      {
        id: "emerald-1",
        title: "Arrival & welcome",
        start_time: "12:30",
        description: "Please be seated",
        location: "Garden pavilion",
      },
      {
        id: "emerald-2",
        title: "Nikkah",
        start_time: "13:00",
        description: "The marriage ceremony",
        location: "Main hall",
      },
      {
        id: "emerald-3",
        title: "Lunch reception",
        start_time: "14:30",
        description: "A family celebration",
        location: "Garden terrace",
      },
    ],
  },
  "royal-ivory": {
    bride_name: "Nneka",
    groom_name: "Chidi",
    event_type: "Wedding",
    event_title: "A celebration of love",
    event_date: "2027-02-20",
    start_time: "16:00",
    end_time: "22:00",
    venue: "The Ivory House",
    venue_address: "Victoria Island, Lagos",
    welcome_message: "Our story brought us here. We would love for you to be part of this chapter.",
    additional_message: "Come ready to celebrate, dine and dance with us.",
    family_names: "With love from both families",
    programme: [
      {
        id: "ivory-1",
        title: "Welcome drinks",
        start_time: "16:00",
        description: "A warm welcome",
        location: "Garden lounge",
      },
      {
        id: "ivory-2",
        title: "Reception",
        start_time: "17:00",
        description: "Dinner, toasts and celebration",
        location: "Ivory ballroom",
      },
      {
        id: "ivory-3",
        title: "The first dance",
        start_time: "20:00",
        description: "Stay for the evening",
        location: "Ivory ballroom",
      },
    ],
  },
  "burgundy-royale": {
    bride_name: "Mariam",
    groom_name: "Yusuf",
    event_type: "Walimah",
    event_title: "A joyous beginning",
    event_date: "2027-03-06",
    start_time: "13:00",
    end_time: "17:30",
    venue: "The Burgundy Court",
    venue_address: "GRA, Kano",
    welcome_message: "By the grace of Allah, our families request the pleasure of your company.",
    additional_message: "We look forward to celebrating this blessed occasion with you.",
    family_names: "The Abubakar & Sani families",
    programme: [
      {
        id: "burgundy-1",
        title: "Guest arrival",
        start_time: "13:00",
        description: "Welcome and seating",
        location: "Reception hall",
      },
      {
        id: "burgundy-2",
        title: "Walimah",
        start_time: "14:00",
        description: "An afternoon of gratitude and joy",
        location: "Grand hall",
      },
      {
        id: "burgundy-3",
        title: "Refreshments",
        start_time: "16:00",
        description: "Please join us after the programme",
        location: "Garden terrace",
      },
    ],
  },
  "islamic-heritage": {
    bride_name: "Aishatu Dahiru (Nusaiba)",
    groom_name: "Abdullahi Usman (Memory)",
    event_type: "Nikkah",
    event_title: "WEDDING FATIHAH",
    event_date: "2026-11-27",
    event_date_text: "Friday 27th November, 2026",
    start_time: "14:30",
    event_time_text: "2:30pm prompt",
    end_time: "",
    venue: "Mai Unguwar Dauda Juma'a Masjid",
    venue_address: "Unguwar Tike, Near FGGC Bajoga.",
    family_introduction: "The family of:",
    groom_family_name: "Malam Usman (Manu 44)",
    bride_family_name: "Malam Dahiru Driver",
    invitation_announcement: "To the WEDDING FATIHAH of their children",
    welcome_message: "Which is scheduled to take place as follows:",
    additional_message: "We look forward to sharing this blessed occasion with you.",
    family_names: "",
    programme: [],
  },
  "modern-minimal": {
    bride_name: "Fatima",
    groom_name: "Umar",
    event_type: "Wedding",
    event_title: "A new chapter begins",
    event_date: "2027-05-22",
    start_time: "15:00",
    end_time: "21:00",
    venue: "The Glasshouse",
    venue_address: "Asokoro, Abuja",
    welcome_message: "With grateful hearts, we invite you to celebrate our wedding day.",
    additional_message: "Your presence will make this day even more meaningful.",
    family_names: "With love from both families",
    programme: [
      {
        id: "minimal-1",
        title: "Ceremony",
        start_time: "15:00",
        description: "Join us for the celebration",
        location: "The Glasshouse",
      },
      {
        id: "minimal-2",
        title: "Dinner & reception",
        start_time: "17:00",
        description: "An evening with friends and family",
        location: "The Glasshouse",
      },
    ],
  },
};

export function invitationSample(templateId: InvitationTemplateId): InvitationConfig {
  return {
    ...defaultInvitationConfig(templateId),
    ...sampleDetails[templateId],
    rsvp_enabled: true,
    rsvp_deadline: "2026-11-30",
    max_guests: 2,
    programme: sampleDetails[templateId].programme.map((entry) => ({ ...entry })),
  };
}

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
    event_timezone: "Africa/Lagos",
    countdown_enabled: true,
    envelope_enabled: true,
    welcome_message: "We would be honoured to have you celebrate with us.",
    additional_message: "",
    couple_photo_url: "",
    photo_urls: [],
    show_photographs: true,
    background_music_url: "",
    family_names: "",
    enquiry_phone: "",
    enquiry_email: "",
    rsvp_enabled: true,
    rsvp_deadline: "",
    max_guests: 2,
    programme: [],
  };
}
