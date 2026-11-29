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
    : "Your celebration date";
  const names = [config.groom_name || "Groom", config.bride_name || "Bride"].join(" & ");

  return (
    <article
      className={
        compact
          ? "relative min-h-[520px] overflow-hidden rounded-[28px]"
          : "relative min-h-[680px] overflow-hidden rounded-[32px]"
      }
      style={{ background: theme.background, color: theme.foreground }}
    >
      <div
        className="absolute inset-4 rounded-[22px] border"
        style={{ borderColor: `${theme.accent}66` }}
        aria-hidden="true"
      />
      <div className="relative z-10 flex min-h-[inherit] flex-col items-center justify-between px-8 py-12 text-center">
        <div>
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.38em]"
            style={{ color: theme.accent }}
          >
            {config.event_type}
          </p>
          <p className="mt-5 max-w-md text-sm opacity-75">{config.event_title}</p>
        </div>
        <div>
          {config.couple_photo_url ? (
            <img
              src={config.couple_photo_url}
              alt=""
              className="mx-auto mb-6 h-36 w-36 rounded-full object-cover"
              style={{ border: `3px solid ${theme.accent}` }}
            />
          ) : (
            <div
              className="mx-auto mb-6 h-32 w-32 rounded-full border"
              style={{ borderColor: `${theme.accent}99`, background: `${theme.accent}12` }}
            />
          )}
          <h1 className="font-serif text-4xl leading-tight sm:text-5xl">{names}</h1>
          {config.family_names && <p className="mt-4 text-sm opacity-75">{config.family_names}</p>}
        </div>
        <div className="max-w-md">
          <p className="text-base">{date}</p>
          {config.start_time && (
            <p className="mt-2 text-sm opacity-80">
              {config.start_time}
              {config.end_time ? ` – ${config.end_time}` : ""}
            </p>
          )}
          {config.venue && <p className="mt-3 text-sm font-medium">{config.venue}</p>}
          {config.venue_address && (
            <p className="mt-1 text-xs opacity-75">{config.venue_address}</p>
          )}
          {onRsvp && config.rsvp_enabled && (
            <button
              type="button"
              onClick={onRsvp}
              className="mt-6 rounded-full px-6 py-3 text-sm font-semibold"
              style={{ background: theme.accent, color: theme.background }}
            >
              RSVP
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
