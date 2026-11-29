import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle } from "lucide-react";

import "../features/invitations/invitations.css";
import "../features/invitations/invitations-cinematic.css";
import { CinematicInvitation } from "@/features/invitations/components/CinematicInvitation";
import { getPublicInvitation } from "@/features/invitations/invitations.functions";

export const Route = createFileRoute("/i/$slug")({
  loader: async ({ params }) => {
    try {
      return await getPublicInvitation({ data: { slug: params.slug } });
    } catch (error) {
      console.error("Could not load invitation:", error);
      return null;
    }
  },
  head: ({ loaderData }) => {
    const config = loaderData?.config;
    const title = config
      ? `${config.groom_name} & ${config.bride_name} | Wedding Invitation`
      : "Wedding Invitation | Bargazal Royal Wedding";
    const description =
      config?.welcome_message ||
      "You are warmly invited to celebrate with us through this digital wedding invitation.";
    const meta = [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ];
    if (config?.couple_photo_url && /^https:\/\//i.test(config.couple_photo_url)) {
      meta.push({ property: "og:image", content: config.couple_photo_url });
    }
    return { meta };
  },
  component: PublicInvitation,
});

function PublicInvitation() {
  const { slug } = Route.useParams();
  const invitation = Route.useLoaderData();
  if (!invitation)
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

  return <CinematicInvitation config={invitation.config} slug={slug} />;
}
