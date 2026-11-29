import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";

import "../features/invitations/invitations.css";
import { invitationPackages, invitationTemplates } from "@/features/invitations/config";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/invitations")({
  component: InvitationsLanding,
  head: () => ({
    meta: [
      { title: "Bargazal Digital Invitations" },
      {
        name: "description",
        content: "Elegant personalised digital wedding, Nikkah and Walimah invitations.",
      },
    ],
  }),
});

function InvitationsLanding() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { session } = useAuth();

  return (
    <div className="invitations-page">
      <header className="inv-nav">
        <div className="inv-shell inv-nav-inner">
          <Link to="/invitations" className="inv-brand">
            Bargazal Digital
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
          </nav>
        )}
      </header>

      <main>
        <section className="inv-shell inv-hero" id="top">
          <div>
            <p className="inv-eyebrow">Bargazal Digital Invitations</p>
            <h1>Your Special Day Deserves an Extraordinary Invitation.</h1>
            <p>
              Create elegant, personalised digital wedding invitations that bring your celebration
              to life. From beautiful invitation websites to cinematic wedding invitation videos,
              make every invitation memorable.
            </p>
            <div className="inv-actions">
              <a className="inv-button" href="#designs">
                Explore Invitation Designs
              </a>
              <a className="inv-button secondary" href="#packages">
                View Packages
              </a>
            </div>
          </div>
          <div className="inv-stage" aria-label="Invitation design preview">
            <div className="mock-card one">
              <div className="mock-inner">
                <small>Wedding</small>
                <strong>
                  Umar
                  <br />
                  &amp; Aisha
                </strong>
                <span>12 · 12 · 2026</span>
              </div>
            </div>
            <div className="mock-card two">
              <div className="mock-inner">
                <small>Walimah</small>
                <strong>
                  Zainab
                  <br />
                  &amp; Yusuf
                </strong>
                <span>Love &amp; celebration</span>
              </div>
            </div>
          </div>
        </section>

        <section className="inv-section" id="designs">
          <div className="inv-shell">
            <p className="inv-eyebrow">The collection</p>
            <h2>Featured invitation designs</h2>
            <div className="inv-grid">
              {invitationTemplates.map((template) => (
                <article className="inv-card" key={template.id}>
                  <div className="inv-card-preview">
                    <div
                      className="mini-template"
                      style={{
                        background: template.background,
                        color: template.foreground,
                        border: `1px solid ${template.accent}55`,
                      }}
                    >
                      <small style={{ color: template.accent }}>Together in celebration</small>
                      <strong>
                        Umar &amp;
                        <br />
                        Aisha
                      </strong>
                      <span
                        style={{ color: template.accent, fontFamily: "ui-sans-serif, system-ui" }}
                      >
                        {template.name}
                      </span>
                    </div>
                  </div>
                  <div className="inv-card-body">
                    <h3>{template.name}</h3>
                    <p>{template.description}</p>
                    <p>{template.compatibility}</p>
                    <div className="inv-card-actions">
                      <Link
                        to="/invitations/editor"
                        className="inv-button secondary"
                        search={{ template: template.id }}
                      >
                        Preview &amp; customise
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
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
          Bargazal Digital Invitations · A product of Bargazal and Sons Tech Solutions
        </div>
      </footer>
    </div>
  );
}
