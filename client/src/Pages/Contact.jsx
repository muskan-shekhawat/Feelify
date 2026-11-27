import React, { useState } from "react";
import { submitContact } from "../services/api";
import { CheckIcon, SendIcon } from "../Components/Icons";

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await submitContact(form);
      setSubmitted(true);
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Could not deliver your note right now. Please email support@feelify.com."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "1.5rem", alignItems: "start" }}>
      <div className="glass-card" style={{ padding: "2rem" }}>
        <span className="pill-badge" style={{ marginBottom: "0.9rem" }}>
          Contact Feelify
        </span>
        <h1 style={{ fontSize: "2.1rem", fontWeight: 800, marginBottom: "0.65rem" }}>
          Say hello.
        </h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
          Have a playlist mood request, Spotify integration question, or visual
          idea? Drop us a note anytime.
        </p>

        <div style={{ padding: "1.1rem", borderRadius: "18px", background: "var(--grad-pink)" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--deep-purple)", textTransform: "uppercase" }}>
            Direct Support Email
          </div>
          <div style={{ fontWeight: 700, fontSize: "1.02rem", marginTop: "0.2rem" }}>
            support@feelify.com
          </div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: "2rem" }}>
        {submitted ? (
          <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "50%",
                background: "var(--grad-purple)",
                color: "white",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "1rem",
              }}
            >
              <CheckIcon size={22} />
            </div>
            <h2 style={{ marginBottom: "0.4rem" }}>Message received</h2>
            <p style={{ color: "var(--text-secondary)", marginBottom: "1.25rem" }}>
              Thank you for reaching out — we&apos;ve saved your note.
            </p>
            <button
              type="button"
              className="btn btn-glass"
              onClick={() => setSubmitted(false)}
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label htmlFor="contact-name" style={{ display: "block", fontSize: "0.86rem", fontWeight: 600, marginBottom: "0.4rem" }}>
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                className="input-glass"
                placeholder="Alex Rivera"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor="contact-email" style={{ display: "block", fontSize: "0.86rem", fontWeight: 600, marginBottom: "0.4rem" }}>
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                className="input-glass"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor="contact-message" style={{ display: "block", fontSize: "0.86rem", fontWeight: 600, marginBottom: "0.4rem" }}>
                Message
              </label>
              <textarea
                id="contact-message"
                className="textarea-glass"
                placeholder="Tell us what you'd love to hear or improve..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
              />
            </div>

            {error && <div className="status-notice">{error}</div>}

            <button type="submit" className="btn btn-purple" disabled={submitting}>
              <SendIcon size={16} />
              <span>{submitting ? "Sending..." : "Send Message"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Contact;
