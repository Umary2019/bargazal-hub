import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";

import "../features/invitations/invitations.css";
import "../features/invitations/invitations-cinematic.css";
import { CinematicInvitation } from "@/features/invitations/components/CinematicInvitation";
import { invitationSample, invitationTemplates } from "@/features/invitations/config";

export const Route = createFileRoute("/invitations/sample/$template")({
  component: InvitationSamplePage,
  head: ({ params }) => {
    const template = invitationTemplates.find((item) => item.id === params.template);
    const title = `${template?.name ?? "Invitation design"} | Bargazal Digital Invitations`;
    const description =
      template?.description ?? "Explore a premium digital invitation design concept.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
      ],
    };
  },
});

function InvitationSamplePage() {
  const { template: templateId } = Route.useParams();
  const template = invitationTemplates.find((item) => item.id === templateId);

  if (!template) {
    return (
      <div className="invitations-page inv-sample-page">
        <main className="inv-shell inv-sample-not-found">
          <p className="inv-eyebrow">Design collection</p>
          <h1>That sample could not be found.</h1>
          <Link to="/invitations" className="inv-button">
            <ArrowLeft size={16} /> Return to the collection
          </Link>
        </main>
      </div>
    );
  }

  const config = invitationSample(template.id);

  return (
    <div className="invitations-page inv-sample-page">
      <header className="inv-nav">
        <div className="inv-shell inv-nav-inner">
          <Link to="/invitations" className="inv-brand">
            Bargazal Animated
            <small>Invitations</small>
          </Link>
          <Link to="/invitations#designs" className="inv-button secondary">
            <ArrowLeft size={15} /> All designs
          </Link>
          <Link to="/invitations/editor" search={{ template: template.id }} className="inv-button">
            Personalise this design <ArrowRight size={15} />
          </Link>
        </div>
      </header>
      <CinematicInvitation config={config} sampleMode />
    </div>
  );
}
