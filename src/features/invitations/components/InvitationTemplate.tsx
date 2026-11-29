import { CalendarDays, Clock3, MapPin } from "lucide-react";

import { invitationTemplates } from "../config";
import type { InvitationConfig } from "../types";

type Props = {
  config: InvitationConfig;
  compact?: boolean;
  onRsvp?: () => void;
};

export function InvitationTemplate({ config, compact = false, onRsvp }: Props) {
  const theme =
    invitationTemplates.find((item) => item.id === config.template_id) ?? invitationTemplates[0];
  if (!theme) return null;

  const date = config.event_date
    ? new Intl.DateTimeFormat("en-NG", { dateStyle: "long" }).format(
        new Date(`${config.event_date}T12:00:00`),
      )
    : "Date to be announced";

  return (
    <article
      className={`invitation-cover invitation-theme-${config.template_id}${compact ? " is-compact" : ""}`}
      style={{ backgroundColor: theme.background, color: theme.foreground }}
    >
      <div className="invitation-cover-glow" aria-hidden="true" />
      <div className="invitation-cover-frame" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="invitation-cover-content">
        <p className="invitation-kicker" style={{ color: theme.accent }}>
          The honour of your presence is requested
        </p>
        <div className="invitation-emblem" style={{ borderColor: `${theme.accent}88` }}>
          {config.couple_photo_url ? (
            <img src={config.couple_photo_url} alt="" />
          ) : (
            <span style={{ color: theme.accent }}>
              {(config.groom_name || "G").slice(0, 1)}
              <i>&amp;</i>
              {(config.bride_name || "B").slice(0, 1)}
            </span>
          )}
        </div>
        <p className="invitation-event-type" style={{ color: theme.accent }}>
          {config.event_type}
        </p>
        <h1 className="invitation-couple-names">
          <span>{config.groom_name || "Groom"}</span>
          <i style={{ color: theme.accent }}>&amp;</i>
          <span>{config.bride_name || "Bride"}</span>
        </h1>
        <div className="invitation-divider" style={{ backgroundColor: theme.accent }} />
        <p className="invitation-family-line">
          {config.family_names || "Together with our families"}
        </p>
        <p className="invitation-message">{config.welcome_message}</p>

        <div className="invitation-event-details">
          <div>
            <CalendarDays size={15} strokeWidth={1.5} style={{ color: theme.accent }} />
            <span>{date}</span>
          </div>
          {config.start_time && (
            <div>
              <Clock3 size={15} strokeWidth={1.5} style={{ color: theme.accent }} />
              <span>
                {config.start_time}
                {config.end_time ? ` — ${config.end_time}` : ""}
              </span>
            </div>
          )}
          {config.venue && (
            <div>
              <MapPin size={15} strokeWidth={1.5} style={{ color: theme.accent }} />
              <span>
                {config.venue}
                {config.venue_address ? ` · ${config.venue_address}` : ""}
              </span>
            </div>
          )}
        </div>
        {onRsvp && config.rsvp_enabled && (
          <button
            type="button"
            className="invitation-rsvp-button"
            onClick={onRsvp}
            style={{ borderColor: theme.accent, color: theme.accent }}
          >
            Kindly respond
          </button>
        )}
      </div>
    </article>
  );
}
