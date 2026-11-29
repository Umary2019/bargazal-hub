import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, Menu, Sparkles, X } from "lucide-react";

import "../features/invitations/invitations.css";
import {
  invitationPackages,
  invitationSample,
  invitationTemplates,
} from "@/features/invitations/config";
import { InvitationTemplate } from "@/features/invitations/components/InvitationTemplate";
import type { InvitationTemplateId } from "@/features/invitations/types";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/invitations")({
  component: InvitationsLanding,
  head: () => ({
    meta: [
      { title: "Bargazal Royal Wedding | Animated Invitations" },
      {
        name: "description",
        content: "Elegant personalised digital wedding, Nikkah and Walimah invitations.",
      },
    ],
  }),
});

function InvitationsLanding() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedSample, setSelectedSample] = useState<InvitationTemplateId | null>(null);
  const navigate = useNavigate();
  const { session } = useAuth();
  const isSampleRoute = useRouterState({
    select: (state) =>
      state.matches.some((match) => match.routeId === "/invitations/sample/$template"),
  });
  const sampleTemplate = invitationTemplates.find((item) => item.id === selectedSample);

  useEffect(() => {
    if (!selectedSample) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedSample(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedSample]);

  if (isSampleRoute) return <Outlet />;

  return (
    <div className="invitations-page">
      <header className="inv-nav">
        <div className="inv-shell inv-nav-inner">
          <Link to="/invitations" className="inv-brand">
            Bargazal Royal Wedding
            <small>Invitations</small>
          </Link>
          <nav className="inv-links" aria-label="Main navigation">
            <a href="#designs">Invitation Designs</a>
            <a href="#packages">Packages</a>
            <a href="#how">How It Works</a>
            <a href="#contact">Contact</a>
            <button
              className="inv-button secondary"
              type="button"
              onClick={() => navigate({ to: session ? "/invitations/dashboard" : "/login" })}
            >
              {session ? "Dashboard" : "Customer Account"}
            </button>
          </nav>
          <button
            className="inv-mobile-menu inv-button secondary"
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        {menuOpen && (
          <nav
            className="inv-shell inv-links"
            style={{ display: "grid", paddingBottom: 16 }}
            aria-label="Mobile navigation"
          >
            <a href="#designs" onClick={() => setMenuOpen(false)}>
              Invitation Designs
            </a>
            <a href="#packages" onClick={() => setMenuOpen(false)}>
              Packages
            </a>
            <a href="#how" onClick={() => setMenuOpen(false)}>
              How It Works
            </a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>
              Contact
            </a>
            <button
              className="inv-button secondary"
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate({ to: session ? "/invitations/dashboard" : "/login" });
              }}
            >
              {session ? "Customer dashboard" : "Customer account"}
            </button>
          </nav>
        )}
      </header>

      <main>
        <section className="inv-shell inv-hero" id="top">
          <div>
            <p className="inv-eyebrow">Bargazal Royal Wedding</p>
            <h1>Your Special Day Deserves an Extraordinary Invitation.</h1>
            <p>
              Create elegant, personalised digital wedding invitations that bring your celebration
              to life. Thoughtful design, meaningful details and a beautiful experience for every
              guest.
            </p>
            <div className="inv-actions">
              <a className="inv-button" href="#designs">
                Explore the collection <ArrowRight size={16} />
              </a>
              <a className="inv-button secondary" href="#packages">
                View packages <ArrowDown size={16} />
              </a>
            </div>
            <div className="inv-hero-note">
              <Sparkles size={15} />
              <span>Designed for your day. Made to be remembered.</span>
            </div>
          </div>
          <div className="inv-stage" aria-label="Invitation design preview">
            <div className="inv-stage-caption">
              <span>THE SIGNATURE COLLECTION</span>
              <span>01 — {String(invitationTemplates.length).padStart(2, "0")}</span>
            </div>
            <div className="mock-card one">
              <div className="mock-inner">
                <small>Wedding invitation</small>
                <strong>
                  Amara
                  <br />
                  &amp; Tunde
                </strong>
                <span>12 DECEMBER 2026 · ABUJA</span>
              </div>
            </div>
            <div className="mock-card two">
              <div className="mock-inner">
                <small>Nikkah ceremony</small>
                <strong>
                  Zara
                  <br />
                  &amp; Ibrahim
                </strong>
                <span>16 JANUARY 2027 · ABUJA</span>
              </div>
            </div>
            <a className="inv-stage-link" href="#designs">
              Explore all four designs <ArrowRight size={14} />
            </a>
          </div>
        </section>

        <section className="inv-section" id="designs">
          <div className="inv-shell">
            <div className="inv-section-heading">
              <div>
                <p className="inv-eyebrow">A considered collection</p>
                <h2>Find the design that feels like you.</h2>
              </div>
              <p className="inv-heading-copy">
                Four original visual directions. Each one is a starting point for your own story.
              </p>
            </div>
            <div className="inv-grid">
              {invitationTemplates.map((template, index) => (
                <article
                  className={`inv-card inv-design-card inv-design-${template.id}`}
                  key={template.id}
                >
                  <div className="inv-card-preview">
                    <div className="inv-card-preview-art">
                      <InvitationTemplate config={invitationSample(template.id)} compact />
                    </div>
                    <span className="inv-design-number">0{index + 1}</span>
                  </div>
                  <div className="inv-card-body">
                    <div className="inv-design-title-row">
                      <h3>{template.name}</h3>
                      <span className="inv-design-type">
                        {invitationSample(template.id).event_type}
                      </span>
                    </div>
                    <p>{template.description}</p>
                    <div className="inv-card-actions">
                      <button
                        className="inv-button"
                        type="button"
                        onClick={() => setSelectedSample(template.id)}
                      >
                        View sample <ArrowRight size={14} />
                      </button>
                      <Link
                        to="/invitations/editor"
                        className="inv-button secondary"
                        search={{ template: template.id }}
                      >
                        Personalise
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <p className="inv-sample-disclaimer">
              Sample names, dates and event details are for design demonstration only.
            </p>
          </div>
        </section>

        <section className="inv-section">
          <div className="inv-shell">
            <p className="inv-eyebrow">Complete service</p>
            <h2>From first look to shared celebration</h2>
            <div className="inv-services">
              {[
                [
                  "Digital wedding invitations",
                  "A responsive invitation website made for your celebration.",
                ],
                ["Nikkah & Walimah", "Elegant formats for every stage of the occasion."],
                [
                  "Personalised presentation",
                  "Names, dates, programme and venue presented beautifully.",
                ],
                [
                  "Animated invitation videos",
                  "Subject to package approval and final video specification.",
                ],
                ["RSVP management", "Guests can respond without creating an account."],
                ["Shareable invitation links", "Copy one link and share it with your guests."],
                ["Event information", "Programme, venue, directions and enquiry details."],
                [
                  "Guest-friendly mobile design",
                  "Fast, clear presentation on common mobile devices.",
                ],
              ].map(([title, description]) => (
                <article className="inv-service" key={title}>
                  <strong>{title}</strong>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="inv-section" id="how">
          <div className="inv-shell">
            <p className="inv-eyebrow">How it works</p>
            <h2>Five simple steps</h2>
            <div className="inv-steps">
              {[
                ["Choose a design", "Browse the collection and select a visual direction."],
                ["Personalise", "Add names, event details, photos and programme entries."],
                ["Preview & approve", "Review the result before placing your order."],
                ["Complete payment", "Secure your order through verified Paystack payment."],
                ["Receive & share", "After approval, share the published invitation link."],
              ].map(([title, description], index) => (
                <article className="inv-step" key={title}>
                  <span>0{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="inv-section" id="packages">
          <div className="inv-shell">
            <p className="inv-eyebrow">Launch packages</p>
            <h2>Choose your level of celebration</h2>
            <div className="inv-packages">
              {invitationPackages.map((pack, index) => (
                <article className={`inv-package ${index === 1 ? "featured" : ""}`} key={pack.id}>
                  <p className="inv-eyebrow">{pack.name}</p>
                  <h3>{pack.description}</h3>
                  <p className="inv-price">₦{pack.price.toLocaleString("en-NG")}</p>
                  <ul>
                    {pack.features.map((feature) => (
                      <li key={feature}>✓ {feature}</li>
                    ))}
                  </ul>
                  <Link
                    to="/invitations/editor"
                    search={{ template: "midnight-gold", package: pack.id }}
                    className="inv-button"
                  >
                    Choose package
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="inv-section" id="contact">
          <div className="inv-shell inv-contact">
            <div>
              <p className="inv-eyebrow">Bespoke enquiries</p>
              <h2>Let us create something unforgettable.</h2>
            </div>
            <Link
              to="/invitations/editor"
              search={{ template: "midnight-gold" }}
              className="inv-button"
            >
              Start personalising
            </Link>
          </div>
        </section>
      </main>
      <footer className="inv-footer">
        <div className="inv-shell">
          <div className="inv-footer-top">
            <Link to="/invitations" className="inv-brand">
              Bargazal Royal Wedding<small>Animated Invitations</small>
            </Link>
            <p>Thoughtful invitations for the moments that matter.</p>
            <a href="#top">Back to top ↑</a>
          </div>
          <div className="inv-footer-bottom">
            <span>© {new Date().getFullYear()} Bargazal and Sons Tech Solutions</span>
            <span>Made for your most meaningful day.</span>
          </div>
        </div>
      </footer>
      {sampleTemplate && selectedSample && (
        <div
          className="inv-sample-overlay"
          role="presentation"
          onClick={() => setSelectedSample(null)}
        >
          <section
            className="inv-sample-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sample-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="inv-sample-dialog-heading">
              <div>
                <p className="inv-eyebrow">Design concept · sample details</p>
                <h2 id="sample-dialog-title">{sampleTemplate.name}</h2>
              </div>
              <button
                type="button"
                className="inv-close-button"
                aria-label="Close design preview"
                onClick={() => setSelectedSample(null)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="inv-sample-dialog-content">
              <div className="inv-sample-render">
                <InvitationTemplate config={invitationSample(selectedSample)} />
              </div>
              <aside className="inv-sample-details">
                <span className="inv-sample-chip">
                  SIGNATURE DESIGN{" "}
                  {String(
                    invitationTemplates.findIndex((item) => item.id === selectedSample) + 1,
                  ).padStart(2, "0")}
                </span>
                <h3>{sampleTemplate.description}</h3>
                <p>
                  This is a sample presentation. Your names, event details, venue and programme will
                  be personalised for your celebration.
                </p>
                <div className="inv-sample-detail">
                  <span>Designed for</span>
                  <strong>{sampleTemplate.compatibility}</strong>
                </div>
                <div className="inv-sample-detail">
                  <span>Personalisation</span>
                  <strong>Names · date · venue · programme · RSVP</strong>
                </div>
                <Link
                  to="/invitations/editor"
                  search={{ template: selectedSample }}
                  className="inv-button"
                  onClick={() => setSelectedSample(null)}
                >
                  Personalise this design <ArrowRight size={16} />
                </Link>
                <a className="inv-full-sample-link" href={`/invitations/sample/${selectedSample}`}>
                  Open shareable sample page <ArrowRight size={14} />
                </a>
                <p className="inv-login-note">Sign in is required to save a personal invitation.</p>
              </aside>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
