import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Copy,
  Download,
  Heart,
  MapPin,
  Pause,
  Play,
  Printer,
  Share2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { invitationTemplates } from "../config";
import { formatInvitationDate, getCountdownParts, getInvitationDate } from "../invitation-time";
import type { InvitationConfig } from "../types";
import { SignatureWriting } from "./SignatureWriting";

type Props = {
  config: InvitationConfig;
  slug?: string;
  sampleMode?: boolean;
};

type RsvpStatus = "attending" | "not_attending" | "undecided";

export function CinematicInvitation({ config, slug, sampleMode = false }: Props) {
  const [opening, setOpening] = useState(false);
  const [opened, setOpened] = useState(config.envelope_enabled === false);
  const [now, setNow] = useState(0);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [responseComplete, setResponseComplete] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [activePhoto, setActivePhoto] = useState<string | null>(null);
  const [writingPaused, setWritingPaused] = useState(false);
  const [writingSkipped, setWritingSkipped] = useState(false);
  const [writingSpeed, setWritingSpeed] = useState(1);
  const [writingReplayKey, setWritingReplayKey] = useState(0);
  const [rsvp, setRsvp] = useState({
    name: "",
    phone: "",
    status: "attending" as RsvpStatus,
    guest_count: 1,
    message: "",
  });
  const audioRef = useRef<HTMLAudioElement>(null);
  const rsvpDialogRef = useRef<HTMLElement>(null);
  const invitationPaperRef = useRef<HTMLElement>(null);

  const theme =
    invitationTemplates.find((item) => item.id === config.template_id) ?? invitationTemplates[0];
  const eventDate = getInvitationDate(config);
  const countdown = eventDate && now ? getCountdownParts(eventDate.getTime() - now) : null;
  const timezone = config.event_timezone || "Africa/Lagos";
  const photos =
    config.show_photographs === false
      ? []
      : [
          ...new Set(
            [config.couple_photo_url, ...(config.photo_urls ?? [])]
              .map(getSafeHttpsUrl)
              .filter((photo): photo is string => Boolean(photo)),
          ),
        ];

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!opening) return;
    const finish = window.setTimeout(() => setOpened(true), 2350);
    return () => window.clearTimeout(finish);
  }, [opening]);

  useEffect(() => {
    if (!rsvpOpen) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = rsvpDialogRef.current;
    const focusable = dialog?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    );
    focusable?.[0]?.focus();

    const handleDialogKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setRsvpOpen(false);
        return;
      }
      if (event.key !== "Tab" || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleDialogKeydown);
    return () => {
      window.removeEventListener("keydown", handleDialogKeydown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [rsvpOpen]);

  useEffect(() => {
    if (!activePhoto) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActivePhoto(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activePhoto]);

  function openInvitation() {
    if (opening || opened) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOpened(true);
      return;
    }
    setOpening(true);
  }

  async function shareInvitation() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${config.groom_name} & ${config.bride_name} · Wedding Invitation`,
          text: [
            config.welcome_message,
            eventDateText,
            eventTimeText,
            [config.venue, config.venue_address].filter(Boolean).join(", "),
          ]
            .filter(Boolean)
            .join("\n"),
          url,
        });
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          toast.error("Could not share the invitation.");
        }
      }
      return;
    }
    await copyInvitationLink();
  }

  async function copyInvitationLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Invitation link copied.");
    } catch {
      toast.error("Could not copy the invitation link.");
    }
  }

  async function exportInvitation(format: "png" | "pdf") {
    const paper = invitationPaperRef.current;
    if (!paper) return;
    setExporting(true);
    try {
      await document.fonts.ready;
      await Promise.all(
        Array.from(paper.querySelectorAll("img")).map((image) => image.decode()),
      );
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const canvas = await html2canvas(paper, {
        backgroundColor: "#f7f0e2",
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const data = canvas.toDataURL("image/png");
      const filename = `${config.groom_name}-${config.bride_name}-invitation`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      if (format === "png") {
        const link = document.createElement("a");
        link.download = `${filename}.png`;
        link.href = data;
        link.click();
      } else {
        const width = canvas.width * 0.375;
        const height = canvas.height * 0.375;
        const documentPdf = new jsPDF({
          orientation: width > height ? "landscape" : "portrait",
          unit: "pt",
          format: [width, height],
        });
        documentPdf.addImage(data, "PNG", 0, 0, width, height);
        documentPdf.save(`${filename}.pdf`);
      }
      toast.success(`Invitation ${format.toUpperCase()} downloaded.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : `Could not export invitation as ${format}.`,
      );
    } finally {
      setExporting(false);
    }
  }

  async function copyVenueAddress() {
    const address = [config.venue, config.venue_address].filter(Boolean).join(", ");
    try {
      await navigator.clipboard.writeText(address);
      toast.success("Venue address copied.");
    } catch {
      toast.error("Could not copy the venue address.");
    }
  }

  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio || !config.background_music_url) return;
    if (audio.paused) {
      try {
        await audio.play();
        setMusicPlaying(true);
      } catch {
        toast.error("This audio could not be played on this device.");
      }
    } else {
      audio.pause();
      setMusicPlaying(false);
    }
  }

  async function submitRsvp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!slug || sampleMode) return;
    setSubmitting(true);
    try {
      const response = await fetch("/api/invitations/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, ...rsvp }),
      });
      const result = (await response.json()) as { error?: string; duplicate?: boolean };
      if (!response.ok) throw new Error(result.error || "Could not submit RSVP.");
      setResponseComplete(true);
      toast.success(
        result.duplicate ? "Your RSVP was already recorded." : "Thank you. Your RSVP is recorded.",
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit RSVP.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!theme) return null;

  if (config.envelope_enabled !== false && !opened) {
    return (
      <div className={`cinematic-experience cinematic-theme-${theme.id}`}>
        <section className="cinematic-entry" aria-label="Sealed wedding invitation">
          <div className="cinematic-entry-brand">
            <span className="cinematic-brand-mark">B</span>
            <span>
              <strong>Bargazal</strong>
              <small>Animated Invitations</small>
            </span>
          </div>
          <div className="cinematic-entry-copy">
            <p className="cinematic-overline">A celebration of love</p>
            <h1>An invitation awaits</h1>
            <p>
              For {config.groom_name} &amp; {config.bride_name}
            </p>
          </div>

          <button
            type="button"
            className={`cinematic-envelope-trigger${opening ? " is-opening" : ""}`}
            onClick={openInvitation}
            disabled={opening}
            aria-label={`Tap to open the wedding invitation for ${config.groom_name} and ${config.bride_name}`}
          >
            <span className="cinematic-envelope" aria-hidden="true">
              <span className="cinematic-envelope-card">
                <span className="envelope-card-kicker">With joy and gratitude</span>
                <span className="envelope-card-names">
                  {config.groom_name}
                  <i>&amp;</i>
                  {config.bride_name}
                </span>
                <span className="envelope-card-date">
                  {eventDate ? formatInvitationDate(eventDate, timezone) : "Wedding celebration"}
                </span>
              </span>
              <span className="cinematic-envelope-back" />
              <span className="cinematic-envelope-flap" />
              <span className="cinematic-envelope-front" />
              <span className="cinematic-wax-seal">
                <span>
                  {(config.groom_name || "B").slice(0, 1)}&amp;
                  {(config.bride_name || "S").slice(0, 1)}
                </span>
              </span>
            </span>
          </button>
          <p className="cinematic-open-prompt">
            {opening ? "Your invitation is being opened…" : "Tap to open invitation"}
          </p>
          <p className="cinematic-entry-date">
            {eventDate ? formatInvitationDate(eventDate, timezone) : "A day to remember"}
          </p>
          <span className="cinematic-entry-flourish" aria-hidden="true">
            ✦
          </span>
        </section>
      </div>
    );
  }

  const mapSearch = [config.venue, config.venue_address].filter(Boolean).join(", ");
  const venueUrl =
    getSafeHttpsUrl(config.maps_url) ||
    (mapSearch
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapSearch)}`
      : undefined);
  const meetingPointUrl =
    getSafeHttpsUrl(config.meeting_point_url) ||
    (config.meeting_point
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.meeting_point)}`
      : undefined);
  const currentUrl = typeof window === "undefined" ? "" : window.location.href;
  const whatsappText = encodeURIComponent(
    [
      `You are warmly invited to ${config.event_title || "celebrate"} with ${config.groom_name} & ${config.bride_name}.`,
      eventDateText,
      eventTimeText,
      [config.venue, config.venue_address].filter(Boolean).join(", "),
      currentUrl,
    ]
      .filter(Boolean)
      .join("\n"),
  );
  const venueShareUrl = venueUrl
    ? `https://wa.me/?text=${encodeURIComponent(
      `Directions to ${config.venue || "our wedding venue"}: ${venueUrl}`,
      )}`
    : undefined;
  const eventDateText =
    config.event_date_text ||
    (eventDate ? formatInvitationDate(eventDate, timezone) : "Date to be announced");
  const eventTimeText =
    config.event_time_text ||
    [config.start_time, config.end_time].filter(Boolean).join(" – ");
  const familyIntroduction =
    config.family_introduction || "Together with our beloved families";
  const announcement =
    config.invitation_announcement ||
    config.welcome_message ||
    "Together with our families, we invite you to celebrate our wedding.";

  return (
    <div className={`cinematic-experience cinematic-theme-${theme.id} cinematic-revealed`}>
      {!sampleMode && getSafeHttpsUrl(config.background_music_url) && (
        <audio
          ref={audioRef}
          src={getSafeHttpsUrl(config.background_music_url)}
          loop
          preload="none"
          onPause={() => setMusicPlaying(false)}
        />
      )}
      <header className="cinematic-story-header">
        <a href="#invitation-top" className="cinematic-story-brand">
          <span className="cinematic-brand-mark">B</span>
          <span>
            <strong>Bargazal</strong>
            <small>Animated Invitations</small>
          </span>
        </a>
        <div className="cinematic-story-controls">
          {!sampleMode && getSafeHttpsUrl(config.background_music_url) && (
            <button
              type="button"
              className="cinematic-icon-button"
              onClick={toggleMusic}
              aria-label={musicPlaying ? "Pause background music" : "Play background music"}
            >
              {musicPlaying ? <Pause size={17} /> : <Play size={17} />}
              <span>{musicPlaying ? "Pause music" : "Play music"}</span>
            </button>
          )}
          <button
            type="button"
            className="cinematic-icon-button"
            onClick={shareInvitation}
            aria-label="Share invitation"
          >
            <Share2 size={17} />
            <span>Share</span>
          </button>
          <a
            className="cinematic-icon-button"
            href={`https://wa.me/?text=${whatsappText}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Share invitation on WhatsApp"
          >
            <Heart size={17} />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            className="cinematic-icon-button"
            onClick={copyInvitationLink}
            aria-label="Copy invitation link"
          >
            <Copy size={16} />
            <span>Copy link</span>
          </button>
          <button
            type="button"
            className="cinematic-icon-button"
            onClick={() => void exportInvitation("png")}
            disabled={exporting}
            aria-label="Download invitation image"
          >
            <Download size={16} />
            <span>Save image</span>
          </button>
          <button
            type="button"
            className="cinematic-icon-button"
            onClick={() => void exportInvitation("pdf")}
            disabled={exporting}
            aria-label="Download invitation PDF"
          >
            <Printer size={16} />
            <span>{exporting ? "Preparing…" : "Print PDF"}</span>
          </button>
        </div>
      </header>

      <main id="invitation-top" className="cinematic-story">
        {sampleMode && (
          <p className="cinematic-sample-label">
            DESIGN SAMPLE · Names and event details are fictional demonstration content
          </p>
        )}
        <section className="cinematic-paper" ref={invitationPaperRef}>
          <div className="cinematic-paper-ornament" aria-hidden="true">
            <span>✦</span>
          </div>
          <p className="cinematic-bismillah" lang="ar" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <p className="cinematic-bismillah-translation">Bismillahir Rahmanir Rahim</p>
          <div className="cinematic-rule">
            <span>❖</span>
          </div>
          <p className="cinematic-overline">{config.event_type}</p>
          <h1 className="cinematic-invitation-heading">With joy and gratitude</h1>
          <div className="cinematic-handwriting-controls" aria-label="Calligraphy controls">
            <button type="button" onClick={() => setWritingPaused((paused) => !paused)}>
              {writingPaused ? "Resume writing" : "Pause writing"}
            </button>
            <button
              type="button"
              onClick={() => {
                setWritingSkipped(true);
                setWritingPaused(false);
              }}
            >
              Skip writing
            </button>
            <button
              type="button"
              onClick={() => {
                setWritingSkipped(false);
                setWritingPaused(false);
                setWritingReplayKey((key) => key + 1);
              }}
            >
              Replay writing
            </button>
            <label>
              <span className="sr-only">Writing speed</span>
              <select
                aria-label="Writing speed"
                value={writingSpeed}
                onChange={(event) => setWritingSpeed(Number(event.target.value))}
              >
                <option value={0.75}>Slow</option>
                <option value={1}>Natural</option>
                <option value={1.5}>Fast</option>
              </select>
            </label>
          </div>
          {config.groom_family_name || config.bride_family_name ? (
            <section className="cinematic-family-introduction" aria-label="Family introduction">
              <SignatureWriting
                key={`family-intro-${writingReplayKey}`}
                name={familyIntroduction}
                delay={0.2}
                speed={writingSpeed}
                paused={writingPaused}
                skipped={writingSkipped}
                compact
                color="#684879"
              />
              {config.groom_family_name && (
                <SignatureWriting
                  key={`groom-family-${writingReplayKey}`}
                  name={config.groom_family_name}
                  delay={3.5}
                  speed={writingSpeed}
                  paused={writingPaused}
                  skipped={writingSkipped}
                  compact
                  color="#684879"
                />
              )}
              {config.bride_family_name && (
                <>
                  <p>and that of:</p>
                  <SignatureWriting
                    key={`bride-family-${writingReplayKey}`}
                    name={config.bride_family_name}
                    delay={7}
                    speed={writingSpeed}
                    paused={writingPaused}
                    skipped={writingSkipped}
                    compact
                    color="#684879"
                  />
                </>
              )}
            </section>
          ) : null}
          <div className="cinematic-invitation-intro">
            {config.invitation_announcement && (
              <SignatureWriting
                key={`cordially-${writingReplayKey}`}
                name="Cordially invites you"
                delay={10}
                speed={writingSpeed}
                paused={writingPaused}
                skipped={writingSkipped}
                compact
                color="#8e293a"
              />
            )}
            <SignatureWriting
              key={`announcement-${writingReplayKey}`}
              name={announcement}
              delay={12}
              speed={writingSpeed}
              paused={writingPaused}
              skipped={writingSkipped}
              compact
              color="#8e293a"
            />
            {config.invitation_announcement && config.welcome_message && (
              <SignatureWriting
                key={`welcome-${writingReplayKey}`}
                name={config.welcome_message}
                delay={17}
                speed={writingSpeed}
                paused={writingPaused}
                skipped={writingSkipped}
                compact
              />
            )}
          </div>

          <div
            className="cinematic-signature"
            aria-label={`${config.groom_name} and ${config.bride_name}`}
          >
            <SignatureWriting
              key={`groom-${writingReplayKey}`}
              name={config.groom_name || "Groom"}
              delay={20}
              speed={writingSpeed}
              paused={writingPaused}
              skipped={writingSkipped}
            />
            <span className="cinematic-signature-ampersand" aria-hidden="true">
              &amp;
            </span>
            <SignatureWriting
              key={`bride-${writingReplayKey}`}
              name={config.bride_name || "Bride"}
              delay={24}
              speed={writingSpeed}
              paused={writingPaused}
              skipped={writingSkipped}
            />
            <svg className="cinematic-signature-flourish" viewBox="0 0 240 24" aria-hidden="true">
              <path d="M5 15 C56 4 78 7 110 13 C151 21 181 18 235 5" pathLength="1" />
              <path className="cinematic-pen-nib" d="M0 -4 L3 0 L0 5 L-3 0 Z" />
            </svg>
          </div>
          {config.family_names && (
            <SignatureWriting
              key={`family-names-${writingReplayKey}`}
              name={config.family_names}
              delay={28}
              speed={writingSpeed}
              paused={writingPaused}
              skipped={writingSkipped}
              compact
            />
          )}

          {photos.length > 0 && (
            <section className="cinematic-photo-gallery" aria-label="Couple photographs">
              {photos.slice(0, 3).map((photo, index) => (
                <button
                  type="button"
                  className={`cinematic-photo cinematic-photo-${index + 1}`}
                  key={`${photo}-${index}`}
                  onClick={() => setActivePhoto(photo)}
                  aria-label={`View photograph ${index + 1} of ${config.groom_name} and ${config.bride_name}`}
                >
                  <img
                    src={photo}
                    alt={`A photograph of ${config.groom_name} and ${config.bride_name}`}
                    loading="lazy"
                  />
                </button>
              ))}
            </section>
          )}

          <section className="cinematic-event-card" aria-labelledby="event-details-title">
            <p className="cinematic-overline">The celebration</p>
            <h2 id="event-details-title">{config.event_title || "Wedding celebration"}</h2>
            <div className="cinematic-event-detail">
              <CalendarDays size={18} />
              <SignatureWriting
                key={`event-date-${writingReplayKey}`}
                name={eventDateText}
                delay={31}
                speed={writingSpeed}
                paused={writingPaused}
                skipped={writingSkipped}
                compact
              />
            </div>
            {eventTimeText && (
              <div className="cinematic-event-detail">
                <Clock3 size={18} />
                <SignatureWriting
                  key={`event-time-${writingReplayKey}`}
                  name={eventTimeText}
                  delay={33}
                  speed={writingSpeed}
                  paused={writingPaused}
                  skipped={writingSkipped}
                  compact
                />
              </div>
            )}
            {config.venue && (
              <div className="cinematic-event-detail">
                <MapPin size={18} />
                <SignatureWriting
                  key={`event-venue-${writingReplayKey}`}
                  name={[config.venue, config.venue_address].filter(Boolean).join(", ")}
                  delay={35}
                  speed={writingSpeed}
                  paused={writingPaused}
                  skipped={writingSkipped}
                  compact
                />
              </div>
            )}
            {config.dress_code && (
              <div className="cinematic-event-detail">
                <span>Dress code</span>
                <strong>{config.dress_code}</strong>
              </div>
            )}
            {config.meeting_point && (
              <div className="cinematic-meeting-point">
                <span>Meeting point</span>
                <strong>{config.meeting_point}</strong>
              </div>
            )}
            <div className="cinematic-map-actions">
              {venueUrl && (
                <a
                  className="cinematic-outline-button"
                  href={venueUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MapPin size={15} /> Directions to venue
                </a>
              )}
              {meetingPointUrl && (
                <a
                  className="cinematic-outline-button"
                  href={meetingPointUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MapPin size={15} /> Meeting point
                </a>
              )}
              {mapSearch && (
                <button
                  className="cinematic-outline-button"
                  type="button"
                  onClick={() => void copyVenueAddress()}
                >
                  <Copy size={15} /> Copy venue address
                </button>
              )}
              {venueShareUrl && (
                <a
                  className="cinematic-outline-button"
                  href={venueShareUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Heart size={15} /> Share directions
                </a>
              )}
            </div>
            {mapSearch && (
              <iframe
                className="cinematic-map-embed"
                src={`https://www.google.com/maps?q=${encodeURIComponent(mapSearch)}&output=embed`}
                title={`Map showing ${config.venue || config.venue_address}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </section>

          {config.countdown_enabled !== false && countdown && (
            <section className="cinematic-countdown" aria-label="Countdown to the wedding">
              {countdown.isPast ? (
                <p className="cinematic-countdown-day">Our celebration has begun.</p>
              ) : (
                <>
                  <p className="cinematic-overline">Counting down to forever</p>
                  <div className="cinematic-countdown-grid">
                    {[
                      ["Days", countdown.days],
                      ["Hours", countdown.hours],
                      ["Minutes", countdown.minutes],
                      ["Seconds", countdown.seconds],
                    ].map(([label, value]) => (
                      <div className="cinematic-countdown-unit" key={label}>
                        <strong>{String(value).padStart(2, "0")}</strong>
                        <span>{label}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
          )}

          {config.programme.length > 0 && (
            <section className="cinematic-programme">
              <p className="cinematic-overline">The order of the day</p>
              <h2>A day to remember</h2>
              <div className="cinematic-programme-list">
                {config.programme.map((entry, index) => (
                  <article className="cinematic-programme-entry" key={entry.id}>
                    <span className="cinematic-programme-index">0{index + 1}</span>
                    <div className="cinematic-programme-time">{entry.start_time}</div>
                    <div>
                      <h3>{entry.title}</h3>
                      {entry.description && <p>{entry.description}</p>}
                      {entry.location && <small>{entry.location}</small>}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {config.additional_message && (
            <p className="cinematic-additional-message">{config.additional_message}</p>
          )}

          {config.rsvp_enabled && (
            <section className="cinematic-rsvp">
              {sampleMode ? (
                <p className="cinematic-rsvp-sample-note">
                  RSVP is available on each couple&apos;s published invitation.
                </p>
              ) : responseComplete ? (
                <div className="cinematic-rsvp-confirmation">
                  <Check size={20} />
                  <span>Thank you. Your response has been recorded.</span>
                </div>
              ) : (
                <>
                  <p className="cinematic-overline">Kindly reply</p>
                  <h2>Will you join us?</h2>
                  <p>Please let us know by {config.rsvp_deadline || "the RSVP date"}.</p>
                  <button
                    type="button"
                    className="cinematic-primary-button"
                    onClick={() => setRsvpOpen(true)}
                  >
                    Respond to invitation <ChevronDown size={16} />
                  </button>
                </>
              )}
            </section>
          )}

          <footer className="cinematic-closing">
            <div className="cinematic-rule">
              <span>✦</span>
            </div>
            <p>Your presence and prayers would mean the world to us.</p>
            <p className="cinematic-jazak">Jazakumullahu Khairan</p>
            <div className="cinematic-closing-names">
              {config.groom_name} <i>&amp;</i> {config.bride_name}
            </div>
            <div className="cinematic-brand-footer">
              <span className="cinematic-brand-mark">B</span>
              <span>Bargazal Animated Invitations</span>
            </div>
            <small>Powered by Bargazal and Sons Tech Solutions</small>
          </footer>
        </section>
      </main>

      {rsvpOpen && !sampleMode && (
        <div
          className="cinematic-rsvp-overlay"
          role="presentation"
          onClick={() => setRsvpOpen(false)}
        >
          <section
            ref={rsvpDialogRef}
            className="cinematic-rsvp-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cinematic-rsvp-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cinematic-rsvp-dialog-heading">
              <div>
                <p className="cinematic-overline">Your response</p>
                <h2 id="cinematic-rsvp-title">RSVP</h2>
              </div>
              <button
                type="button"
                className="cinematic-close"
                onClick={() => setRsvpOpen(false)}
                aria-label="Close RSVP"
              >
                <X size={19} />
              </button>
            </div>
            <form onSubmit={submitRsvp}>
              <label className="cinematic-form-field">
                <span>Your name</span>
                <input
                  required
                  maxLength={100}
                  value={rsvp.name}
                  onChange={(event) =>
                    setRsvp((current) => ({ ...current, name: event.target.value }))
                  }
                  autoComplete="name"
                />
              </label>
              <label className="cinematic-form-field">
                <span>
                  Phone number <small>(optional)</small>
                </span>
                <input
                  maxLength={30}
                  value={rsvp.phone}
                  onChange={(event) =>
                    setRsvp((current) => ({ ...current, phone: event.target.value }))
                  }
                  autoComplete="tel"
                  inputMode="tel"
                />
              </label>
              <fieldset className="cinematic-form-field">
                <legend>Your response</legend>
                <div className="cinematic-response-options">
                  {[
                    ["attending", "Joyfully accepts"],
                    ["not_attending", "Regretfully declines"],
                    ["undecided", "Undecided"],
                  ].map(([value, label]) => (
                    <label className={rsvp.status === value ? "is-selected" : ""} key={value}>
                      <input
                        type="radio"
                        name="attendance"
                        value={value}
                        checked={rsvp.status === value}
                        onChange={() =>
                          setRsvp((current) => ({ ...current, status: value as RsvpStatus }))
                        }
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="cinematic-form-field">
                <span>Number of guests</span>
                <input
                  type="number"
                  min={1}
                  max={Math.min(20, Math.max(1, config.max_guests))}
                  value={rsvp.guest_count}
                  onChange={(event) =>
                    setRsvp((current) => ({ ...current, guest_count: Number(event.target.value) }))
                  }
                />
              </label>
              <label className="cinematic-form-field">
                <span>Message for the couple <small>(optional)</small></span>
                <textarea
                  maxLength={500}
                  rows={3}
                  value={rsvp.message}
                  onChange={(event) =>
                    setRsvp((current) => ({ ...current, message: event.target.value }))
                  }
                />
              </label>
              <button className="cinematic-primary-button" type="submit" disabled={submitting}>
                {submitting ? "Sending your reply…" : "Send RSVP"}
              </button>
              {!slug && (
                <p className="cinematic-form-error">
                  This invitation is not connected to a public response link.
                </p>
              )}
            </form>
          </section>
        </div>
      )}

      {activePhoto && (
        <div
          className="cinematic-photo-lightbox"
          role="presentation"
          onClick={() => setActivePhoto(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Couple photograph"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="cinematic-close"
              onClick={() => setActivePhoto(null)}
              aria-label="Close photograph"
            >
              <X size={19} />
            </button>
            <img
              src={activePhoto}
              alt={`A photograph of ${config.groom_name} and ${config.bride_name}`}
            />
          </section>
        </div>
      )}
    </div>
  );
}

function getSafeHttpsUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}
