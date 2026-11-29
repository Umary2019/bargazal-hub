import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";

import "../features/invitations/invitations.css";
import "../features/invitations/invitations-cinematic.css";
import { supabase } from "@/integrations/supabase/client";
import { CinematicInvitation } from "@/features/invitations/components/CinematicInvitation";
import type { InvitationConfig } from "@/features/invitations/types";

export const Route = createFileRoute("/i/$slug")({
  component: PublicInvitation,
});

function PublicInvitation() {
  const { slug } = Route.useParams();
  const [config, setConfig] = useState<InvitationConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data, error } = await (
          supabase as never as {
            rpc: (name: string, args: unknown) => Promise<{ data: unknown; error: unknown }>;
          }
        ).rpc("get_public_invitation", { _slug: slug });
        if (error) throw error;
        if (active && data) setConfig((data as { config: InvitationConfig }).config);
      } catch (error) {
        console.error("Could not load invitation:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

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

  return <CinematicInvitation config={config} slug={slug} />;
}
